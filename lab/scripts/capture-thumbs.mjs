// Takes the screenshots shown on the index page: every ready design at desktop and phone size.
//
// Run from website/:  npm run thumbs   (builds, captures, then builds again so the index uses them)
// Output: lab/src/assets/thumbs/<slug>-desktop.jpg and <slug>-phone.jpg. These are committed, so
// the deploy does not need a browser. Re-run after a design changes how its first screen looks.
import { chromium } from '@playwright/test';
import { preview } from 'astro';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const lab = fileURLToPath(new URL('..', import.meta.url));
const out = fileURLToPath(new URL('../src/assets/thumbs/', import.meta.url));
const PORT = 4323;

// The registry is TypeScript; read the slugs of ready designs without a compile step.
const registry = readFileSync(new URL('../src/designs/registry.ts', import.meta.url), 'utf8');
const ready = [...registry.matchAll(/slug: '([^']+)'[\s\S]*?ready: (true|false)/g)].filter((m) => m[2] === 'true').map((m) => m[1]);
const only = process.argv.slice(2);
const slugs = only.length ? ready.filter((slug) => only.includes(slug)) : ready;

const sizes = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { name: 'phone', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
];

mkdirSync(out, { recursive: true });
const server = await preview({ root: lab, server: { port: PORT }, logLevel: 'warn' });
const browser = await chromium.launch();
try {
  for (const slug of slugs) {
    for (const size of sizes) {
      const { name, ...options } = size;
      const context = await browser.newContext(options);
      const page = await context.newPage();
      await page.goto(`http://localhost:${PORT}/${slug}/?intro=0`);
      await page.evaluate(() => document.fonts.ready);
      // Let ambient effects reach a settled look.
      await page.waitForTimeout(3000);
      await page.screenshot({ path: `${out}${slug}-${name}.jpg`, type: 'jpeg', quality: 86 });
      await context.close();
      console.log(`captured ${slug}-${name}.jpg`);
    }
  }
} finally {
  await browser.close();
  await server.stop();
}
