import {
  ApiError,
  type BloodRequest,
  type Donor,
  type Hospital,
  type HistoryRole,
  type LoginInput,
  type Paginated,
  type NotificationPrefs,
  type ProfileInput,
  type DonorProfile,
  type RatingBreakdown,
  type RequestInput,
  type Review,
  type ReviewInput,
  type SignUpInput,
  type User,
} from "@/shared/api/types";
import {
  mockConditions,
  mockCurrentUser,
  mockDonors,
  mockHospitals,
  mockRequests,
  mockReviews,
} from "@/shared/api/mock-data";
import {
  fromBackendPublicRequest,
  toPublicRequest,
  type BackendPublicRequest,
  type PublicRequest,
} from "@/shared/api/public-request";
import { checkEligibility, isExpired } from "@/shared/config/donation-rules";
import { urgencyRank } from "@/shared/config/urgency";
import {
  fromProfile,
  fromRequestInput,
  groupToId,
  toDonor,
  toDonorProfile,
  toReview,
  toHospital,
  toRequest,
  toUser,
  type BloodRef,
} from "@/shared/api/adapters";

/**
 * One API surface for the whole app.
 *
 * Set NEXT_PUBLIC_API_URL to your running Node backend (for example
 * http://localhost:5050) and every call goes to the real `/api` routes
 * documented in the mobile README. With it unset the app runs on an in-memory
 * mock so the UI is fully usable offline — mock state lives in localStorage so
 * accepting and finishing a donation survives a refresh.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
export const isMockMode = API_URL === "";

const MOCK_STATE_KEY = "bloodlink.mock.requests";
const AVAILABILITY_KEY = "bloodlink.mock.available";
const REVIEWS_KEY = "bloodlink.mock.reviews";
const AVATAR_KEY = "bloodlink.mock.avatar";
const NOTIFY_KEY = "bloodlink.mock.notify";
const HOSPITALS_KEY = "bloodlink.mock.hospitals";
const LAST_DONATION_KEY = "bloodlink.mock.lastDonation";

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */

/**
 * The auth token is NOT stored here.
 *
 * It lives in an httpOnly cookie set by /api/session, so page scripts — and
 * therefore any XSS — cannot read it. Authenticated calls go to /api/bl/*
 * on this origin, where the server attaches the Bearer header. Never
 * reintroduce localStorage for the token.
 */
async function sessionRequest<T>(init: RequestInit): Promise<T | null> {
  const res = await fetch("/api/session", { ...init, cache: "no-store" });
  if (res.status === 401) return null;
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(body?.message ?? "Could not reach the server.", res.status);
  }
  return res.status === 204 ? (null as T) : ((await res.json()) as T);
}

/* ------------------------------------------------------------------ */
/* Real HTTP transport                                                */
/* ------------------------------------------------------------------ */

async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  return (await httpFull<T>(path, init)).data;
}

/**
 * Same-origin proxy call, returning the backend's whole envelope.
 *
 * Every backend response is `{ success, data, ...extra }` — pagination and
 * similar live beside `data`, not inside it, so some callers need the lot.
 * The cookie travels automatically and the server adds the Bearer header;
 * no token passes through this code.
 */
