import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const tomorrow = new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10);

async function signIn(page: Page) {
  await page.goto("/admin/login/");
  await page.getByLabel("Email").fill("admin@example.test");
  await page.getByLabel("Password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

test("language switch keeps the visitor on the same page", async ({ page }) => {
  await page.goto("/house-moving-services-malaysia/");
  await page.getByRole("banner").getByRole("link", { name: "BM", exact: true }).click();
  await expect(page).toHaveURL(/\/ms\/servis-pindah-rumah\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await page.getByRole("banner").getByRole("link", { name: "Lori Kami" }).click();
  await expect(page).toHaveURL(/\/ms\/lori-kami\/$/);
  await page.getByRole("banner").getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/our-vehicles\/$/);
});

test("contact links use the business number", async ({ page }) => {
  await page.goto("/");
  const tel = await page.locator('a[href^="tel:"]').evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
  expect(tel).toEqual(["tel:+60122633148"]);
  const wa = await page.locator('a[href*="wa.me"]').evaluateAll((a) => [...new Set(a.map((x) => new URL((x as HTMLAnchorElement).href).pathname))]);
  expect(wa).toEqual(["/60122633148"]);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("#1 Reliable House Movers");
  const ids = await page.locator("main > section h2").allTextContents();
  expect(ids.findIndex((t) => t.includes("Moving Made Easier"))).toBeLessThan(ids.findIndex((t) => t.includes("Complete Moving")));
});

test("no form or cookie banner, call and WhatsApp on every page", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/", "/contact-us/", "/house-moving-services-malaysia/", "/ms/lori-kami/"]) {
    await page.goto(path);
    await expect(page.locator("form, input, textarea, select")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^(Accept|Decline|Terima|Tolak)$/ })).toHaveCount(0);
    await expect(page.locator('main a[href^="tel:"]').first()).toBeVisible();
    await expect(page.locator('main a[href*="wa.me"]').first()).toBeVisible();
  }
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Moving in pictures" })).toBeVisible();
  await page.getByRole("button", { name: /^View photo/ }).first().click();
  await expect(page.getByRole("dialog")).toContainText("1 / 9");
  await page.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("dialog")).toContainText("2 / 9");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("phone layout shows the banner photo first", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const image = (await page.locator("main section img").first().boundingBox())!;
  const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  const header = (await page.getByRole("banner").boundingBox())!;
  expect(image.y).toBeCloseTo(header.height, 0);
  expect(heading.y).toBeGreaterThan(image.y + image.height - 60);
});

test("a stored enquiry shows in the CRM and exports to CSV", async ({ page, request }) => {
  const touch = { params: { utm_campaign: "klang-test" }, landing: "/", referrer: "", at: new Date().toISOString() };
  const res = await request.post("/api/leads/", {
    headers: { origin: "http://localhost:3200" },
    data: { name: "=Browser Tester", phone: "012-999 8877", email: "", pickup: "Cheras", destination: "Puchong", moveDate: tomorrow, propertyType: "house", lorry: "3t", helpers: 2, message: "", language: "en", page: "/", consent: "unset", attribution: { first: touch, last: touch }, website: "", captcha: "" },
  });
  expect(res.status()).toBe(201);
  await signIn(page);
  await page.goto("/admin/leads/");
  await page.getByRole("link", { name: "=Browser Tester" }).click();
  await expect(page.getByText("klang-test").first()).toBeVisible();
  await page.goto("/admin/leads/");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Export CSV" }).click()]);
  expect(await readFile((await download.path())!, "utf8")).toContain(`"'=Browser Tester"`);
});

