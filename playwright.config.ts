import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  workers: 2,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:3107",
    launchOptions: {
      executablePath:
        process.env.CHROMIUM_PATH ||
        (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    },
  },
  webServer: [
    {
      command: "node tests/e2e/server.mjs",
      url: "http://127.0.0.1:3107",
      reuseExistingServer: false,
      timeout: 30000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
    },
    {
      command:
        "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3108",
      url: "http://127.0.0.1:3108",
      env: {
        VERCEL_ENV: "production",
        LAUNCH_APPROVED: "",
        DATABASE_URL: "",
        AUTH_SECRET: "",
      },
      reuseExistingServer: false,
      timeout: 30000,
      gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
    },
  ],
});
