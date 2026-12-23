import { chmod, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/server", async (orig) => ({ ...(await orig<object>()), after: (fn: () => unknown) => void fn() }));

const dir = await mkdtemp(path.join(os.tmpdir(), "rk-unit-"));
process.env.DATA_DIR = dir;
process.env.LEAD_RATE_LIMIT = "1000";
process.env.LEAD_FORM_ENABLED = "1";

const { GET: getHealth } = await import("@/app/api/health/route");
const { POST: postLead } = await import("@/app/api/leads/route");
const { GET: listLeads } = await import("@/app/api/admin/leads/route");
const { GET: exportCsv } = await import("@/app/api/admin/leads/export/route");
const { PUT: putContent } = await import("@/app/api/admin/content/route");
const { GET: getMediaFile } = await import("@/app/media/[file]/route");
const { createUser, login, sessionFromToken } = await import("@/lib/auth");
const { csvCell, deleteLeads, getLeads, leadsEnabled } = await import("@/lib/leads");
const { getContent, getDraft, publish, restoreContentBackup, rollback, saveDraft, listVersions } = await import("@/lib/content");
const { addImage, getMedia } = await import("@/lib/media");
const { sameOrigin } = await import("@/lib/api");
const { safeUrl, siteUrl } = await import("@/lib/site");
const { findPage, metadataFor } = await import("@/components/site/seo");
const { listBackups, restoreBackup } = await import("@/lib/store");
const { seedContent } = await import("../../seed/content");
const { Content } = await import("@/lib/schema");

const touch = { params: { utm_source: "google", utm_campaign: "klang", gclid: "abc123", custom_x: "1" }, landing: "/?utm_source=google", referrer: "https://www.google.com/", at: new Date().toISOString() };
const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
const input = (over: Record<string, unknown> = {}) => ({
  name: "Test Person", phone: "012-345 6789", email: "", pickup: "Puchong", destination: "Cheras", moveDate: tomorrow, propertyType: "house", lorry: "3t",
  helpers: 2, message: "", language: "en", page: "/", consent: "unset", attribution: { first: touch, last: touch }, website: "", captcha: "", ...over,
});
const req = (url: string, body?: unknown, headers: Record<string, string> = {}, method = body ? "POST" : "GET") =>
  new Request(url, { method, headers: { host: "localhost", origin: "http://localhost", "content-type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined });
const ctx = { params: Promise.resolve({}) };
const cookies: Record<string, { cookie: string; "x-csrf-token": string }> = {};

beforeAll(async () => {
  for (const role of ["admin", "editor", "sales"] as const) {
    const password = `pw-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    await createUser({ email: `${role}@example.test`, name: role, role, password });
    const s = (await login(`${role}@example.test`, password))!;
    cookies[role] = { cookie: `rk_session=${s.token}`, "x-csrf-token": s.csrf };
  }
});
afterAll(() => rm(dir, { recursive: true, force: true }));

describe("seed content", () => {
  it("is valid and complete in both languages", () => {
    const content = Content.parse(seedContent);
    expect(content.pages.filter((p) => p.kind === "landing")).toHaveLength(12);
    const empty: string[] = [];
    const walk = (v: unknown, at: string) => {
      if (!v || typeof v !== "object") return;
      const o = v as Record<string, unknown>;
      if (typeof o.en === "string" && typeof o.ms === "string" && !at.includes("slug") && !!o.en !== !!o.ms) empty.push(at);
      for (const [k, x] of Object.entries(o)) walk(x, `${at}.${k}`);
    };
    walk(content, "content");
    expect(empty).toEqual([]);
    for (const lang of ["en", "ms"] as const) {
      const titles = content.pages.map((p) => p.seo.title[lang]);
      expect(new Set(titles).size).toBe(titles.length);
      const intros = content.pages.map((p) => p.intro[lang]).filter(Boolean);
      expect(new Set(intros).size).toBe(intros.length);
    }
  });
});

describe("admin login from .env", () => {
  it("signs in, rejects wrong passwords and drops the session when the password changes", async () => {
    process.env.ADMIN_EMAIL = "Owner@Example.test";
    process.env.ADMIN_PASSWORD = "first-long-password";
    expect(await login("owner@example.test", "wrong-password-here")).toBeNull();
    const session = await login("owner@example.test", "first-long-password");
    expect(session?.user.role).toBe("admin");
    expect((await sessionFromToken(session!.token))?.email).toBe("owner@example.test");
    process.env.ADMIN_PASSWORD = "second-long-password";
    expect(await sessionFromToken(session!.token)).toBeNull();
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD;
  });
});

describe("lead API", () => {
  it("is closed while the website has no form", async () => {
    delete process.env.LEAD_FORM_ENABLED;
    expect(leadsEnabled()).toBe(false);
    expect((await postLead(req("http://localhost/api/leads/", input()))).status).toBe(404);
    process.env.LEAD_FORM_ENABLED = "1";
    expect(leadsEnabled()).toBe(true);
  });
  it("stores a lead with all ad parameters", async () => {
    const res = await postLead(req("http://localhost/api/leads/", input()));
    expect(res.status).toBe(201);
    const [lead] = await getLeads();
    expect(lead.attribution.last.params).toMatchObject({ gclid: "abc123", custom_x: "1" });
  });
  it("detects a duplicate", async () => {
    const res = await postLead(req("http://localhost/api/leads/", input({ phone: "+60 12 345 6789" })));
    expect((await res.json()).data.duplicate).toBe(true);
    expect(await getLeads()).toHaveLength(1);
  });
  it("rejects bad input, past dates and cross-site posts, and drops honeypot spam", async () => {
    expect((await postLead(req("http://localhost/api/leads/", input({ phone: "abc" })))).status).toBe(422);
    expect((await postLead(req("http://localhost/api/leads/", input({ moveDate: "2000-01-01" })))).status).toBe(422);
    expect((await postLead(req("http://localhost/api/leads/", input(), { origin: "https://evil.test" }))).status).toBe(403);
    expect((await postLead(req("http://localhost/api/leads/", input({ website: "spam" })))).status).toBe(200);
    expect(await getLeads()).toHaveLength(1);
  });
  it("keeps every record under concurrent submissions", async () => {
    const results = await Promise.all(Array.from({ length: 25 }, (_, i) => postLead(req("http://localhost/api/leads/", input({ phone: `0112000${String(i).padStart(4, "0")}` })))));
    expect(results.every((r) => r.status === 201)).toBe(true);
    expect(await getLeads()).toHaveLength(26);
  });
});

describe("access control", () => {
  it("blocks anonymous and wrong roles", async () => {
    expect((await listLeads(req("http://localhost/api/admin/leads/"), ctx)).status).toBe(401);
    expect((await listLeads(req("http://localhost/api/admin/leads/", undefined, cookies.editor), ctx)).status).toBe(403);
    expect((await listLeads(req("http://localhost/api/admin/leads/", undefined, cookies.sales), ctx)).status).toBe(200);
  });
  it("requires the CSRF token for writes", async () => {
    const draft = await getDraft();
    const body = { content: draft.content, revision: draft.revision };
    const noToken = await putContent(req("http://localhost/api/admin/content/", body, { cookie: cookies.editor.cookie }, "PUT"), ctx);
    expect(noToken.status).toBe(403);
    expect((await putContent(req("http://localhost/api/admin/content/", body, cookies.sales, "PUT"), ctx)).status).toBe(403);
    expect((await putContent(req("http://localhost/api/admin/content/", body, cookies.editor, "PUT"), ctx)).status).toBe(200);
  });
});

describe("CSV", () => {
  it("neutralises formulas", async () => {
    expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`);
    expect(csvCell("+60123")).toBe(`"'+60123"`);
    const res = await exportCsv(req("http://localhost/api/admin/leads/export/", undefined, cookies.admin), ctx);
    expect(res.headers.get("content-type")).toContain("text/csv");
    expect(await res.text()).toContain("abc123");
  });
});

describe("content workflow", () => {
  it("keeps drafts private until published and can roll back", async () => {
    const { content, revision } = await getDraft();
    const original = content.settings.contact.phoneDisplay;
    content.settings.contact.phoneDisplay = "+60 00-000 0000";
    await saveDraft(content, revision);
    await expect(saveDraft(content, revision)).rejects.toThrow(/Someone else/);
    expect((await getContent()).settings.contact.phoneDisplay).toBe(original);
    await publish("tester");
    expect((await getContent()).settings.contact.phoneDisplay).toBe("+60 00-000 0000");
    const versions = await listVersions();
    await rollback(versions.at(-1)!.id, "tester");
    expect((await getContent()).settings.contact.phoneDisplay).toBe(original);
  });
  it("refuses duplicate page addresses", async () => {
    const { content, revision } = await getDraft();
    content.pages[2].slug.en = content.pages[1].slug.en;
    await expect(saveDraft(content, revision)).rejects.toThrow(/same EN address/);
  });
});

describe("images", () => {
  it("converts uploads to WebP under 150 KB", async () => {
    const big = await sharp({ create: { width: 2600, height: 1800, channels: 3, background: "#888", noise: { type: "gaussian", mean: 128, sigma: 12 } } }).jpeg({ quality: 95 }).toBuffer();
    const item = await addImage(big, { en: "a", ms: "b" }).catch((e: Error) => e);
    const ok = await addImage(await sharp("assets/source/office-move.webp").png().toBuffer(), { en: "a", ms: "b" });
    expect(ok.bytes).toBeLessThan(150 * 1024);
    expect(ok.originalBytes).toBeGreaterThan(ok.bytes);
    if (item instanceof Error) expect(item.message).toMatch(/cannot be compressed/);
    else expect(item.bytes).toBeLessThan(150 * 1024);
    expect((await getMedia()).some((m) => m.id === ok.id)).toBe(true);
  });
  it("refuses SVG and non-images", async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>');
    await expect(addImage(svg, { en: "", ms: "" })).rejects.toThrow(/refused|supported/);
    await expect(addImage(Buffer.from("MZ\x90\x00 not an image"), { en: "", ms: "" })).rejects.toThrow(/supported/);
  });
});

describe("backups and erasure", () => {
  it("restores a backup, and erasing a person also removes lead backups", async () => {
    const files = await listBackups("leads");
    expect(files.length).toBeGreaterThan(0);
    await restoreBackup("leads", files[0]);
    await expect(restoreBackup("leads", "../users.json")).rejects.toThrow();
    const removed = await deleteLeads((l) => l.name === "Test Person");
    expect(removed).toBeGreaterThan(0);
    expect(await listBackups("leads")).toHaveLength(0);
    expect((await readdir(dir)).some((f) => f.endsWith(".tmp"))).toBe(false);
  });
});

describe("read-only hosting fallback", () => {
  it("serves seed media in memory when DATA_DIR cannot be created", async () => {
    const roParent = await mkdtemp(path.join(os.tmpdir(), "rk-ro-"));
    await chmod(roParent, 0o555);
    process.env.DATA_DIR = path.join(roParent, "data");
    try {
      const items = await getMedia();
      expect(items.some((m) => m.file === "loading-bay.webp")).toBe(true);
      const res = await getMediaFile(new Request("http://localhost/media/loading-bay.webp"), {
        params: Promise.resolve({ file: "loading-bay.webp" }),
      });
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("image/webp");
    } finally {
      process.env.DATA_DIR = dir;
      await chmod(roParent, 0o755);
      await rm(roParent, { recursive: true, force: true });
    }
  });

  it("derives siteUrl from Vercel env vars when SITE_URL is unset", () => {
    const prev = { site: process.env.SITE_URL, prod: process.env.VERCEL_PROJECT_PRODUCTION_URL, url: process.env.VERCEL_URL };
    try {
      delete process.env.SITE_URL;
      process.env.VERCEL_PROJECT_PRODUCTION_URL = "example.vercel.app";
      process.env.VERCEL_URL = "preview.vercel.app";
      expect(siteUrl()).toBe("https://example.vercel.app");
      delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
      expect(siteUrl()).toBe("https://preview.vercel.app");
      process.env.SITE_URL = "https://custom.example/";
      expect(siteUrl()).toBe("https://custom.example");
    } finally {
      if (prev.site === undefined) delete process.env.SITE_URL;
      else process.env.SITE_URL = prev.site;
      if (prev.prod === undefined) delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
      else process.env.VERCEL_PROJECT_PRODUCTION_URL = prev.prod;
      if (prev.url === undefined) delete process.env.VERCEL_URL;
      else process.env.VERCEL_URL = prev.url;
    }
  });
});

describe("live CMS safety and Hostinger readiness", () => {
  it("prevents hiding the home page or saving invalid asset URLs", async () => {
    const { content, revision } = await getDraft();
    const hiddenHome = structuredClone(content);
    hiddenHome.pages.find((p) => p.kind === "home")!.visible = false;
    await expect(saveDraft(hiddenHome, revision)).rejects.toThrow(/home page must stay visible/);

    const badAsset = structuredClone(content);
    badAsset.settings.seo.ogImage = "javascript:alert(1)";
    await expect(saveDraft(badAsset, revision)).rejects.toThrow();
  });

  it("allows previewing hidden pages only when draft mode is active", async () => {
    const { content } = await getDraft();
    const cloned = structuredClone(content);
    cloned.pages[1].visible = false;
    const slug = cloned.pages[1].slug.en;
    expect(findPage(cloned, "en", slug, false)).toBeUndefined();
    expect(findPage(cloned, "en", slug, true)?.key).toBe(cloned.pages[1].key);
  });

  it("keeps SEO metadata valid even with malformed ogImage input", () => {
    const cloned = structuredClone(seedContent);
    cloned.settings.seo.ogImage = "http://[::1";
    expect(safeUrl(cloned.settings.seo.ogImage, "https://example.com")).toBe("https://example.com/og.jpg");
    const meta = metadataFor(cloned, "en", cloned.pages[0]);
    expect(meta.openGraph?.images).toBeTruthy();
  });

  it("handles multi-proxy x-forwarded-host headers and exposes /api/health", async () => {
    const proxied = new Request("http://127.0.0.1:3000/api/auth/login/", {
      method: "POST",
      headers: { origin: "https://example.my", "x-forwarded-host": "example.my, internal-proxy:3000" },
    });
    expect(sameOrigin(proxied)).toBe(true);
    const health = await getHealth();
    expect(health.status).toBe(200);
    expect((await health.json()).ok).toBe(true);
  });

  it("keeps the live website running if published JSON is corrupted on disk and rejects broken backups", async () => {
    const settingsPath = path.join(dir, "settings.json");
    const prevRaw = await readFile(settingsPath, "utf8");
    try {
      await writeFile(settingsPath, "{not valid json", "utf8");
      const live = await getContent("published");
      expect(live.settings.brand.name).toBe(seedContent.settings.brand.name);
    } finally {
      await writeFile(settingsPath, prevRaw, "utf8");
    }
    const backups = await listBackups("settings");
    expect(backups.length).toBeGreaterThan(0);
    await expect(restoreContentBackup("settings", "../missing.json")).rejects.toThrow();
    await restoreContentBackup("settings", backups[0]);
    expect((await getContent("published")).settings.brand.name).toBe(seedContent.settings.brand.name);
  });
});