async function httpFull<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ data: T; [key: string]: unknown }> {
  let res: Response;

  try {
    res = await fetch(`/api/bl${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection.");
  }

  if (res.status === 204) return { data: undefined as T };

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(body?.message ?? `Request failed (${res.status})`, res.status);
  }
  return body as { data: T; [key: string]: unknown };
}

/**
 * Blood groups are referenced by id when writing, but shown by name. The
 * list is fixed by biology, so it is fetched once and kept.
 */
let bloodRefs: BloodRef[] | null = null;

async function getBloodRefs(): Promise<BloodRef[]> {
  if (bloodRefs) return bloodRefs;
  bloodRefs = await http<BloodRef[]>("/bloodGroup");
  return bloodRefs;
}

async function requireBloodId(group: string): Promise<string> {
  const id = groupToId(group, await getBloodRefs());
  if (!id) throw new ApiError(`Unknown blood group: ${group}`);
  return id;
}

/** The shape /request/my/history actually returns. */
type BackendHistory = {
  donated?: Parameters<typeof toRequest>[0][];
  received?: Parameters<typeof toRequest>[0][];
  ongoing?: {
    requestedOngoing?: Parameters<typeof toRequest>[0][];
    donationOngoing?: Parameters<typeof toRequest>[0][];
  };
};

/** The location the user chose to share, if any. Mirrors use-location.ts. */
function readCachedLocation(): { latitude: number; longitude: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("bloodlink.location");
    return raw ? (JSON.parse(raw) as { latitude: number; longitude: number }) : null;
  } catch {
    return null;
  }
}

/** Where uploaded images are served from. */
const origin = API_URL;

/* ------------------------------------------------------------------ */
/* Mock store                                                          */
/* ------------------------------------------------------------------ */

const delay = (ms = 320) => new Promise((r) => setTimeout(r, ms));

function readMockRequests(): BloodRequest[] {
  if (typeof window === "undefined") return structuredClone(mockRequests);
  try {
    const raw = window.localStorage.getItem(MOCK_STATE_KEY);
    if (raw) return JSON.parse(raw) as BloodRequest[];
  } catch {
    /* fall through to seed */
  }
  return structuredClone(mockRequests);
}

function writeMockRequests(list: BloodRequest[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MOCK_STATE_KEY, JSON.stringify(list));
  } catch {
    /* non-fatal */
  }
}

/**
 * The donor's last donation date, honouring a date stored in this browser
 * over the seed value. Both the eligibility gate and the profile read
 * through here so they can never disagree.
 */
function readLastDonationDate(): string | undefined {
  if (typeof window === "undefined") return mockCurrentUser.lastDonationDate;
  try {
    return (
      window.localStorage.getItem(LAST_DONATION_KEY) ??
      mockCurrentUser.lastDonationDate
    );
  } catch {
    return mockCurrentUser.lastDonationDate;
  }
}

function readMockReviews(): Review[] {
  if (typeof window === "undefined") return structuredClone(mockReviews);
  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    if (raw) return JSON.parse(raw) as Review[];
  } catch {
    /* fall through to seed */
  }
  return structuredClone(mockReviews);
}

function writeMockReviews(list: Review[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
  } catch {
    /* non-fatal */
  }
}

/** Counts per star value, for the distribution bars on a profile. */
export function buildBreakdown(reviews: Review[]): RatingBreakdown {
  const empty: RatingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.stars))) as 1 | 2 | 3 | 4 | 5;
    empty[star] += 1;
  }
  return empty;
}

/**
 * Pending requests that are still worth showing: expired ones are dropped,
 * and the most urgent come first so a donor scanning the list sees the road
 * accident before the scheduled operation.
 */
function livePending(list: BloodRequest[]): BloodRequest[] {
  return list
    .filter((r) => r.status === "pending" && !isExpired(r.createdAt))
    .sort(
      (a, b) =>
        urgencyRank[a.urgency] - urgencyRank[b.urgency] ||
        (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
    );
}

function paginate<T>(items: T[], page: number, perPage = 6): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const safe = Math.min(Math.max(1, page), totalPages);
  return {
    items: items.slice((safe - 1) * perPage, safe * perPage),
    page: safe,
    totalPages,
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export const api = {
  /* --- auth --- */

  async login(input: LoginInput): Promise<User> {
    const user = await sessionRequest<User>({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", ...input }),
    });
    if (!user) throw new ApiError("Email or password is incorrect.", 401);
    return user;
  },

  async signUp(input: SignUpInput): Promise<User> {
    const user = await sessionRequest<User>({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register", ...input }),
    });
    if (!user) throw new ApiError("Could not create your account.", 400);
    return user;
  },

  async sendPhoneCode(phone: string): Promise<void> {
    if (!isMockMode) {
      // The backend field is phoneNumber, not phone.
      await http<void>("/auth/phone-verification/send", {
        method: "POST",
        body: JSON.stringify({ phoneNumber: phone }),
      });
      return;
    }
    await delay();
  },

  /** Returns the proof token that registration must carry. */
  async verifyPhoneCode(phone: string, code: string): Promise<string> {
    if (!isMockMode) {
      const result = await http<{ verificationToken: string }>(
        "/auth/phone-verification/verify",
        { method: "POST", body: JSON.stringify({ phoneNumber: phone, code }) },
      );
      return result.verificationToken;
    }
    await delay();
    if (!/^\d{6}$/.test(code)) throw new ApiError("Enter the 6-digit code we sent you.");
    return "mock-phone-token";
  },

  /**
   * Email verification at signup. Mirrors the phone flow: a code is emailed,
   * exchanging it returns a short-lived token that registration then presents
   * as proof the address is real.
   */
  async sendEmailCode(email: string): Promise<void> {
    if (!isMockMode) {
      await http<void>("/auth/email-verification/send", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      return;
    }
    await delay();
    if (!email.includes("@")) throw new ApiError("Enter a valid email address.");
  },

  /** Returns the proof token that register() must carry. */
  async verifyEmailCode(email: string, code: string): Promise<string> {
    if (!isMockMode) {
      const result = await http<{ verificationToken: string }>(
        "/auth/email-verification/verify",
        { method: "POST", body: JSON.stringify({ email, code }) },
      );
      return result.verificationToken;
    }
    await delay();
    if (!/^\d{6}$/.test(code)) {
      throw new ApiError("Enter the 6-digit code we emailed you.");
    }
    return "mock-email-token";
  },

  async logout(): Promise<void> {
    await sessionRequest<void>({ method: "DELETE" }).catch(() => undefined);
  },

  async forgotPassword(email: string): Promise<void> {
    if (!isMockMode) {
      await http<void>("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      return;
    }
    await delay();
    if (!email.includes("@")) throw new ApiError("Enter a valid email address.");
  },

  async resetPassword(code: string, password: string): Promise<void> {
    if (!isMockMode) {
      await http<void>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ code, password }),
      });
      return;
    }
    await delay();
    if (code.length < 4) throw new ApiError("That recovery code is not valid.");
  },

  /* --- profile --- */

  async getProfile(): Promise<User> {
    const user = await sessionRequest<User>({ method: "GET" });
    if (!user) throw new ApiError("Not signed in", 401);

    if (!isMockMode) return user;

    // Availability is a per-browser preference while on the mock.
    let isAvailable = user.isAvailable;
    let profileImageUrl = user.profileImageUrl;
    let lastDonationDate = user.lastDonationDate;
    try {
      const stored = window.localStorage.getItem(AVAILABILITY_KEY);
      if (stored !== null) isAvailable = stored === "true";
      profileImageUrl = window.localStorage.getItem(AVATAR_KEY) ?? profileImageUrl;
      lastDonationDate = readLastDonationDate() ?? lastDonationDate;
    } catch {
      /* use the values from the session */
    }
    return { ...user, isAvailable, profileImageUrl, lastDonationDate };
  },

  /**
   * Donor opt-in. Lets someone willing to give blood say so without waiting
   * for a matching request to appear.
   */
  async setAvailability(isAvailable: boolean): Promise<User> {
    if (!isMockMode) {
      return http<User>("/user/availability", {
        method: "PATCH",
        body: JSON.stringify({ isAvailable }),
      });
    }
    await delay(300);
    try {
      window.localStorage.setItem(AVAILABILITY_KEY, String(isAvailable));
    } catch {
      /* non-fatal */
    }
    return { ...mockCurrentUser, isAvailable };
  },

  /**
   * Profile photo. Validation happens here as well as on the server — the
   * point is to tell someone their 12 MB photo is too big before they wait
   * for an upload to fail.
   */
  async uploadProfileImage(file: File): Promise<User> {
    const MAX_BYTES = 5 * 1024 * 1024;
    const allowed = ["image/png", "image/jpeg", "image/webp"];

    if (!allowed.includes(file.type)) {
      throw new ApiError("Choose a PNG, JPEG or WebP image.");
    }
    if (file.size > MAX_BYTES) {
      throw new ApiError("That image is larger than 5 MB. Choose a smaller one.");
    }

    if (!isMockMode) {
      const form = new FormData();
      form.append("image", file);
      // Multipart: let the browser set its own Content-Type boundary.
      const res = await fetch("/api/bl/user/profile/upload", {
        method: "PUT",
        body: form,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new ApiError(body?.message ?? "Could not upload that image.", res.status);
      }
      return (await res.json()) as User;
    }

    await delay(600);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new ApiError("Could not read that file."));
      reader.readAsDataURL(file);
    });

    try {
      window.localStorage.setItem(AVATAR_KEY, dataUrl);
    } catch {
      throw new ApiError("That image is too large to store in this demo.");
    }
    return { ...mockCurrentUser, profileImageUrl: dataUrl };
  },

  async updateProfile(input: ProfileInput): Promise<User> {
    if (!isMockMode) {
      const bloodId = await requireBloodId(input.bloodGroup);
      return toUser(
        await http("/user/update-profile", {
          method: "PUT",
          body: JSON.stringify(fromProfile(input, bloodId)),
        }),
        origin,
      );
    }
    await delay(450);
    return { ...mockCurrentUser, ...input };
  },

  /* --- notifications --- */

  async getNotificationPrefs(): Promise<NotificationPrefs> {
    const fallback: NotificationPrefs = {
      matchingRequest: true,
      requestAccepted: true,
      donationFinished: true,
    };

    if (!isMockMode) return http<NotificationPrefs>("/user/notifications");

    await delay(150);
    try {
      const raw = window.localStorage.getItem(NOTIFY_KEY);
      if (raw) return { ...fallback, ...(JSON.parse(raw) as Partial<NotificationPrefs>) };
    } catch {
      /* fall back to everything on */
    }
    return fallback;
  },

  async setNotificationPrefs(prefs: NotificationPrefs): Promise<NotificationPrefs> {
    if (!isMockMode) {
      return http<NotificationPrefs>("/user/notifications", {
        method: "PATCH",
        body: JSON.stringify(prefs),
      });
    }
    await delay(200);
    try {
      window.localStorage.setItem(NOTIFY_KEY, JSON.stringify(prefs));
    } catch {
      /* non-fatal */
    }
    return prefs;
  },

  /* --- donors --- */

  async getDonors(search = ""): Promise<Donor[]> {
    if (!isMockMode) {
      const q = search ? `?search=${encodeURIComponent(search)}` : "";
      const raw = await http<Parameters<typeof toDonor>[0][]>(`/user/donors${q}`);
      return raw.map((d) => toDonor(d, origin));
    }
    await delay();
    const term = search.trim().toLowerCase();
    return mockDonors
      .filter((d) => !term || d.fullName.toLowerCase().includes(term))
      .sort((a, b) => b.averageRating - a.averageRating || b.ratingCount - a.ratingCount);
  },

  /* --- reference data --- */

  async getHospitals(): Promise<Hospital[]> {
    if (!isMockMode) {
      const raw = await http<Parameters<typeof toHospital>[0][]>("/hospital");
      return raw.map(toHospital);
    }
    await delay(150);
    try {
      const raw = window.localStorage.getItem(HOSPITALS_KEY);
      if (raw) return JSON.parse(raw) as Hospital[];
    } catch {
      /* fall through to seed */
    }
    return structuredClone(mockHospitals);
  },

  /* --- admin --- */

  async createHospital(input: Omit<Hospital, "id">): Promise<Hospital> {
    if (!isMockMode) {
      return http<Hospital>("/admin/hospitals/create", {
        method: "POST",
        body: JSON.stringify(input),
      });
    }
    await delay(400);
    const list = await this.getHospitals();
    const created: Hospital = { ...input, id: `h${Date.now()}` };
    try {
      window.localStorage.setItem(HOSPITALS_KEY, JSON.stringify([...list, created]));
    } catch {
      /* non-fatal */
    }
    return created;
  },

  /**
   * Hospitals are deactivated, never deleted: existing requests point at
   * them, and removing one would orphan a patient's record.
   */
  async setHospitalActive(id: string, isActive: boolean): Promise<Hospital[]> {
    if (!isMockMode) {
      return http<Hospital[]>(`/admin/hospitals/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
    }
    await delay(300);
    const next = (await this.getHospitals()).map((h) =>
      h.id === id ? { ...h, isActive } : h,
    );
    try {
      window.localStorage.setItem(HOSPITALS_KEY, JSON.stringify(next));
    } catch {
      /* non-fatal */
    }
    return next;
  },

  async getConditions(): Promise<string[]> {
    await delay(100);
    return mockConditions;
  },

  /* --- requests --- */

  async getRequests(page = 1): Promise<Paginated<BloodRequest>> {
    if (!isMockMode) {
      const body = await httpFull<Parameters<typeof toRequest>[0][]>(`/request?page=${page}`);
      const pagination = body.pagination as { page: number; totalPages: number } | undefined;
      return {
        items: body.data.map((r) => toRequest(r, origin)),
        page: pagination?.page ?? page,
        totalPages: pagination?.totalPages ?? 1,
      };
    }
    await delay();
    return paginate(livePending(readMockRequests()), page);
  },

  async getMatchedRequests(page = 1): Promise<Paginated<BloodRequest>> {
    if (!isMockMode) {
      // The backend refuses /matched without coordinates, so fall back to the
      // full list rather than failing when the user has not shared location.
      const here = readCachedLocation();
      if (!here) return api.getRequests(page);
      const query = `?page=${page}&lng=${here.longitude}&lat=${here.latitude}&km=50`;
      const body = await httpFull<Parameters<typeof toRequest>[0][]>(`/request/matched${query}`);
      const pagination = body.pagination as { page: number; totalPages: number } | undefined;
      return {
        items: body.data.map((r) => toRequest(r, origin)),
        page: pagination?.page ?? page,
        totalPages: pagination?.totalPages ?? 1,
      };
    }
    await delay();
    const matched = livePending(readMockRequests()).filter(
      (r) => r.bloodGroup === mockCurrentUser.bloodGroup,
    );
    return paginate(matched, page);
  },

  async getRequest(id: string): Promise<BloodRequest> {
    if (!isMockMode) return toRequest(await http(`/request/${id}`), origin);
    await delay(200);
    const found = readMockRequests().find((r) => r.id === id);
    if (!found) throw new ApiError("That request no longer exists.", 404);
    return found;
  },

  /**
   * Redacted view used by the public share page. No authentication, and no
   * personal data in the response.
   */
  async getPublicRequest(id: string): Promise<PublicRequest> {
    if (!isMockMode) {
      // A shared link is opened by people with no account, so this goes to
      // the unauthenticated route rather than the authenticated passthrough.
      const res = await fetch(`/api/public-request/${encodeURIComponent(id)}`, {
        cache: "no-store",
      });
      const body = (await res.json().catch(() => null)) as
        | { data?: BackendPublicRequest; message?: string }
        | null;
      if (!res.ok || !body?.data) {
        throw new ApiError(body?.message ?? "That request no longer exists.", res.status);
      }
      return fromBackendPublicRequest(body.data);
    }
    await delay(200);
    const found = readMockRequests().find((r) => r.id === id);
    if (!found) throw new ApiError("That request no longer exists.", 404);
    return toPublicRequest(found);
  },

  async createRequest(input: RequestInput): Promise<BloodRequest> {
    if (!isMockMode) {
      const bloodId = await requireBloodId(input.bloodGroup);
      return toRequest(
        await http("/request", {
          method: "POST",
          body: JSON.stringify(fromRequestInput(input, bloodId)),
        }),
        origin,
      );
    }
    await delay(500);
    const list = readMockRequests();
    const hospital =
      mockHospitals.find((h) => h.id === input.hospitalId) ?? mockHospitals[0];
    const created: BloodRequest = {
      id: `r${Date.now()}`,
      bloodGroup: input.bloodGroup,
      urgency: input.urgency,
      forSelf: input.forSelf,
      condition: input.condition,
      hospital,
      status: "pending",
      createdAt: new Date().toISOString(),
      requesterId: mockCurrentUser.id,
      requesterName: mockCurrentUser.fullName,
      patientName: input.patientName,
      patientPhone: input.patientPhone,
      patientRelationship: input.patientRelationship,
      targetDonorId: input.targetDonorId,
    };
    writeMockRequests([created, ...list]);
    return created;
  },

  async updateRequest(id: string, input: RequestInput): Promise<BloodRequest> {
    if (!isMockMode) {
      const bloodId = await requireBloodId(input.bloodGroup);
      return toRequest(
        await http(`/request/${id}`, {
          method: "PATCH",
          body: JSON.stringify(fromRequestInput(input, bloodId)),
        }),
        origin,
      );
    }
    await delay(450);
    const list = readMockRequests();
    const idx = list.findIndex((r) => r.id === id);
    if (idx < 0) throw new ApiError("That request no longer exists.", 404);
    const hospital =
      mockHospitals.find((h) => h.id === input.hospitalId) ?? list[idx].hospital;
    list[idx] = { ...list[idx], ...input, hospital };
    writeMockRequests(list);
    return list[idx];
  },

  async deleteRequest(id: string): Promise<void> {
    if (!isMockMode) {
      await http<void>(`/request/${id}`, { method: "DELETE" });
      return;
    }
    await delay(350);
    writeMockRequests(readMockRequests().filter((r) => r.id !== id));
  },

  async acceptRequest(id: string): Promise<BloodRequest> {
    if (!isMockMode) {
      return toRequest(await http(`/request/${id}/accept`, { method: "PATCH" }), origin);
    }
    await delay(450);

    // Donating again too soon is unsafe and the hospital would turn them
    // away, so this is refused rather than merely discouraged.
    const eligibility = checkEligibility(readLastDonationDate());
    if (!eligibility.eligible) {
      throw new ApiError(
        `You cannot donate again for another ${eligibility.daysRemaining} days.`,
      );
    }

    const list = readMockRequests();

    // Mirrors the backend's active-donor lock: one ongoing donation at a time.
    if (list.some((r) => r.status === "accepted" && r.acceptedByDonorId === mockCurrentUser.id)) {
      throw new ApiError("You already have an ongoing donation. Finish it first.");
    }

    const idx = list.findIndex((r) => r.id === id);
    if (idx < 0) throw new ApiError("That request no longer exists.", 404);
    if (list[idx].status !== "pending") throw new ApiError("This request was already taken.");

    list[idx] = {
      ...list[idx],
      status: "accepted",
      acceptedByDonorId: mockCurrentUser.id,
      acceptedByDonorName: mockCurrentUser.fullName,
      contactPhone: list[idx].patientPhone ?? "+977 9800000099",
      contactEmail: "requester@example.com",
    };
    writeMockRequests(list);
    return list[idx];
  },

  async finishRequest(id: string): Promise<BloodRequest> {
    if (!isMockMode) {
      return toRequest(await http(`/request/${id}/finish`, { method: "PATCH" }), origin);
    }
    await delay(450);
    const list = readMockRequests();
    const idx = list.findIndex((r) => r.id === id);
    if (idx < 0) throw new ApiError("That request no longer exists.", 404);
    list[idx] = { ...list[idx], status: "completed" };
    writeMockRequests(list);

    // Completing a donation starts the donor's waiting period.
    if (list[idx].acceptedByDonorId === mockCurrentUser.id) {
      try {
        window.localStorage.setItem(LAST_DONATION_KEY, new Date().toISOString());
      } catch {
        /* non-fatal */
      }
    }
    return list[idx];
  },

  async getCurrentDonation(): Promise<BloodRequest | null> {
    if (!isMockMode) {
      // Only donationOngoing is this user's own in-progress donation;
      // requestedOngoing is blood they asked for, which is not the same thing.
      const raw = await http<BackendHistory>("/request/my/history");
      const mine = raw.ongoing?.donationOngoing?.[0];
      return mine ? toRequest(mine, origin) : null;
    }
    await delay(250);
    return (
      readMockRequests().find(
        (r) => r.status === "accepted" && r.acceptedByDonorId === mockCurrentUser.id,
      ) ?? null
    );
  },

  async getHistory(): Promise<BloodRequest[]> {
    if (!isMockMode) {
      // The backend returns a structured object, not a list:
      //   { donated, received, ongoing: { requestedOngoing, donationOngoing } }
      // The screens filter a flat list themselves, so flatten and de-duplicate
      // (a request can appear in more than one bucket).
      const raw = await http<BackendHistory>("/request/my/history");
      const all = [
        ...(raw.ongoing?.requestedOngoing ?? []),
        ...(raw.ongoing?.donationOngoing ?? []),
        ...(raw.received ?? []),
        ...(raw.donated ?? []),
      ];
      const seen = new Set<string>();
      return all
        .filter((r) => (seen.has(r._id) ? false : seen.add(r._id)))
        .map((r) => toRequest(r, origin));
    }
    await delay();
    return readMockRequests().filter(
      (r) => r.requesterId === mockCurrentUser.id || r.acceptedByDonorId === mockCurrentUser.id,
    );
  },

  /**
   * A review of the other participant after a completed donation: a star
   * score plus optional words. The backend enforces one per person per
   * exchange — this is the UI half of that rule.
   */
  async rateParticipant(
    requestId: string,
    subjectId: string,
    input: ReviewInput,
  ): Promise<void> {
    if (!isMockMode) {
      await http<void>(`/request/${requestId}/rating`, {
        method: "POST",
        body: JSON.stringify(input),
      });
      return;
    }

    await delay(350);
    const list = readMockReviews();
    if (list.some((r) => r.requestId === requestId && r.subjectId === subjectId)) {
      throw new ApiError("You have already reviewed this donation.");
    }
    writeMockReviews([
      {
        id: `rev${Date.now()}`,
        requestId,
        subjectId,
        reviewerName: mockCurrentUser.fullName,
        stars: input.stars,
        comment: input.comment?.trim() || undefined,
        createdAt: new Date().toISOString(),
      },
      ...list,
    ]);
  },

  /** Public donor profile: the directory entry plus its reviews. */
  async getDonorProfile(donorId: string): Promise<DonorProfile> {
    if (!isMockMode) {
      const raw = await http<Parameters<typeof toDonorProfile>[0]>(`/user/donors/${donorId}`);
      return toDonorProfile(raw, origin);
    }

    await delay(300);
    const donor = mockDonors.find((d) => d.id === donorId);
    if (!donor) throw new ApiError("That donor profile no longer exists.", 404);

    const reviews = readMockReviews()
      .filter((r) => r.subjectId === donorId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    // Average and count are derived from the reviews actually shown, so the
    // headline number, the bars and the list can never disagree.
    const ratingCount = reviews.length;
    const averageRating =
      ratingCount === 0
        ? 0
        : reviews.reduce((sum, r) => sum + r.stars, 0) / ratingCount;

    return {
      ...donor,
      averageRating,
      ratingCount,
      reviews,
      breakdown: buildBreakdown(reviews),
      // Donations completed is a different measure from reviews received:
      // not everyone leaves one.
      donationCount: donor.ratingCount,
    };
  },

  /** Reviews written about the signed-in user. */
  async getMyReviews(): Promise<Review[]> {
    if (!isMockMode) {
      const raw = await http<Parameters<typeof toReview>[0][]>("/user/reviews");
      return raw.map((r) => toReview(r, origin));
    }
    await delay(250);
    return readMockReviews()
      .filter((r) => r.subjectId === mockCurrentUser.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  /** Which requests the user has already reviewed, so the UI can hide the form. */
  async getReviewedRequestIds(): Promise<string[]> {
    if (!isMockMode) return http<string[]>("/user/reviews/given");
    await delay(150);
    return readMockReviews()
      .filter((r) => r.reviewerName === mockCurrentUser.fullName)
      .map((r) => r.requestId);
  },
};

/** Which side of a completed request the signed-in user was on. */
export function roleFor(request: BloodRequest, userId: string): HistoryRole {
  return request.requesterId === userId ? "received" : "donated";
}
