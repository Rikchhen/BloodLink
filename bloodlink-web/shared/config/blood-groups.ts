/**
 * Domain data, not landing-page copy: donor search, blood requests and
 * profiles will all need these, so they stay outside the landing feature.
 */
export const bloodGroups = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"] as const;

export type BloodGroup = (typeof bloodGroups)[number];
