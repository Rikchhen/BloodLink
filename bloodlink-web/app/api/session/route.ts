import { NextResponse } from "next/server";
import {
  apiOrigin,
  clearSessionToken,
  readSessionToken,
  serverIsMockMode,
  writeSessionToken,
} from "@/shared/api/server-session";
import { mockCurrentUser } from "@/shared/api/mock-data";
import type { SignUpInput, User } from "@/shared/api/types";
import { fromSignUp, groupToId, toUser, type BloodRef } from "@/shared/api/adapters";

/** Unwrap the backend's { success, data } envelope. */
async function unwrap(res: Response) {
  const body = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data: body?.data, body };
}

async function bloodIdFor(group: string): Promise<string | null> {
  const res = await fetch(`${apiOrigin}/api/bloodGroup`, { cache: "no-store" });
  if (!res.ok) return null;
  const refs = ((await res.json())?.data ?? []) as BloodRef[];
  return groupToId(group, refs) ?? null;
}

/**
 * Session endpoints. These exist so the auth token is set and read on the
 * server as an httpOnly cookie — the browser never holds it in JavaScript.
 *
 * GET    → the signed-in user, or 401
 * POST   → log in / register, sets the cookie
 * DELETE → log out, clears the cookie
 */

function mockUserWithAvailability(isAvailable: boolean): User {
  return { ...mockCurrentUser, isAvailable };
}

export async function GET() {
  const token = await readSessionToken();
  if (!token) {
    return NextResponse.json({ message: "Not signed in" }, { status: 401 });
  }

  if (serverIsMockMode) {
    // Availability is a client-side preference in mock mode; default to the
    // seed value and let the client reconcile it.
    return NextResponse.json(mockUserWithAvailability(mockCurrentUser.isAvailable));
  }

  const res = await fetch(`${apiOrigin}/api/user/profile`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const { ok, data } = await unwrap(res);
  if (!ok) {
    await clearSessionToken();
    return NextResponse.json({ message: "Session expired" }, { status: 401 });
  }
  return NextResponse.json(toUser(data, apiOrigin));
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }

  const { action, ...payload } = body as { action?: string } & Record<string, unknown>;

  if (serverIsMockMode) {
    if (action === "login") {
      const email = String(payload.email ?? "");
      const password = String(payload.password ?? "");
      if (!email.includes("@") || password.length < 6) {
        return NextResponse.json(
          { message: "Email or password is incorrect." },
          { status: 401 },
        );
      }
      await writeSessionToken("mock-token");
      return NextResponse.json(mockCurrentUser);
    }

    if (action === "register") {
      await writeSessionToken("mock-token");
      return NextResponse.json({
        ...mockCurrentUser,
        fullName: String(payload.fullName ?? mockCurrentUser.fullName),
        email: String(payload.email ?? mockCurrentUser.email),
        phone: String(payload.phone ?? mockCurrentUser.phone),
        bloodGroup: payload.bloodGroup ?? mockCurrentUser.bloodGroup,
        gender: payload.gender ?? mockCurrentUser.gender,
        dateOfBirth: String(payload.dateOfBirth ?? mockCurrentUser.dateOfBirth),
        healthCondition: payload.healthCondition ?? "",
      });
    }

    return NextResponse.json({ message: "Unknown action" }, { status: 400 });
  }

  let outgoing: Record<string, unknown> = payload;

  if (action === "register") {
    const input = payload as unknown as SignUpInput;
    const bloodId = await bloodIdFor(input.bloodGroup);
    if (!bloodId) {
      return NextResponse.json({ message: "Unknown blood group." }, { status: 400 });
    }
    // Field names differ between this app and the backend; adapters owns that.
    outgoing = fromSignUp(input, bloodId);
  }

  const path = action === "register" ? "/api/auth/register" : "/api/auth/login";
  const res = await fetch(`${apiOrigin}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(outgoing),
    cache: "no-store",
  });

  const { ok, status, data, body: envelope } = await unwrap(res);
  if (!ok) {
    return NextResponse.json(
      { message: envelope?.message ?? "Could not sign you in." },
      { status },
    );
  }

  // Login returns the token beside `data`; registration does not issue one.
  // Only the user object crosses back to the browser — the token is sealed
  // into the httpOnly cookie here.
  if (envelope?.token) await writeSessionToken(String(envelope.token));
  return NextResponse.json(toUser(data, apiOrigin));
}

export async function DELETE() {
  const token = await readSessionToken();

  if (!serverIsMockMode && token) {
    await fetch(`${apiOrigin}/api/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
  }

  await clearSessionToken();
  return new NextResponse(null, { status: 204 });
}
