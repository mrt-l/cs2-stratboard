import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_URL || "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/browser",
  use: {
    actionTimeout: 5000,
    baseURL,
    channel: process.env.BROWSER_CHANNEL,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: process.env.TEST_URL ? undefined : {
    command: "pnpm dev --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    timeout: 120000,
  },
});
