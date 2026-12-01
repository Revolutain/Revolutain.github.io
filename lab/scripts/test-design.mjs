// Test one design against the running dev server, before its ready flag is set.
//
//   node lab/scripts/test-design.mjs <slug> [extra playwright arguments]
//
// Needs `npm run dev` on port 4321 (set LAB_BASE_URL to use another address). Runs the intro,
// accessibility, and screen-size tests for that design only, two workers at a time so several
// designs can be tested at once. The weight budget is not checked here: it needs the built site
// (`npm test`).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [slug, ...rest] = process.argv.slice(2);
if (!slug) {
  console.error('usage: node lab/scripts/test-design.mjs <slug> [extra playwright arguments]');
  process.exit(2);
}

const website = fileURLToPath(new URL('../..', import.meta.url));
const cli = fileURLToPath(new URL('../../node_modules/@playwright/test/cli.js', import.meta.url));
const result = spawnSync(
  process.execPath,
  [cli, 'test', '--config', 'lab/playwright.config.ts', '--workers', '2', ...rest],
  {
    cwd: website,
    stdio: 'inherit',
    env: { ...process.env, LAB_SLUGS: slug, LAB_BASE_URL: process.env.LAB_BASE_URL ?? 'http://localhost:4321' },
  },
);
process.exit(result.status ?? 1);
