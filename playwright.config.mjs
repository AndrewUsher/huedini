import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4173";
export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.browser.mjs",
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "pnpm preview --host 127.0.0.1 --port 4173 --strictPort", url: baseURL },
});
