import type { Coordinates, Locality } from '../services/types';

/** Haversine distance in km. */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestLocality(point: Coordinates, localities: Locality[]): Locality | undefined {
  let best: Locality | undefined;
  let bestD = Infinity;
  for (const l of localities) {
    const d = distanceKm(point, l.coords);
    if (d < bestD) { bestD = d; best = l; }
  }
  return best;
}
