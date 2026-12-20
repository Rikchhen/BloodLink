import type { Coordinates } from "@/shared/api/types";

const EARTH_RADIUS_KM = 6371;
const toRadians = (deg: number) => (deg * Math.PI) / 180;

/**
 * Great-circle distance between two points, in kilometres.
 *
 * Straight-line, not travel distance — a donor 3 km away across a river may
 * be a 30-minute drive. It is a sorting aid, not an ETA, and the UI says
 * "away" rather than promising a journey time.
 */
export function distanceInKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.latitude)) *
      Math.cos(toRadians(b.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}
