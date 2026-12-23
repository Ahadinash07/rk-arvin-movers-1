"use client";

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const csrf = document.cookie.match(/(?:^|;\s*)rk_csrf=([^;]*)/)?.[1] ?? "";
  const res = await fetch(path, {
    method: init.method ?? "GET",
    headers: { "x-csrf-token": decodeURIComponent(csrf), ...(init.body !== undefined ? { "content-type": "application/json" } : {}) },
    body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
    cache: "no-store",
  });
  if (res.status === 401 && !path.includes("/login")) window.location.assign("/admin/login/");
  const json = await res.json().catch(() => ({ ok: false, error: `Request failed (${res.status})` }));
  if (!json.ok) throw new Error(json.error);
  return json.data as T;
}
export const kb = (bytes: number) => `${(bytes / 1024).toFixed(0)} KB`;
export const when = (iso: string) => new Date(iso).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" });
