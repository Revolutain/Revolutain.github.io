// Annotated Thesis: the pen.
//
// Three small jobs, all optional: without this file every rule, stroke, and note is simply there.
//   1. Fit. Redraw each stroke at one unit per pixel, so that stroke-dashoffset can draw it.
//   2. Seen. Mark each line of the ledger as it scrolls into view; CSS draws its rule and its
//      strokes and writes its note, once. This is the whole touch path, and it covers a keyboard
//      reader for lines that hold nothing to focus.
//   3. Again. Go over a line's strokes when a pointer enters it or focus moves into it.
import { motionOk } from '../../kit/motion';
import { strokes, type StrokeName } from './strokes';

const root = document.documentElement;

/* ---------- 1. Fit ---------- */

/** Path data with every x multiplied by sx and every y by sy. Relies on the rule in strokes.ts. */
function rescale(d: string, sx: number, sy: number): string {
  let n = 0;
  return d.replace(/-?\d*\.?\d+/g, (value) => String(Math.round(Number(value) * (n++ % 2 ? sy : sx) * 10) / 10));
}

function fit(svg: SVGSVGElement, width: number, height: number): void {
  const name = svg.dataset.stroke;
  const path = svg.querySelector('path');
  if (!name || !(name in strokes) || !path || width < 1 || height < 1) return;
  const shape = strokes[name as StrokeName];
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  path.setAttribute('d', rescale(shape.d, width / shape.w, height / shape.h));
  svg.dataset.fit = '';
}

if ('ResizeObserver' in window) {
  const sizes = new ResizeObserver((entries) => {
    for (const entry of entries) fit(entry.target as SVGSVGElement, entry.contentRect.width, entry.contentRect.height);
  });
  for (const svg of document.querySelectorAll<SVGSVGElement>('svg.stroke[data-stroke]')) sizes.observe(svg);
}

/* ---------- 2. Seen ---------- */

const lines = [...document.querySelectorAll<HTMLElement>('[data-line]')];
const seen = (line: HTMLElement): boolean => 'seen' in line.dataset;

/** Mark every line up to and including this one. Ink does not come off the page. */
function see(last: number, observer?: IntersectionObserver): void {
  for (let i = 0; i <= last; i++) {
    if (seen(lines[i])) continue;
    lines[i].dataset.seen = '';
    observer?.unobserve(lines[i]);
  }
}

function watch(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      let last = -1;
      for (const entry of entries) {
        if (entry.isIntersecting) last = Math.max(last, lines.indexOf(entry.target as HTMLElement));
      }
      if (last >= 0) see(last, observer);
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const line of lines) if (!seen(line)) observer.observe(line);
}

if (lines.length && 'IntersectionObserver' in window) {
  if (root.classList.contains('intro')) {
    // The intro covers the page: let everything wait, and start once the wordmark has landed.
    root.classList.add('annot-js');
    document.addEventListener('intro:done', watch, { once: true });
  } else {
    // No intro: what is already on screen stays as it is, finished, so nothing blinks.
    const edge = window.innerHeight;
    let last = -1;
    lines.forEach((line, i) => {
      if (line.getBoundingClientRect().top < edge) last = i;
    });
    see(last);
    root.classList.add('annot-js');
    watch();
  }
}

/* ---------- 3. Again ---------- */

function again(line: HTMLElement): void {
  if (!motionOk() || !seen(line)) return;
  // Not while the pen is still moving.
  if (line.getAnimations({ subtree: true }).some((animation) => animation.playState === 'running')) return;
  line.querySelectorAll<SVGPathElement>('.stroke[data-fit] path').forEach((path, i) => {
    path.animate({ strokeDashoffset: [1.01, 0] }, { duration: 650, delay: i * 110, easing: 'cubic-bezier(0.3, 0.55, 0.25, 1)', fill: 'backwards' });
  });
  for (const note of line.querySelectorAll<HTMLElement>('.note')) {
    note.animate({ opacity: [0.3, 1], translate: ['0 0.25rem', '0 0'] }, { duration: 500, delay: 150, easing: 'ease-out', fill: 'backwards' });
  }
}

for (const line of document.querySelectorAll<HTMLElement>('[data-annot]')) {
  line.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') again(line);
  });
  line.addEventListener('focusin', (event) => {
    // Only when focus arrives from outside the line, not when it moves within it.
    if (!(event.relatedTarget instanceof Node) || !line.contains(event.relatedTarget)) again(line);
  });
}
