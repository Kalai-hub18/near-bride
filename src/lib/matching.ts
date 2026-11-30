import { distanceKm } from './geo';
import type { Locality, MatchResult, Provider, SearchQuery, SortMode } from '../services/types';

const dayOf = (isoDate: string) => new Date(`${isoDate}T00:00:00`).getDay();

export function isAvailableOn(p: Provider, isoDate: string): boolean {
  return p.workingDays.includes(dayOf(isoDate)) && !p.blockedDates.includes(isoDate);
}

const toMins = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** True if a service starting at `time` and lasting `durationMins` ends within working hours. */
export function fitsHours(p: Provider, time: string, durationMins: number): boolean {
  const start = toMins(time);
  return start >= toMins(p.workingHours.start) && start + durationMins <= toMins(p.workingHours.end);
}

/**
 * Hyperlocal matching. Hard filters: service offered, provider reaches the customer
 * (listed coverage OR within travel radius), requested date workable, mode/price/rating filters.
 * Then a weighted score; distance alone never decides rank.
 */
export function matchProviders(
  providers: Provider[],
  localities: Locality[],
  q: SearchQuery,
  sort: SortMode = 'recommended',
): MatchResult[] {
  const customer = localities.find((l) => l.id === q.localityId);
  const results: MatchResult[] = [];

  for (const p of providers) {
    const service = q.categoryId ? p.services.find((s) => s.categoryId === q.categoryId) : p.services[0];
    if (q.categoryId && !service) continue;

    const base = localities.find((l) => l.id === p.baseLocalityId);
    const rawDistance = customer && base ? distanceKm(customer.coords, base.coords) : null;
    // Hand-added localities have no coordinates; treat their distance as unknown, not zero.
    const distance = rawDistance !== null && Number.isFinite(rawDistance) ? rawDistance : null;
    const listed = p.coverageLocalityIds.includes(q.localityId);
    const withinRadius = distance !== null && distance <= p.travelRadiusKm;
    // Studio-only visits don't need the provider to travel, so coverage is not required for them.
    const reachable = listed || withinRadius;
    if (!reachable && !(q.studio && p.studioService)) continue;

    if (q.atHome && !p.homeService) continue;
    if (q.studio && !p.studioService) continue;
    if (q.maxPrice !== undefined && service && service.price > q.maxPrice) continue;
    if (q.minRating !== undefined && p.rating < q.minRating) continue;
    if (q.maxDistanceKm !== undefined && distance !== null && distance > q.maxDistanceKm) continue;

    const available = q.date ? isAvailableOn(p, q.date) : null;
    if (available === false) continue;

    if (q.time && !fitsHours(p, q.time, service?.durationMins ?? 0)) continue;

    const travelCharge = !q.studio && distance !== null ? Math.round(distance * p.travelChargePerKm) : 0;

    // Score 0..100
    const distScore = distance === null ? 0.5 : Math.max(0, 1 - distance / Math.max(p.travelRadiusKm, 1));
    const ratingScore = p.rating / 5;
    const reviewScore = Math.min(p.reviewCount / 100, 1);
    const price = service?.price ?? 0;
    const priceScore = price ? Math.max(0, 1 - price / 30000) : 0.5;
    const coverageScore = listed ? 1 : 0.5;
    const availScore = available === null ? 0.5 : 1;
    const score =
      100 *
      (0.25 * distScore + 0.25 * ratingScore + 0.1 * reviewScore + 0.15 * priceScore + 0.15 * coverageScore + 0.1 * availScore);

    results.push({
      provider: p, service, distanceKm: distance, servesLocality: listed,
      availableOnDate: available, travelCharge, score,
    });
  }

  const by: Record<SortMode, (a: MatchResult, b: MatchResult) => number> = {
    recommended: (a, b) => b.score - a.score,
    nearest: (a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999),
    price: (a, b) => (a.service?.price ?? 0) - (b.service?.price ?? 0),
    rating: (a, b) => b.provider.rating - a.provider.rating,
  };
  return results.sort(by[sort]);
}
