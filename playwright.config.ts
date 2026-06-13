import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// Load .env / .env.local so the auth-gate credentials (and the dev server's
// Supabase keys) reach the test runner — mirrors scripts/load-env.ts.
for (const name of [".env", ".env.local"]) {
  const p = path.resolve(process.cwd(), name);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (name === ".env.local" || !(key in process.env)) process.env[key] = val;
  }
}

// When APP_PASSWORD is set, the middleware gates every route behind Basic Auth;
// hand Playwright the credentials so navigations pass through.
const httpCredentials = process.env.APP_PASSWORD
  ? { username: process.env.APP_USER || "admin", password: process.env.APP_PASSWORD }
  : undefined;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3023",
    trace: "on-first-retry",
    httpCredentials,
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://127.0.0.1:3023",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
