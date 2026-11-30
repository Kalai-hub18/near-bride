import { isAvailableOn } from './matching';
import type { Booking, BookingDraft, BookingStatus, Provider } from '../services/types';

/** Statuses that hold a provider's time. A mere request does not; it only holds once accepted. */
export const BLOCKING: BookingStatus[] = ['accepted', 'confirmed', 'in_progress'];
/** Statuses that are still live from the customer's point of view. */
export const LIVE: BookingStatus[] = ['requested', 'accepted', 'confirmed', 'in_progress'];

export const toMins = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fromMins = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const endTimeOf = (start: string, durationMins: number) => fromMins(toMins(start) + durationMins);

export function overlaps(aDate: string, aStart: string, aDur: number, bDate: string, bStart: string, bDur: number) {
  if (aDate !== bDate) return false;
  const a0 = toMins(aStart), a1 = a0 + aDur, b0 = toMins(bStart), b1 = b0 + bDur;
  return a0 < b1 && b0 < a1;
}

/** Returns an error message if the booking can't be held on the provider's schedule, else null. */
export function validateSlot(
  provider: Provider,
  d: Pick<BookingDraft, 'date' | 'startTime' | 'durationMins'>,
  existing: Booking[],
  ignoreId?: string,
): string | null {
  if (!isAvailableOn(provider, d.date)) return `${provider.name} does not work on ${d.date}.`;
  const start = toMins(d.startTime);
  if (start < toMins(provider.workingHours.start) || start + d.durationMins > toMins(provider.workingHours.end)) {
    return `${d.startTime} is outside ${provider.name}'s working hours.`;
  }
  const clash = existing.find(
    (b) =>
      b.id !== ignoreId && b.providerId === provider.id && BLOCKING.includes(b.status) &&
      overlaps(d.date, d.startTime, d.durationMins, b.date, b.startTime, b.durationMins),
  );
  return clash ? `${provider.name} is already booked at that time.` : null;
}

/** Start times (every 30 min) that fit working hours and don't collide with held bookings. */
export function openSlots(provider: Provider, date: string, durationMins: number, existing: Booking[]): string[] {
  if (!isAvailableOn(provider, date)) return [];
  const out: string[] = [];
  const first = toMins(provider.workingHours.start);
  const last = toMins(provider.workingHours.end) - durationMins;
  for (let t = first; t <= last; t += 30) {
    const time = fromMins(t);
    if (!validateSlot(provider, { date, startTime: time, durationMins }, existing)) out.push(time);
  }
  return out;
}

/** Pairs of the customer's own appointments that overlap in time. */
export function findOverlaps(items: BookingDraft[]): [BookingDraft, BookingDraft][] {
  const pairs: [BookingDraft, BookingDraft][] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (overlaps(a.date, a.startTime, a.durationMins, b.date, b.startTime, b.durationMins)) pairs.push([a, b]);
    }
  }
  return pairs;
}

export const byTime = (a: BookingDraft, b: BookingDraft) =>
  a.date === b.date ? toMins(a.startTime) - toMins(b.startTime) : a.date.localeCompare(b.date);
