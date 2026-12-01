// The intro contract, for every ready design at desktop and phone size:
// it plays, it ends within 4.5 s, the seven ends of the delta are links, the wordmark lands in
// the top-left corner, any input skips it, and it stays out of the way when it should.
import { expect, test } from '@playwright/test';
import { ready, sectionIds } from './helpers';

for (const design of ready) {
  test.describe(`${design.name}: intro`, () => {
    test('plays, then leaves seven links and the wordmark in the corner', async ({ page }) => {
      await page.goto(`/${design.slug}/?intro=1`);
      const html = page.locator('html');
      await expect(html).toHaveClass(/\bintro\b/);

      await expect(html).not.toHaveClass(/\bintro\b/, { timeout: 4500 });
      await expect(html).toHaveAttribute('data-intro-state', 'done');

      const links = page.locator('.delta-labels a');
      await expect(links).toHaveCount(7);
      const hrefs = await links.evaluateAll((els) => els.map((a) => a.getAttribute('href')));
      expect(hrefs).toEqual(sectionIds.map((id) => `#${id}`));
      for (const link of await links.all()) {
        await expect(link).toBeVisible();
        await link.focus();
        await expect(link).toBeFocused();
      }

      const brand = page.locator('[data-intro-brand]');
      await expect(brand).toBeVisible();
      const box = (await brand.boundingBox())!;
      const viewport = page.viewportSize()!;
      expect(box.x).toBeLessThan(viewport.width * 0.2);
      expect(box.y).toBeLessThan(96);
      expect(box.x + box.width).toBeLessThan(viewport.width * 0.75);
      // Both words have finished moving: no transform is left on them.
      const moved = await page
        .locator('[data-intro-brand] [data-intro-word]')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).transform));
      expect(moved).toEqual(['none', 'none']);
    });

    test('the wordmark starts under the mark, large', async ({ page }) => {
      await page.goto(`/${design.slug}/?intro=1`);
      await expect(page.locator('html')).toHaveAttribute('data-intro-state', 'running');
      // Just before the move to the corner (a design may shorten the intro, so read its timing),
      // the first word sits under the delta.
      const move = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--intro-move')) || 2050);
      await page.waitForTimeout(Math.max(0, move - 150));
      const word = (await page.locator('[data-intro-brand] [data-intro-word="a"]').boundingBox())!;
      const mark = (await page.locator('.delta-nav .delta-mark').boundingBox())!;
      const viewport = page.viewportSize()!;
      expect(word.y).toBeGreaterThan(mark.y + mark.height * 0.8);
      expect(word.width).toBeGreaterThan(Math.min(viewport.width * 0.5, mark.width * 0.9));
      expect(Math.abs(word.x + word.width / 2 - (mark.x + mark.width / 2))).toBeLessThan(4);
    });

    test('any input skips it at once', async ({ page }) => {
      await page.goto(`/${design.slug}/?intro=1`);
      const html = page.locator('html');
      await expect(html).toHaveAttribute('data-intro-state', 'running');
      await page.keyboard.press('Tab');
      await expect(html).not.toHaveClass(/\bintro\b/, { timeout: 500 });
      await expect(page.locator('.delta-labels a').first()).toBeVisible();
    });

    test('plays once per visit and never with a #section link', async ({ page }) => {
      await page.goto(`/${design.slug}/`);
      await expect(page.locator('html')).toHaveClass(/\bintro\b/);
      await page.reload();
      await expect(page.locator('html')).not.toHaveClass(/\bintro\b/);
      await expect(page.locator('html')).toHaveAttribute('data-intro-state', 'none');
    });

    test('a #section link opens at that section with no intro', async ({ page }) => {
      await page.goto(`/${design.slug}/#train`);
      await expect(page.locator('html')).not.toHaveClass(/\bintro\b/);
      await expect(page.locator('#train')).toBeInViewport();
    });

    test('reduced motion: no intro, nothing animating, everything present', async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(`/${design.slug}/?intro=1`);
      const html = page.locator('html');
      await expect(html).not.toHaveClass(/\bintro\b/);
      await expect(html).not.toHaveClass(/\bmotion-ok\b/);
      await expect(page.locator('.delta-labels a')).toHaveCount(7);
      await expect(page.locator('[data-intro-brand]')).toBeVisible();
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      expect(running).toBe(0);
      await context.close();
    });

    test('without JavaScript the page is complete', async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(`/${design.slug}/`);
      await expect(page.locator('.delta-labels a')).toHaveCount(7);
      await expect(page.locator('[data-intro-brand]')).toBeVisible();
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('#contact')).toBeAttached();
      await context.close();
    });
  });
}
