import { defineConfig, devices } from "@playwright/test";

process.env.NO_PROXY = "localhost,127.0.0.1";
// Windows uses the installed Microsoft Edge, so no browser download is needed.
const channel = process.env.PW_CHANNEL ?? (process.platform === "win32" ? "msedge" : undefined);
const launchOptions = process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ["--no-sandbox"] } : {};

export default defineConfig({
  testDir: "e2e",
  // One test API serves every worker, and the first tests also pay for start-up.
  workers: 4,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: { baseURL: "http://localhost:3111", channel, launchOptions },
  projects: [
    { name: "desktop", grepInvert: /@phone/, use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: [
    { command: "pnpm --filter api start", url: "http://127.0.0.1:4000/health", reuseExistingServer: false, env: { ...process.env, NODE_ENV: "development", DEV_LOGIN: "1" } },
    { command: "pnpm --filter web exec next start -H 127.0.0.1 -p 3111", url: "http://localhost:3111/home", reuseExistingServer: false },
  ],
});
