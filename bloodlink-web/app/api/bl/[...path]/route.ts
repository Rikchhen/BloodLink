import { NextResponse } from "next/server";
import { apiOrigin, readSessionToken, serverIsMockMode } from "@/shared/api/server-session";

/**
 * Authenticated passthrough to the Node backend.
 *
 * The browser calls /api/bl/<path> on this origin; the cookie rides along
 * automatically, and the Bearer header is attached here, server-side. That is
 * what lets the token stay httpOnly — page scripts never need to read it.
 *
 * It also means the backend is never called cross-origin from the browser,
 * so there is no CORS configuration to maintain.
 */
async function forward(request: Request, path: string[]) {
  if (serverIsMockMode) {
    return NextResponse.json(
      { message: "No backend configured. Set NEXT_PUBLIC_API_URL." },
      { status: 503 },
    );
  }

  const token = await readSessionToken();
  const url = new URL(request.url);
  const target = `${apiOrigin}/api/${path.join("/")}${url.search}`;

  const init: RequestInit = {
    method: request.method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  };

  if (request.method !== "GET" && request.method !== "DELETE") {
    init.body = await request.text();
  }

  let res: Response;
  try {
    res = await fetch(target, init);
  } catch {
    return NextResponse.json(
      { message: "Could not reach the server. Check your connection." },
      { status: 502 },
    );
  }

  if (res.status === 204) return new NextResponse(null, { status: 204 });

  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path);
}
export async function POST(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path);
}
export async function PATCH(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path);
}
export async function PUT(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path);
}
export async function DELETE(request: Request, ctx: Ctx) {
  return forward(request, (await ctx.params).path);
}
