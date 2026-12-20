import type { BloodGroup } from "@/shared/config/blood-groups";
import type {
  BloodRequest,
  Donor,
  DonorProfile,
  Gender,
  Hospital,
  RatingBreakdown,
  RequestInput,
  RequestStatus,
  Review,
  SignUpInput,
  Urgency,
  User,
} from "@/shared/api/types";

/**
 * Translation between this app's domain types and the Node backend's wire
 * format. Everything that knows the backend's shape lives here, so the rest
 * of the app never sees `_id`, `dob` or `recipientCondition`.
 *
 * Built by reading backend/app.mjs and validation.mjs and testing against the
 * running server — not inferred from documentation.
 */

/* ------------------------------------------------------------------ */
/* Blood groups                                                        */
/* ------------------------------------------------------------------ */

/**
 * The backend writes "A-" with an ASCII hyphen; this app displays "A−" with
 * a true minus sign. They look almost identical and compare as different
 * strings, which is exactly the sort of thing that silently matches nobody.
 */
export function toBackendGroup(group: string): string {
  return group.replace(/−/g, "-");
}

export function toAppGroup(group: string): BloodGroup {
  return group.replace(/-/g, "−") as BloodGroup;
}

export type BloodRef = { _id: string; bloodGroup: string };

/** Resolve a displayed group to the backend's id for that group. */
export function groupToId(group: string, refs: BloodRef[]): string | undefined {
  const wanted = toBackendGroup(group);
  return refs.find((r) => r.bloodGroup === wanted)?._id;
}

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

const genderToApp: Record<string, Gender> = {
  Male: "male",
  Female: "female",
  Others: "other",
  Other: "other",
};

const genderToBackend: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  other: "Others",
};

/** The backend calls the third level "stable"; this app calls it "planned". */
const urgencyToApp: Record<string, Urgency> = {
  critical: "critical",
  urgent: "urgent",
  stable: "routine",
};

const urgencyToBackend: Record<Urgency, string> = {
  critical: "critical",
  urgent: "urgent",
  routine: "stable",
};

const statusToApp: Record<string, RequestStatus> = {
  pending: "pending",
  accepted: "accepted",
  finished: "completed",
};

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

type BackendUser = {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  dob: string;
  gender: string;
  bloodId: BloodRef | null;
  healthCondition: string | null;
  profilePicture: string | null;
  ratingAverage: number;
  ratingCount: number;
  phoneVerified?: boolean;
  emailVerified?: boolean;
  isAdmin?: boolean;
  activeAcceptedRequestId?: string | null;
};

/** Profile pictures come back as a bare filename served from /uploads. */
function imageUrl(filename: string | null | undefined, origin: string) {
  return filename ? `${origin}/uploads/${filename}` : undefined;
}

export function toUser(raw: BackendUser, origin: string): User {
  return {
    id: raw._id,
    fullName: raw.fullName,
    email: raw.email,
    phone: raw.phoneNumber,
    bloodGroup: toAppGroup(raw.bloodId?.bloodGroup ?? "O+"),
    gender: genderToApp[raw.gender] ?? "other",
    dateOfBirth: raw.dob,
    healthCondition: raw.healthCondition ?? undefined,
    profileImageUrl: imageUrl(raw.profilePicture, origin),
    averageRating: raw.ratingAverage ?? 0,
    ratingCount: raw.ratingCount ?? 0,
    // Either route proves the person can be reached. The web client verifies
    // an email address; the mobile client verifies a telephone number.
    isVerified: raw.phoneVerified === true || raw.emailVerified === true,
    isAdmin: raw.isAdmin === true,
    // The backend has no availability flag. Someone is effectively available
    // when they have no donation in progress.
    isAvailable: !raw.activeAcceptedRequestId,
  };
}

type BackendContact = {
  _id: string;
  fullName: string;
  profilePicture: string | null;
  bloodId: BloodRef | null;
  phoneNumber: string;
  email: string;
  ratingAverage: number;
  ratingCount: number;
};

export function toDonor(raw: BackendContact, origin: string): Donor {
  return {
    id: raw._id,
    fullName: raw.fullName,
    bloodGroup: toAppGroup(raw.bloodId?.bloodGroup ?? "O+"),
    profileImageUrl: imageUrl(raw.profilePicture, origin),
    averageRating: raw.ratingAverage ?? 0,
    ratingCount: raw.ratingCount ?? 0,
    // The donors endpoint already filters out anyone mid-donation.
    isAvailable: true,
  };
}

type BackendHospital = {
  _id: string;
  name: string;
  location?: { type: string; coordinates: [number, number] } | null;
  isActive: boolean;
};

export function toHospital(raw: BackendHospital): Hospital {
  const [lng, lat] = raw.location?.coordinates ?? [];
  return {
    id: raw._id,
    name: raw.name,
    // The backend stores a point, not a street address. Showing coordinates
    // is more honest than inventing an address.
    address:
      lat !== undefined && lng !== undefined
        ? `${lat.toFixed(4)}, ${lng.toFixed(4)}`
        : "",
    isActive: raw.isActive,
    latitude: lat,
    longitude: lng,
  };
}

