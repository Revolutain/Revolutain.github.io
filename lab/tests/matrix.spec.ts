// Every ready design, and the index, at every size in the matrix: nothing overflows sideways,
// the delta labels do not collide, links are large enough to tap, and a full-page screenshot is
// saved to lab/test-results/screens/ for review by eye.
import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { matrix, openSettled, overflowX, ready, scrollThrough } from './helpers';

const screens = fileURLToPath(new URL('../test-results/screens/', import.meta.url));

interface Box {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

// Text enlarged to 200 percent (the browser's text-size setting, stricter than page zoom):
// nothing may scroll sideways or be cut off, on a laptop and on a phone.
for (const size of [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test.describe(`text at 200 percent, ${size.width} wide`, () => {
    test.use({ viewport: size });

    test('index still fits', async ({ page }) => {
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
      expect(await overflowX(page), 'sideways overflow').toBe(0);
      await scrollThrough(page);
      expect(await overflowX(page), 'sideways overflow after scrolling').toBe(0);
      await page.screenshot({ path: `${screens}index-text200-${size.width}.png`, fullPage: true });
    });

    for (const design of ready) {
      test(`${design.name} still fits`, async ({ page }) => {
        await openSettled(page, design.slug);
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
        expect(await overflowX(page), 'sideways overflow').toBe(0);
        const links = page.locator('.delta-labels a');
        await expect(links).toHaveCount(7);
        for (const link of await links.all()) await expect(link).toBeVisible();
        await scrollThrough(page);
        expect(await overflowX(page), 'sideways overflow after scrolling').toBe(0);
        await page.screenshot({ path: `${screens}${design.slug}-text200-${size.width}.png`, fullPage: true });
      });
    }
  });
}

for (const size of matrix) {
  test.describe(`${size.width} x ${size.height}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.width < 1024, isMobile: false });

    test('index holds together', async ({ page }) => {
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      expect(await overflowX(page)).toBe(0);
      await scrollThrough(page);
      await page.screenshot({ path: `${screens}index-${size.name}.png`, fullPage: true });
    });

    for (const design of ready) {
      test(`${design.name} holds together`, async ({ page }) => {
        await openSettled(page, design.slug);
        expect(await overflowX(page), 'sideways overflow').toBe(0);

        // The delta labels: inside the screen, none overlapping, each at least 44 px tall to tap.
        const labels: Box[] = await page.locator('.delta-labels a').evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return { label: el.textContent!.trim(), x: r.x, y: r.y, w: r.width, h: r.height };
          }),
        );
        expect(labels).toHaveLength(7);
        for (const box of labels) {
          expect(box.x, `${box.label} left edge`).toBeGreaterThanOrEqual(0);
          expect(box.x + box.w, `${box.label} right edge`).toBeLessThanOrEqual(size.width);
          expect(box.h, `${box.label} tap height`).toBeGreaterThanOrEqual(44);
          expect(box.w, `${box.label} tap width`).toBeGreaterThanOrEqual(44);
        }
        for (let i = 0; i < labels.length; i++) {
          for (let j = i + 1; j < labels.length; j++) {
            expect(overlaps(labels[i], labels[j]), `${labels[i].label} overlaps ${labels[j].label}`).toBe(false);
          }
        }

        // The opening screen shows the whole delta and the start of the headline without scrolling,
        // except on a phone held sideways, where the delta alone fills the screen.
        const mark = (await page.locator('.delta-nav .delta-mark').boundingBox())!;
        expect(mark.y).toBeGreaterThanOrEqual(0);
        if (size.height >= 560) expect(mark.y + mark.height).toBeLessThanOrEqual(size.height);

        // The brand sits in the top-left corner and does not run into the menu.
        const brand = (await page.locator('[data-intro-brand]').boundingBox())!;
        expect(brand.x).toBeLessThan(size.width * 0.2);
        const menu = page.locator('.site-header :is(.site-menu, .menu-button)').locator('visible=true').first();
        const menuBox = (await menu.boundingBox())!;
        expect(brand.x + brand.width).toBeLessThanOrEqual(menuBox.x);

        // No text is smaller than 12 px, and body copy is at least 16 px.
        const sizes = await page.evaluate(() => {
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let smallest = Infinity;
          while (walker.nextNode()) {
            const parent = walker.currentNode.parentElement;
            if (!parent || !walker.currentNode.textContent?.trim()) continue;
            if (parent.closest('script, style, [hidden], dialog:not([open])')) continue;
            smallest = Math.min(smallest, parseFloat(getComputedStyle(parent).fontSize));
          }
          const lead = document.querySelector('.reach__body p, main p');
          return { smallest, body: lead ? parseFloat(getComputedStyle(lead).fontSize) : 16 };
        });
        expect(sizes.smallest).toBeGreaterThanOrEqual(12);
        expect(sizes.body).toBeGreaterThanOrEqual(16);

        await scrollThrough(page);
        expect(await overflowX(page), 'sideways overflow after scrolling').toBe(0);
        await page.screenshot({ path: `${screens}${design.slug}-${size.name}.png`, fullPage: true });
      });
    }
  });
}
