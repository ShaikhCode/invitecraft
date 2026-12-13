import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  timeout: 45000,
  workers: 2,
  use: {
    baseURL: "http://localhost:3107",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    },
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -p 3107",
    url: "http://localhost:3107",
    reuseExistingServer: !process.env.CI,
  },
});
