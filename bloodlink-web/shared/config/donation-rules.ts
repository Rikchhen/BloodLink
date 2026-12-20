/**
 * Clinical rules the UI enforces.
 *
 * ⚠️ VERIFY THESE AGAINST YOUR LOCAL BLOOD SERVICE before relying on them.
 * Intervals differ by country and by donor: Nepal commonly uses about three
 * months for whole blood, while other services use 56 days for men and
 * longer for women. These are the app's working values, not medical advice.
 */

/** Minimum gap between whole-blood donations, in days. */
export const DONATION_INTERVAL_DAYS = 90;

/**
 * How long a pending request stays listed. After this it is almost always
 * resolved one way or another, and leaving it up makes the list untrustworthy.
 */
export const REQUEST_EXPIRY_DAYS = 14;

export type EligibilityStatus =
  | { eligible: true }
  | { eligible: false; daysRemaining: number; nextDate: Date };

/** Whether a donor may give blood again yet. */
export function checkEligibility(
  lastDonationDate: string | undefined,
  now: Date = new Date(),
): EligibilityStatus {
  if (!lastDonationDate) return { eligible: true };

  const last = new Date(lastDonationDate);
  if (Number.isNaN(last.getTime())) return { eligible: true };

  const nextDate = new Date(last);
  nextDate.setDate(nextDate.getDate() + DONATION_INTERVAL_DAYS);

  const msRemaining = nextDate.getTime() - now.getTime();
  if (msRemaining <= 0) return { eligible: true };

  return {
    eligible: false,
    daysRemaining: Math.ceil(msRemaining / 86_400_000),
    nextDate,
  };
}

/** True once a pending request has been listed longer than we trust. */
export function isExpired(createdAt: string, now: Date = new Date()): boolean {
  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return false;
  return now.getTime() - created.getTime() > REQUEST_EXPIRY_DAYS * 86_400_000;
}
