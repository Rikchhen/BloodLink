import "server-only";
import { cookies } from "next/headers";

/**
 * Server-side session cookie.
 *
 * The token lives here rather than in localStorage so that page JavaScript —
 * and therefore any XSS on the page — cannot read it. The browser attaches it
 * automatically to same-origin requests, and the route handlers in app/api
 * are the only code that ever sees its value.
 */
export const SESSION_COOKIE = "bloodlink_session";

const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export async function readSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function writeSessionToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSessionToken(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Backend origin, or "" when running on the in-memory mock. */
export const apiOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
export const serverIsMockMode = apiOrigin === "";
