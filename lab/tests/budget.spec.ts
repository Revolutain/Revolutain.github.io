// Weight budgets, measured on the built files in lab/dist (gzip, as served).
//   HTML under 30 kB, CSS under 20 kB, JS under 30 kB per page.
//   A design may raise its JS budget in `jsBudget` below, with the reason.
import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { ready } from './helpers';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const kB = (bytes: number) => Math.round((bytes / 1024) * 10) / 10;
const gz = (file: string) => gzipSync(readFileSync(file)).length;

const BUDGET = { html: 30, css: 20, js: 30, fonts: 180 };
/** Per-design JS budgets above the default, in kB gzip. Add the reason next to the number. */
const jsBudget: Record<string, number> = {};

function weigh(page: string) {
  const file = `${dist}${page}index.html`;
  const html = readFileSync(file, 'utf8');
  const local = (re: RegExp) => [...html.matchAll(re)].map((m) => m[1]).filter((src) => src.startsWith('/'));
  const css = local(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g);
  const js = local(/<script[^>]+src="([^"]+)"/g);
  // Scripts imported by those scripts count too.
  const seen = new Set(js);
  for (const src of seen) {
    const body = readFileSync(`${dist}${src.slice(1)}`, 'utf8');
    for (const m of body.matchAll(/from\s*["']\.\/([^"']+\.js)["']|import\s*["']\.\/([^"']+\.js)["']/g)) {
      const dir = src.slice(0, src.lastIndexOf('/') + 1);
      seen.add(`${dir}${m[1] ?? m[2]}`);
    }
  }
  const fonts = [...html.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((m) => m[1]);
  const size = (list: Iterable<string>, measure: (f: string) => number) =>
    [...new Set(list)].reduce((sum, src) => sum + (existsSync(`${dist}${src.slice(1)}`) ? measure(`${dist}${src.slice(1)}`) : 0), 0);
  return {
    html: kB(gz(file)),
    css: kB(size(css, gz)),
    js: kB(size(seen, gz)),
    // woff2 is already compressed.
    fonts: kB(size(fonts, (f) => readFileSync(f).length)),
  };
}

const pages = [{ name: 'index', path: '', slug: 'index' }, ...ready.map((d) => ({ name: d.name, path: `${d.slug}/`, slug: d.slug }))];

for (const page of pages) {
  test(`${page.name}: within the weight budget`, () => {
    const weight = weigh(page.path);
    test.info().annotations.push({ type: 'weight (kB gzip)', description: JSON.stringify(weight) });
    console.log(`${page.name}: ${JSON.stringify(weight)}`);
    expect(weight.html, 'HTML kB').toBeLessThan(BUDGET.html);
    expect(weight.css, 'CSS kB').toBeLessThan(BUDGET.css);
    expect(weight.js, 'JS kB').toBeLessThan(jsBudget[page.slug] ?? BUDGET.js);
    expect(weight.fonts, 'font kB').toBeLessThan(BUDGET.fonts);
  });
}

test('no request leaves the site', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['localhost', '127.0.0.1'].includes(url.hostname) && url.protocol !== 'data:') external.push(request.url());
  });
  for (const p of pages) {
    await page.goto(`/${p.path}`);
    await page.waitForLoadState('networkidle');
  }
  expect(external).toEqual([]);
});

test('unknown address shows the 404 page', async ({ page }) => {
  const response = await page.goto('/no-such-design/');
  // `astro preview` answers 404 with the built 404 page, as the Worker does in production.
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('not part of the lab');
});
