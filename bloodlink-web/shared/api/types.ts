import type { BloodGroup } from "@/shared/config/blood-groups";

/**
 * Domain types for the Blood Link API.
 *
 * These mirror the endpoints documented in the mobile README. Field names are
 * the single place to correct if the real backend differs — everything else
 * flows from here.
 */

export type RequestStatus =
  | "pending"
  | "accepted"
  | "completed"
  | "cancelled"
  | "expired";

/**
 * How soon blood is needed. Without this every request looks identical and a
 * donor cannot tell a road accident from a scheduled operation.
 */
export type Urgency = "critical" | "urgent" | "routine";

export type Gender = "male" | "female" | "other";

export type Hospital = {
  id: string;
  name: string;
  address: string;
  isActive: boolean;
  /** Used to work out how far a donor actually is. */
  latitude?: number;
  longitude?: number;
};

export type Coordinates = { latitude: number; longitude: number };

export type User = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup;
  gender: Gender;
  dateOfBirth: string;
  healthCondition?: string;
  profileImageUrl?: string;
  averageRating: number;
  ratingCount: number;
  isVerified: boolean;
  /** Donor opt-in. When false the user is hidden from the donor directory. */
  isAvailable: boolean;
  /**
   * When they last gave blood. Donating again too soon is unsafe, so this
   * gates acceptance rather than merely being displayed.
   */
  lastDonationDate?: string;
  /**
   * Admins manage hospitals and blood groups. The web UI hides admin routes
   * from everyone else, but that is convenience only — the backend must
   * enforce this on every write, since anyone can edit what the browser does.
   */
  isAdmin?: boolean;
};

/** Public donor view — the backend strips phone and email from these. */
export type Donor = {
  id: string;
  fullName: string;
  bloodGroup: BloodGroup;
  profileImageUrl?: string;
  averageRating: number;
  ratingCount: number;
  isAvailable: boolean;
};

export type BloodRequest = {
  id: string;
  bloodGroup: BloodGroup;
  urgency: Urgency;
  /** False when the requester is asking on behalf of another patient. */
  forSelf: boolean;
  condition: string;
  hospital: Hospital;
  status: RequestStatus;
  createdAt: string;
  requiredDate?: string;

  requesterId: string;
  requesterName: string;
  requesterImageUrl?: string;

  /** Only present when forSelf is false. */
  patientName?: string;
  patientPhone?: string;
  patientRelationship?: string;

  /** Set once a donor accepts. */
  acceptedByDonorId?: string;
  acceptedByDonorName?: string;

  /** The donor this was addressed to, when raised from their profile. */
  targetDonorId?: string;

  /** Computed server-side when the viewer has shared a location. */
  distanceKm?: number;

  /** Contact details are only returned to the matched donor. */
  contactPhone?: string;
  contactEmail?: string;
};

export type HistoryRole = "received" | "donated";

/**
 * A written review left after a completed donation, in the style people
 * already know from ride-hailing and app stores: a star score plus optional
 * words. Only someone who actually took part in the exchange can leave one.
 */
export type Review = {
  id: string;
  requestId: string;
  /** The person being reviewed. */
  subjectId: string;
  reviewerName: string;
  reviewerImageUrl?: string;
  stars: number;
  comment?: string;
  createdAt: string;
};

/** How many ratings fell at each star value, for the distribution bars. */
export type RatingBreakdown = Record<1 | 2 | 3 | 4 | 5, number>;

export type DonorProfile = Donor & {
  reviews: Review[];
  breakdown: RatingBreakdown;
  donationCount: number;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  totalPages: number;
};

export type Session = {
  token: string;
  user: User;
};

export type LoginInput = { email: string; password: string };

export type SignUpInput = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup: BloodGroup;
  healthCondition?: string;
  /** Proof the email was verified, from verifyEmailCode(). */
  emailVerificationToken?: string;
  /** Proof the phone was verified, from verifyPhoneCode(). Required by the backend. */
  phoneVerificationToken?: string;
};

export type RequestInput = {
  forSelf: boolean;
  bloodGroup: BloodGroup;
  urgency: Urgency;
  condition: string;
  hospitalId: string;
  patientName?: string;
  patientPhone?: string;
  patientRelationship?: string;
  /**
   * Set when the request was raised from a specific donor's profile. The
   * request still reaches all matching donors — this only records who it was
   * addressed to, so no one is left waiting on a single person.
   */
  targetDonorId?: string;
};

/**
 * Which emails the user wants. Delivery itself is the backend's job — the
 * web app only records the preference.
 */
export type NotificationPrefs = {
  matchingRequest: boolean;
  requestAccepted: boolean;
  donationFinished: boolean;
};

export type ReviewInput = {
  stars: number;
  comment?: string;
};

export type ProfileInput = {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup: BloodGroup;
  healthCondition?: string;
};

/** Thrown by the API client so UI can show a real message instead of a stack. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
