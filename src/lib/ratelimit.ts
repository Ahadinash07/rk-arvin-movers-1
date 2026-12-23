/** In-memory fixed window limiter (single instance by design). */
const g = globalThis as unknown as { __hits?: Map<string, { n: number; reset: number }> };
const hits = (g.__hits ??= new Map());

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  h.n++;
  return h.n <= max;
}

/** Client IP as seen by the reverse proxy in front of the app (the last hop it appended). */
export function clientIp(req: Request): string {
  return req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "local";
}
