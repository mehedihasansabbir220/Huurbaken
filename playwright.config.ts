import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const ERROR_PORT = 3101; // same build, started with FORCE_NOTIFIER_ERROR=1
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const isRemote = Boolean(process.env.BASE_URL);
const ERROR_SPEC = /.*\.error\.spec\.ts/;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: BASE_URL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: ERROR_SPEC },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: ERROR_SPEC },
    ...(isRemote
      ? []
      : [
          {
            name: 'notifier-error',
            use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${ERROR_PORT}` },
            testMatch: ERROR_SPEC,
          },
        ]),
  ],
  webServer: isRemote
    ? undefined
    : [
        {
          command: `npm run build && npx next start -p ${PORT}`,
          url: `http://localhost:${PORT}/nl`,
          // Every test submits from 127.0.0.1, so raise the per-IP limit for the test server only.
          // Test servers must never send real email, even when .env holds a live Resend key.
          env: { LEAD_RATE_LIMIT: '1000', LEAD_NOTIFIER: 'console' },
          reuseExistingServer: !process.env.CI,
          timeout: 240_000,
        },
        {
          // Waits for the first server (so the build is finished), then serves it with a failing notifier.
          command: `until curl -sf -o /dev/null http://localhost:${PORT}/nl; do sleep 1; done; npx next start -p ${ERROR_PORT}`,
          url: `http://localhost:${ERROR_PORT}/nl`,
          env: { FORCE_NOTIFIER_ERROR: '1', LEAD_RATE_LIMIT: '1000', LEAD_NOTIFIER: 'console' },
          reuseExistingServer: !process.env.CI,
          timeout: 300_000,
        },
      ],
});