test("unauthorised access is blocked", async ({ page, request }) => {
  await page.goto("/admin/leads/");
  await expect(page).toHaveURL(/\/admin\/login\/$/);
  expect((await request.get("/api/admin/leads/")).status()).toBe(401);
  expect((await request.get("/api/admin/content/")).status()).toBe(401);
  expect((await request.get("/api/admin/leads/export/")).status()).toBe(401);
  const res = await request.get("/");
  expect(res.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(res.headers()["x-content-type-options"]).toBe("nosniff");
});

test("edit, preview, publish, image upload and replace, gallery toggle", async ({ page, browser }) => {
  await signIn(page);
  await page.goto("/admin/content/");
  const hero = page.locator('[data-section="hero"]');
  await hero.getByRole("button", { name: /Hero/ }).click();
  await hero.getByRole("group", { name: "Heading" }).getByRole("textbox").first().fill("Edited headline for testing");

  // Replace the hero photo.
  const slot = hero.getByRole("group", { name: "Desktop image" }).or(hero.getByRole("group", { name: "Image" })).first();
  await slot.locator('input[type="file"]').first().setInputFiles("assets/source/sofa-carry.webp");
  await expect(slot.getByText(/Saved as WebP/).first()).toBeVisible({ timeout: 30_000 });

  // Add one more photo to the gallery.
  const gallery = page.locator('[data-section="gallery"]');
  await gallery.getByRole("button", { name: /Gallery/ }).click();
  await gallery.getByRole("button", { name: "+ Add item" }).click();
  await gallery.locator("summary").last().click();
  await gallery.locator('details').last().locator('input[type="file"]').first().setInputFiles("assets/source/office-move.webp");
  await expect(gallery.getByText(/Saved as WebP/).first()).toBeVisible({ timeout: 30_000 });

  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/?preview=1");
  await expect(visitor.getByRole("heading", { level: 1 })).not.toContainText("Edited headline");
  const preview = await page.context().newPage();
  await preview.goto("/?preview=1");
  await expect(preview.getByRole("heading", { level: 1 })).toContainText("Edited headline");

  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published. The website is updated.")).toBeVisible();
  await visitor.goto("/");
  await expect(visitor.getByRole("heading", { level: 1 })).toContainText("Edited headline");
  await expect(visitor.getByRole("button", { name: /^View photo/ })).toHaveCount(10);
  const src = await visitor.locator("main section img").first().getAttribute("src");
  expect(src).toMatch(/\/media\/img-/);
  expect((await visitor.request.get(src!)).headers()["content-type"]).toBe("image/webp");

  await page.goto("/admin/history/");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Restore" }).first().click();
  await expect(page.getByText("Version restored and live.")).toBeVisible();
  await visitor.goto("/");
  await expect(visitor.getByRole("heading", { level: 1 })).toContainText("#1 Reliable");
});

test("page CRUD updates live site immediately without rebuilding", async ({ page, browser }) => {
  await signIn(page);
  await page.goto("/admin/pages/");
  await page.getByRole("button", { name: "+ New page" }).click();
  await page.getByRole("group", { name: "Page address" }).getByRole("textbox").first().fill("hostinger-live-test");
  await page.getByRole("group", { name: "Page address" }).getByRole("textbox").nth(1).fill("hostinger-live-test-bm");
  await page.getByRole("group", { name: "Heading" }).getByRole("textbox").first().fill("Live Hostinger Page");
  await page.getByRole("group", { name: "Heading" }).getByRole("textbox").nth(1).fill("Halaman Langsung Hostinger");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();

  const visitor = await (await browser.newContext()).newPage();
  expect((await visitor.goto("/hostinger-live-test/"))?.status()).toBe(404);
  const preview = await page.context().newPage();
  await preview.goto("/hostinger-live-test/?preview=1");
  await expect(preview.getByRole("heading", { level: 1 })).toContainText("Live Hostinger Page");

  await page.getByLabel("Show on website").check();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published. The website is updated.")).toBeVisible();
  await visitor.goto("/hostinger-live-test/");
  await expect(visitor.getByRole("heading", { level: 1 })).toContainText("Live Hostinger Page");

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published. The website is updated.")).toBeVisible();
  expect((await visitor.goto("/hostinger-live-test/"))?.status()).toBe(404);
});
