import { CSRF_COOKIE, SESSION_COOKIE, SESSION_HOURS } from "./auth";
import type { NextResponse } from "next/server";

const secure = () => process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_COOKIES !== "1";

export function setSession(res: NextResponse, token: string, csrf: string) {
  const base = { sameSite: "lax" as const, secure: secure(), path: "/", maxAge: SESSION_HOURS * 3600 };
  res.cookies.set(SESSION_COOKIE, token, { ...base, httpOnly: true });
  res.cookies.set(CSRF_COOKIE, csrf, { ...base, httpOnly: false });
}
export function clearSession(res: NextResponse) {
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(CSRF_COOKIE);
}
