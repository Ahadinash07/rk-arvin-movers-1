import { mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";

// Every run gets an empty data folder and random throwaway credentials.
process.env.E2E_DATA_DIR ??= mkdtempSync(path.join(os.tmpdir(), "rk-e2e-"));
process.env.E2E_PASSWORD ??= randomBytes(18).toString("base64url");
const env = { DATA_DIR: process.env.E2E_DATA_DIR, SITE_URL: "http://localhost:3200", ALLOW_INSECURE_COOKIES: "1", LEAD_RATE_LIMIT: "1000", LEAD_FORM_ENABLED: "1", ADMIN_EMAIL: "admin@example.test", ADMIN_PASSWORD: process.env.E2E_PASSWORD };

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 90_000,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:3200", channel: "chrome", trace: "retain-on-failure" },
  webServer: {
    command: "npx next start -p 3200",
    url: "http://localhost:3200/robots.txt",
    env,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
