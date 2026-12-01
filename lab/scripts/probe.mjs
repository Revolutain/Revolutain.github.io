// Development probe: prints facts about a built page that are awkward to read from a screenshot.
// Usage (with `npm run preview -- --port 4322` running, or after `npm test` left a server up):
//   node lab/scripts/probe.mjs <path> [width] [height] [--reduce] [--shot file.png] [--full] [--y N] [--frames 600,1500,...] [--text 200]
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const positional = args.filter((a, i) => !a.startsWith('--') && !['--shot', '--y', '--base', '--frames', '--text'].includes(args[i - 1]));
const [path = '/', width = '1440', height = '900'] = positional;
const base = value('--base') ?? 'http://localhost:4322';

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: +width, height: +height },
  reducedMotion: flag('--reduce') ? 'reduce' : 'no-preference',
  hasTouch: +width < 1024,
});
const page = await context.newPage();
page.on('console', (m) => m.type() === 'error' && console.log('console error:', m.text()));
page.on('pageerror', (e) => console.log('page error:', e.message));
await page.goto(base + path);
if (value('--frames')) {
  // Screenshots at fixed times after load, for looking at the intro frame by frame.
  const started = Date.now();
  for (const at of value('--frames').split(',').map(Number)) {
    await page.waitForTimeout(Math.max(0, at - (Date.now() - started)));
    await page.screenshot({ path: value('--shot').replace('.png', '-' + at + '.png') });
  }
  await browser.close();
  process.exit(0);
}
await page.evaluate(() => document.fonts.ready);
if (value('--text')) await page.addStyleTag({ content: 'html { font-size: ' + value('--text') + '% !important; }' });
if (value('--y')) {
  await page.evaluate((y) => scrollTo(0, y), +value('--y'));
  await page.waitForTimeout(300);
}

const facts = await page.evaluate(() => {
  const describe = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
  const small = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement;
    if (!parent || !walker.currentNode.textContent.trim()) continue;
    if (parent.closest('script, style, [hidden], dialog:not([open])')) continue;
    const size = parseFloat(getComputedStyle(parent).fontSize);
    if (size < 13) small.set(describe(parent), size);
  }
  const labels = [...document.querySelectorAll('.delta-labels a')].map((a) => {
    const r = a.getBoundingClientRect();
    return `${a.textContent.trim().replace(/\s+/g, ' ')}: x ${r.x.toFixed(0)}-${r.right.toFixed(0)}, y ${r.y.toFixed(0)}-${r.bottom.toFixed(0)}`;
  });
  const root = document.documentElement;
  const wide = [...document.querySelectorAll('body *')]
    .filter((el) => el.getBoundingClientRect().right > root.clientWidth + 0.5 && !el.closest('dialog:not([open])'))
    .sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right)
    .slice(0, 12)
    .map((el) => `${describe(el)} in #${el.closest('[id]')?.id} right ${el.getBoundingClientRect().right.toFixed(0)}: ${(el.textContent || '').trim().slice(0, 30)}`);
  return {
    html: root.className,
    scroll: `${root.scrollWidth} / ${root.clientWidth} wide, ${root.scrollHeight} tall`,
    animations: document.getAnimations().map((a) => `${a.animationName ?? a.constructor.name} ${a.playState} on ${describe(a.effect.target)}`),
    smallText: Object.fromEntries(small),
    labels,
    pastRightEdge: wide,
  };
});
console.log(JSON.stringify(facts, null, 2));
if (value('--shot')) await page.screenshot({ path: value('--shot'), fullPage: flag('--full') });
await browser.close();
