// Tests run against the built site (lab/dist) served by `astro preview` on port 4322, so they see
// exactly what is deployed and do not collide with `npm run dev` on 4321.
// Run from website/: `npm test` (builds first), or `npx playwright test --config lab/playwright.config.ts`.
import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const PORT = 4322;
const website = fileURLToPath(new URL('..', import.meta.url));
// LAB_BASE_URL=http://localhost:4321 points the tests at a running `npm run dev` instead, for
// checking one design while it is being written. The built site remains the test of record.
const external = process.env.LAB_BASE_URL;

export default defineConfig({
  testDir: './tests',
  // A dev-server run keeps its traces apart, so several can run at once without clearing each other.
  outputDir: external ? `./test-results/dev-${(process.env.LAB_SLUGS ?? 'all').replace(/[^a-z0-9-]+/gi, '_')}` : './test-results',
  // Against the dev server only the per-design tests run; the index, the 404 page, and the
  // weight budget are checked on the built site.
  grepInvert: external ? /index|unknown address|no request leaves|weight budget/ : undefined,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  timeout: 30_000,
  use: {
    baseURL: external ?? `http://localhost:${PORT}`,
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'phone',
      // 390 x 844 CSS px with touch and no hover, like a current mid-size phone.
      use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
      testIgnore: [/matrix\.spec\.ts/, /budget\.spec\.ts/],
    },
  ],
  webServer: external
    ? undefined
    : {
        command: `npx astro preview --root lab --port ${PORT}`,
        cwd: website,
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
