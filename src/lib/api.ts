import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { can, safeEqual, sessionFromToken, SESSION_COOKIE, type Permission, type SessionUser } from "./auth";
import { Conflict } from "./content";

export const ok = <T>(data: T, init?: ResponseInit) => NextResponse.json({ ok: true, data }, init);
export const fail = (status: number, error: string, details?: unknown) => NextResponse.json({ ok: false, error, details }, { status });

export function cookie(req: Request, name: string) {
  const match = req.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** Rejects cross-site writes: the Origin host must be the host being called. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = (req.headers.get("x-forwarded-host")?.split(",")[0] || req.headers.get("host") || "").trim();
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson(req: Request, maxBytes = 2_000_000): Promise<unknown> {
  if (!req.headers.get("content-type")?.includes("application/json")) throw new HttpError(415, "Send JSON.");
  const text = await req.text();
  if (Buffer.byteLength(text) > maxBytes) throw new HttpError(413, "The request is too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "The request is not valid JSON.");
  }
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function handleError(e: unknown) {
  if (e instanceof HttpError) return fail(e.status, e.message);
  if (e instanceof Conflict) return fail(409, e.message);
  if (e instanceof ZodError) {
    const details = e.issues.slice(0, 20).map((i) => ({ path: i.path.join("."), message: i.message }));
    return fail(422, `Check the highlighted values: ${details.map((d) => `${d.path} (${d.message})`).slice(0, 4).join("; ")}`, details);
  }
  const err = e as NodeJS.ErrnoException;
  if (err.code) {
    console.error("api error", err.code);
    return fail(
      500,
      err.code === "EROFS"
        ? "This deployment storage is read-only. Set a persistent server disk to save changes."
        : "The server could not complete this. Try again.",
    );
  }
  return fail(400, err.message);
}

type Ctx = { params: Promise<Record<string, string>> };

/** Every admin API goes through this: session, role and (for writes) CSRF are checked on the server. */
export function withAuth(permission: Permission | null, handler: (req: Request, user: SessionUser, params: Record<string, string>) => Promise<Response>) {
  return async (req: Request, ctx: Ctx) => {
    try {
      const user = await sessionFromToken(cookie(req, SESSION_COOKIE));
      if (!user) return fail(401, "Please sign in.");
      if (permission && !can(user.role, permission)) return fail(403, "Your role does not allow this.");
      if (req.method !== "GET" && req.method !== "HEAD") {
        if (!sameOrigin(req) || !safeEqual(req.headers.get("x-csrf-token") ?? "", user.csrf)) return fail(403, "Security check failed. Reload the page.");
      }
      return await handler(req, user, await ctx.params);
    } catch (e) {
      return handleError(e);
    }
  };
}
