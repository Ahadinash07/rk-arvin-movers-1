import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const https = (req.headers.get("x-forwarded-proto") || req.nextUrl.protocol).startsWith("https");
  const admin = req.nextUrl.pathname.startsWith("/admin");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.google.com https://*.google.com.my https://*.doubleclick.net https://www.facebook.com",
    "font-src 'self'",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.google.com https://*.doubleclick.net https://*.googleadservices.com https://connect.facebook.net https://www.facebook.com",
    "frame-src https://challenges.cloudflare.com https://www.googletagmanager.com https://*.doubleclick.net",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(https ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce);
  headers.set("x-pathname", req.nextUrl.pathname);
  headers.set("content-security-policy", csp);
  const res = NextResponse.next({ request: { headers } });
  res.headers.set("content-security-policy", csp);
  res.headers.set("x-content-type-options", "nosniff");
  res.headers.set("x-frame-options", "DENY");
  res.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  res.headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  if (https) res.headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  if (admin || req.nextUrl.searchParams.has("preview")) {
    res.headers.set("x-robots-tag", "noindex, nofollow");
    res.headers.set("cache-control", "no-store");
  }
  if (!req.nextUrl.pathname.startsWith("/media/") && !req.nextUrl.pathname.startsWith("/brand/")) {
    // Prevent shared/Hostinger LiteSpeed proxies from serving stale SSR HTML after admin updates.
    res.headers.set("x-litespeed-cache-control", "no-cache");
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
