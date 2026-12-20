import type { BloodGroup } from "@/shared/config/blood-groups";
import type { BloodRequest, RequestStatus } from "@/shared/api/types";
import { toAppGroup } from "@/shared/api/adapters";
import { mockRequests } from "@/shared/api/mock-data";

/**
 * A blood request stripped of everything that identifies a person.
 *
 * This is what a shared link exposes, and a shared link can travel anywhere —
 * forwarded, posted in a group, indexed if someone republishes it. So it
 * carries only what a stranger needs in order to decide whether they can help:
 * the group, the hospital, the reason, and how long it has been waiting.
 *
 * Never add names, phone numbers, email addresses or patient details here.
 */
export type PublicRequest = {
  id: string;
  bloodGroup: BloodGroup;
  condition: string;
  hospitalName: string;
  hospitalAddress: string;
  status: RequestStatus;
  createdAt: string;
};

export function toPublicRequest(request: BloodRequest): PublicRequest {
  return {
    id: request.id,
    bloodGroup: request.bloodGroup,
    condition: request.condition,
    hospitalName: request.hospital.name,
    hospitalAddress: request.hospital.address,
    status: request.status,
    createdAt: request.createdAt,
  };
}

/** The redacted shape the backend returns for a shared link. */
export type BackendPublicRequest = {
  _id: string;
  recipientBloodId: { bloodGroup: string } | null;
  hospitalId: { name: string; location?: { coordinates: [number, number] } } | null;
  recipientDetails: string;
  recipientCondition: string;
  requestStatus: string;
  createdAt: string;
};

/**
 * Maps the backend's redacted payload. The backend decides what a stranger
 * may see; this only renames the fields, and adds nothing of its own.
 */
export function fromBackendPublicRequest(raw: BackendPublicRequest): PublicRequest {
  const point = raw.hospitalId?.location?.coordinates;
  return {
    id: raw._id,
    bloodGroup: toAppGroup(raw.recipientBloodId?.bloodGroup ?? "O+"),
    condition: raw.recipientDetails,
    hospitalName: raw.hospitalId?.name ?? "Hospital",
    hospitalAddress: point ? `${point[1].toFixed(4)}, ${point[0].toFixed(4)}` : "",
    status: raw.requestStatus === "finished" ? "completed" : (raw.requestStatus as RequestStatus),
    createdAt: raw.createdAt,
  };
}

/**
 * Server-side lookup, used only to build the link preview (Open Graph tags)
 * so a shared link shows "O+ needed at Bir Hospital" in WhatsApp or Facebook
 * rather than a bare URL.
 *
 * In mock mode the server can only see seeded requests — anything created in
 * the browser lives in localStorage, which the server cannot read. The page
 * body still renders those correctly on the client; only the preview text
 * falls back. With a real backend configured, both paths work.
 */
export async function fetchPublicRequestForMetadata(
  id: string,
): Promise<PublicRequest | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/api/request/${id}/public`, { cache: "no-store" });
      if (!res.ok) return null;
      const body = (await res.json()) as { data?: BackendPublicRequest };
      return body.data ? fromBackendPublicRequest(body.data) : null;
    } catch {
      return null;
    }
  }

  const seeded = mockRequests.find((r) => r.id === id);
  return seeded ? toPublicRequest(seeded) : null;
}
