import { NextResponse } from "next/server";
import { apiOrigin, serverIsMockMode } from "@/shared/api/server-session";

/**
 * Unauthenticated passthrough for a shared request link.
 *
 * A link pasted into a messaging application is opened by people who have no
 * account, so this route deliberately attaches no session token. The backend
 * endpoint it calls returns only the fields a stranger may see: blood group,
 * hospital, reason, urgency and the time it was posted. No name, telephone
 * number, electronic mail address or patient detail is included, and the
 * redaction happens on the server rather than in the page.
 */
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  if (serverIsMockMode) {
    return NextResponse.json(
      { message: "No backend configured. Set NEXT_PUBLIC_API_URL." },
      { status: 503 },
    );
  }

  const { id } = await ctx.params;
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) {
    return NextResponse.json({ message: "That request no longer exists." }, { status: 404 });
  }

  let res: Response;
  try {
    res = await fetch(`${apiOrigin}/api/request/${encodeURIComponent(id)}/public`, {
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { message: "Could not reach the server. Check your connection." },
      { status: 502 },
    );
  }

  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
