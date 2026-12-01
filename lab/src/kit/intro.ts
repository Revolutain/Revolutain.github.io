// Intro engine.
//
// The intro itself is CSS (kit.css): the head script sets html.intro, and every intro animation
// fills backwards from the finished layout. This module adds the three things CSS cannot do:
//   1. the handoff - it measures the wordmark's place under the mark and its place in the header,
//      and moves the two words between them with the Web Animations API;
//   2. the exits - any pointer, key, wheel, or touch input ends the intro at once, as do the Skip
//      button, a hidden tab, a page restored from the back-forward cache, and a safety timeout;
//   3. tidying up - it removes the classes and restores scroll restoration.
// If this module never loads, the CSS still plays through and lands on the finished page.

const root = document.documentElement;
const SAFETY_MS = 4500;

function time(name: string, fallback: number): number {
  const raw = getComputedStyle(root).getPropertyValue(name).trim();
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return fallback;
  return raw.endsWith('ms') ? value : raw.endsWith('s') ? value * 1000 : value;
}

/** Milliseconds since the CSS intro started, read from one of its running animations. */
function elapsed(): number {
  const drawn = document.querySelector('.delta-mark[data-intro-draw] .branch-stem');
  const running = drawn?.getAnimations?.()[0];
  const now = running?.currentTime;
  return typeof now === 'number' ? now : 0;
}

export function initIntro(): void {
  if (!root.classList.contains('intro')) {
    root.dataset.introState = 'none';
    return;
  }

  const handoffs: Animation[] = [];
  const controller = new AbortController();
  let ended = false;

  const end = () => {
    if (ended) return;
    ended = true;
    controller.abort();
    clearTimeout(timer);
    for (const animation of handoffs) animation.cancel();
    root.classList.remove('intro', 'intro-run');
    root.dataset.introState = 'done';
    try {
      history.scrollRestoration = 'auto';
    } catch {
      /* not available in every embedding */
    }
    document.dispatchEvent(new CustomEvent('intro:done'));
  };

  const total = time('--intro-total', 3050);
  const timer = setTimeout(end, Math.min(total - elapsed(), SAFETY_MS));

  const listen = { signal: controller.signal, passive: true, capture: true } as const;
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(type, end, listen);
  addEventListener('pageshow', (event) => event.persisted && end(), { signal: controller.signal });
  document.addEventListener('visibilitychange', () => document.hidden && end(), { signal: controller.signal });
  document.querySelector('[data-intro-skip]')?.addEventListener('click', end, { signal: controller.signal });

  // The intro is composed for the top of the page.
  if (scrollY > 0) scrollTo(0, 0);

  handoff(handoffs);
  root.classList.add('intro-run');
  root.dataset.introState = 'running';
}

/** Move each word of the header wordmark from its slot under the mark to its place in the header. */
function handoff(store: Animation[]): void {
  const wordIn = time('--intro-word', 1150);
  const move = time('--intro-move', 2050);
  const moveDur = time('--intro-move-dur', 800);
  const end = move + moveDur;
  const already = elapsed();

  for (const key of ['a', 's']) {
    const word = document.querySelector<SVGElement>(`[data-intro-brand] [data-intro-word="${key}"]`);
    const slot = document.querySelector<HTMLElement>(`[data-intro-slot="${key}"]`);
    if (!word || !slot || typeof word.animate !== 'function') continue;
    const to = word.getBoundingClientRect();
    const from = slot.getBoundingClientRect();
    if (!to.width || !from.width) continue;

    const scale = from.width / to.width;
    const placed = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${scale})`;
    const below = `translate(${from.left - to.left}px, ${from.top - to.top + from.height * 0.35}px) scale(${scale})`;
    const riseEnd = Math.min(wordIn + 550, move);

    const animation = word.animate(
      [
        { offset: 0, transform: below, opacity: 0 },
        { offset: wordIn / end, transform: below, opacity: 0, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
        { offset: riseEnd / end, transform: placed, opacity: 1 },
        { offset: move / end, transform: placed, opacity: 1, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' },
        { offset: 1, transform: 'none', opacity: 1 },
      ],
      { duration: end, fill: 'both' },
    );
    // Join the CSS timeline where it already is, so a late-loading module does not restart it.
    animation.currentTime = Math.min(already, end);
    store.push(animation);
  }
}
