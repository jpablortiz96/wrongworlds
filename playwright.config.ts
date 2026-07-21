import { defineConfig, devices } from "@playwright/test";

const e2ePort = process.env.WRONGWORLDS_E2E_PORT?.trim() || "3000";
if (!/^\d{1,5}$/u.test(e2ePort) || Number(e2ePort) > 65_535 || Number(e2ePort) < 1) {
  throw new Error("WRONGWORLDS_E2E_PORT must be an integer from 1 through 65535.");
}
const e2eUrl = `http://127.0.0.1:${e2ePort}`;
const offlineReplayVerification = process.env.WRONGWORLDS_E2E_OFFLINE === "1";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: "test-results/playwright-results.json" }]],
  use: {
    baseURL: e2eUrl,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${e2ePort}`,
    env: {
      ...(offlineReplayVerification
        ? { WRONGWORLDS_DISABLE_LIVE: "1" }
        : { WRONGWORLDS_E2E_MODE: "deterministic" }),
    },
    url: e2eUrl,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
