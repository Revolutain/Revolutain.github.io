import type { Page } from '@playwright/test';
import { designs } from '../src/designs/registry';

/**
 * Designs whose page exists. Every per-design test loops over these.
 * While a design is being built, LAB_SLUGS=<slug>[,<slug>] tests it before its ready flag is set.
 */
const only = (process.env.LAB_SLUGS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
export const ready = only.length ? designs.filter((d) => only.includes(d.slug)) : designs.filter((d) => d.ready);

/** The sizes every page must hold together at, in CSS pixels. */
export const matrix = [
  { name: 'phone-small', width: 320, height: 568 },
  { name: 'phone-android', width: 360, height: 800 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'phone-large', width: 430, height: 932 },
  { name: 'phone-landscape', width: 844, height: 390 },
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'tablet-landscape', width: 1024, height: 768 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'desktop-hd', width: 1920, height: 1080 },
  { name: 'desktop-qhd', width: 2560, height: 1440 },
] as const;

export const sectionIds = ['diagnose', 'build', 'train', 'sustain', 'approach', 'partners', 'contact'] as const;

/** Open a design with the intro switched off and wait for fonts, so layout is final. */
export async function openSettled(page: Page, slug: string): Promise<void> {
  await page.goto(`/${slug}/?intro=0`);
  await page.evaluate(() => document.fonts.ready);
}

/** Horizontal overflow of the document, in px. Zero means nothing sticks out sideways. */
export function overflowX(page: Page): Promise<number> {
  return page.evaluate(() => {
    const root = document.documentElement;
    // clientWidth excludes a classic scrollbar; scrollWidth can be smaller than it when the
    // scrollbar gutter is reserved, so never report less than zero.
    return Math.max(0, Math.max(root.scrollWidth, document.body.scrollWidth) - root.clientWidth);
  });
}

/** Scroll through the page so scroll-driven and lazy content has been shown, then return to the top. */
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = Math.max(200, innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    scrollTo(0, 0);
  });
}
