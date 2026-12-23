// node tests/screens.mjs <baseUrl> <outDir> : screenshots at every target width plus layout checks.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const [base = "http://localhost:3000", out = "test-results/screens"] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const sizes = [[320, 700], [360, 780], [390, 844], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440], [667, 375], [932, 430]];
const paths = ["/", "/ms/", "/our-vehicles/", "/ms/pindah-rumah-seri-kembangan/", "/contact-us/", "/ms/dasar-privasi/", "/about-us/", "/nope/"];
const browser = await chromium.launch({ channel: "chrome" });
let problems = 0;
for (const [w, h] of sizes) {
  const context = await browser.newContext({ viewport: { width: w, height: h } });
  for (const path of paths) {
    const page = await context.newPage();
    await page.goto(base + path, { waitUntil: "networkidle" });
    const found = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const overflow = document.documentElement.scrollWidth - vw;
      const clipped = [...document.querySelectorAll("h1,h2,h3,p,a,button,li,label")].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 1 && r.left >= -1 && (r.right > vw + 1 || e.scrollWidth > e.clientWidth + 2) && getComputedStyle(e).display !== "inline" && !e.closest(".sr-only") && !e.querySelector(":scope > span[aria-hidden]"); // step connector lines overhang on purpose
      }).map((e) => `${e.tagName}:${e.textContent.slice(0, 30)}`);
      const small = [...document.querySelectorAll("a,button,input:not([type=hidden]),select,summary")].filter((e) => {
        const r = e.getBoundingClientRect();
        if (r.width <= 1 || r.left < 0 || e.closest(".sr-only,[aria-hidden=true]") || e.classList.contains("sr-only")) return false;
        if (getComputedStyle(e).display === "inline" && e.closest("p")) return false; // inline text links are exempt
        return r.height < 43.5 || r.width < 35.5;
      }).map((e) => `${e.tagName}:${(e.textContent || e.name || "").slice(0, 25)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`);
      return { overflow, clipped: clipped.slice(0, 5), small: small.slice(0, 6) };
    });
    if (found.overflow > 0 || found.clipped.length || found.small.length) {
      problems++;
      console.log(`${w}x${h} ${path}`, JSON.stringify(found));
    }
    const name = `${w}x${h}${path.replace(/\//g, "_")}`;
    await page.screenshot({ path: `${out}/${name}fold.png` });
    for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += h) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(250);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `${out}/${name}full.png`, fullPage: true });
    await context.clearCookies();
    await page.close();
  }
  await context.close();
}
await browser.close();
console.log(`checked ${sizes.length * paths.length} page views, ${problems} with findings`);