type BackendRequest = {
  _id: string;
  requestFor: "self" | "others";
  recipientDetails: string;
  recipientCondition: string;
  recipientBloodId: BloodRef | null;
  hospitalId: BackendHospital | null;
  relationToPatient: string | null;
  patientName: string | null;
  patientPhone: string | null;
  postedBy: BackendContact | null;
  donorId: BackendContact | null;
  requestStatus: string;
  createdAt: string;
  canRate?: boolean;
  myRating?: number | null;
};

export function toRequest(raw: BackendRequest, origin: string): BloodRequest {
  return {
    id: raw._id,
    bloodGroup: toAppGroup(raw.recipientBloodId?.bloodGroup ?? "O+"),
    urgency: urgencyToApp[raw.recipientCondition] ?? "urgent",
    forSelf: raw.requestFor === "self",
    condition: raw.recipientDetails,
    hospital: raw.hospitalId
      ? toHospital(raw.hospitalId)
      : { id: "", name: "Unknown hospital", address: "", isActive: false },
    status: statusToApp[raw.requestStatus] ?? "pending",
    createdAt: raw.createdAt,
    requesterId: raw.postedBy?._id ?? "",
    requesterName: raw.postedBy?.fullName ?? "Someone",
    requesterImageUrl: imageUrl(raw.postedBy?.profilePicture, origin),
    patientName: raw.patientName ?? undefined,
    patientPhone: raw.patientPhone ?? undefined,
    patientRelationship: raw.relationToPatient ?? undefined,
    acceptedByDonorId: raw.donorId?._id,
    acceptedByDonorName: raw.donorId?.fullName,
    // Only participants get a real phone number back; others get "".
    contactPhone: raw.patientPhone || raw.postedBy?.phoneNumber || undefined,
    contactEmail: raw.postedBy?.email || undefined,
  };
}

/* ------------------------------------------------------------------ */
/* Outgoing payloads                                                   */
/* ------------------------------------------------------------------ */

export function fromSignUp(
  input: SignUpInput,
  bloodId: string,
): Record<string, unknown> {
  return {
    fullName: input.fullName,
    email: input.email,
    phoneNumber: input.phone,
    password: input.password,
    confirmPassword: input.password,
    dob: input.dateOfBirth,
    gender: genderToBackend[input.gender],
    bloodId,
    healthCondition: input.healthCondition ?? null,
    ...(input.phoneVerificationToken
      ? { phoneVerificationToken: input.phoneVerificationToken }
      : {}),
    ...(input.emailVerificationToken
      ? { emailVerificationToken: input.emailVerificationToken }
      : {}),
  };
}

export function fromRequestInput(
  input: RequestInput,
  bloodId: string,
): Record<string, unknown> {
  return {
    recipientBloodId: bloodId,
    hospitalId: input.hospitalId,
    requestFor: input.forSelf ? "self" : "others",
    recipientDetails: input.condition,
    recipientCondition: urgencyToBackend[input.urgency],
    ...(input.forSelf
      ? {}
      : {
          relationToPatient: input.patientRelationship,
          patientName: input.patientName,
          patientPhone: input.patientPhone,
        }),
  };
}

export function fromProfile(
  input: { fullName: string; phone: string; email: string; dateOfBirth: string; gender: Gender; healthCondition?: string },
  bloodId: string,
): Record<string, unknown> {
  return {
    fullName: input.fullName,
    email: input.email,
    phoneNumber: input.phone,
    dob: input.dateOfBirth,
    gender: genderToBackend[input.gender],
    bloodId,
    healthCondition: input.healthCondition ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* Donor profile and reviews                                           */
/* ------------------------------------------------------------------ */

export type BackendReview = {
  _id: string;
  requestId: string;
  subjectId: string;
  reviewerName: string;
  reviewerPicture: string | null;
  score: number;
  /** The ratings table stores a score only, so this is always null today. */
  comment: string | null;
  createdAt: string;
};

export type BackendDonorProfile = BackendContact & {
  donationCount?: number;
  isAvailable?: boolean;
  breakdown?: Record<string, number>;
  reviews?: BackendReview[];
};

export function toReview(raw: BackendReview, origin: string): Review {
  return {
    id: raw._id,
    requestId: raw.requestId,
    subjectId: raw.subjectId,
    reviewerName: raw.reviewerName,
    reviewerImageUrl: imageUrl(raw.reviewerPicture, origin),
    stars: raw.score,
    comment: raw.comment ?? undefined,
    createdAt: raw.createdAt,
  };
}

export function toDonorProfile(raw: BackendDonorProfile, origin: string): DonorProfile {
  const reviews = (raw.reviews ?? []).map((r) => toReview(r, origin));
  const empty: RatingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const breakdown = raw.breakdown
    ? ({ ...empty, ...Object.fromEntries(Object.entries(raw.breakdown).map(([k, v]) => [Number(k), v])) } as RatingBreakdown)
    : reviews.reduce((acc, r) => {
        const star = r.stars as 1 | 2 | 3 | 4 | 5;
        acc[star] += 1;
        return acc;
      }, { ...empty });
  return {
    ...toDonor(raw, origin),
    isAvailable: raw.isAvailable ?? true,
    reviews,
    breakdown,
    donationCount: raw.donationCount ?? 0,
  };
}
