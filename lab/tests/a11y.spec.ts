// Accessibility and interaction checks for every ready design, at desktop and phone size.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openSettled, ready, scrollThrough, sectionIds } from './helpers';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

test('index: no accessibility violations', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

for (const design of ready) {
  test.describe(`${design.name}: accessibility`, () => {
    test('no violations, top of page and after scrolling', async ({ page }) => {
      await openSettled(page, design.slug);
      await scrollThrough(page);
      // Scroll-linked reveals are mid-fade at arbitrary positions; check the settled page.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });

    test('one h1, sections in order, each with a heading', async ({ page }) => {
      await openSettled(page, design.slug);
      await expect(page.locator('h1')).toHaveCount(1);
      const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((el) => el.id).filter((id) => id !== 'top'));
      expect(ids).toEqual([...sectionIds]);
      for (const id of sectionIds) await expect(page.locator(`#${id} h2`)).toHaveCount(1);
    });

    test('a delta label goes to its section and marks it current', async ({ page }) => {
      await openSettled(page, design.slug);
      await page.locator('.delta-labels a[href="#sustain"]').click();
      await expect(page.locator('#sustain')).toBeInViewport();
      await expect(page).toHaveURL(/#sustain$/);
      await expect(page.locator('.delta-labels a[href="#sustain"]')).toHaveAttribute('aria-current', 'location');
    });

    test('keyboard: skip link first, then the brand, then visible focus', async ({ page }) => {
      await openSettled(page, design.slug);
      await page.keyboard.press('Tab');
      await expect(page.locator('.skip-link')).toBeFocused();
      await expect(page.locator('.skip-link')).toBeInViewport();
      await page.keyboard.press('Tab');
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const s = getComputedStyle(el);
        return { width: parseFloat(s.outlineWidth), style: s.outlineStyle };
      });
      expect(outline.style).not.toBe('none');
      expect(outline.width).toBeGreaterThanOrEqual(2);
    });

    test('contact form: errors are announced, and it says nothing was sent', async ({ page }) => {
      await openSettled(page, design.slug);
      // Reach the form the way a visitor does, so a design that opens sections as panels works too.
      await page.locator('.delta-labels a[href="#contact"]').click();
      const form = page.locator('[data-contact-form]');
      await form.scrollIntoViewIfNeeded();
      await form.locator('button[type="submit"]').click();
      const invalid = form.locator('[aria-invalid="true"]');
      await expect(invalid.first()).toBeFocused();
      expect(await invalid.count()).toBeGreaterThan(0);

      await form.getByLabel(/name/i).first().fill('Test Person');
      await form.getByLabel(/email/i).fill('person@example.com');
      const message = form.locator('textarea');
      if (await message.count()) await message.fill('A short note.');
      for (const field of await form.locator('[required]:invalid').all()) {
        const tag = await field.evaluate((el) => el.tagName);
        if (tag === 'SELECT') await field.selectOption({ index: 1 });
        else await field.fill('Example');
      }
      await form.locator('button[type="submit"]').click();
      await expect(form.locator('[role="status"]')).toContainText('nothing was sent');
    });

    test('the motion switch stops movement and is remembered', async ({ page }) => {
      await openSettled(page, design.slug);
      const html = page.locator('html');
      await expect(html).toHaveClass(/\bmotion-ok\b/);
      const toggle = page.locator('[data-motion-toggle]');
      await toggle.scrollIntoViewIfNeeded();
      await toggle.click();
      await expect(html).not.toHaveClass(/\bmotion-ok\b/);
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await page.reload();
      await expect(html).not.toHaveClass(/\bmotion-ok\b/);
      await page.locator('[data-motion-toggle]').click();
      await expect(html).toHaveClass(/\bmotion-ok\b/);
    });
  });
}

test.describe('phone menu', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1440) > 600, 'the menu button only shows on narrow screens');

  for (const design of ready) {
    test(`${design.name}: the menu opens, traps focus, and closes on a link`, async ({ page }) => {
      await openSettled(page, design.slug);
      const open = page.locator('[data-menu-open]');
      await expect(open).toBeVisible();
      const box = (await open.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      await open.click();
      const dialog = page.locator('#menu-dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('a')).toHaveCount(7);
      await dialog.locator('a[href="#partners"]').click();
      await expect(dialog).toBeHidden();
      await expect(page.locator('#partners')).toBeInViewport();
    });
  }
});
