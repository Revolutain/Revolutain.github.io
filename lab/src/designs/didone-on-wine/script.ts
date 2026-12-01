// The image rail. Buttons move it by one plate so the strip is not hover-only.
// Without this script the plates are still a native scroll-snap strip.
import { motionOk } from '../../kit/motion';

const rail = document.querySelector<HTMLElement>('[data-rail]');
const prev = document.querySelector<HTMLButtonElement>('[data-rail-prev]');
const next = document.querySelector<HTMLButtonElement>('[data-rail-next]');

if (rail && prev && next) {
  const distance = (): number => {
    const item = rail.querySelector<HTMLElement>('[data-rail-item]');
    if (!item) return Math.max(rail.clientWidth * 0.8, 1);
    const styles = getComputedStyle(rail);
    const gap = parseFloat(styles.columnGap || styles.gap) || 0;
    return item.getBoundingClientRect().width + gap;
  };

  const update = (): void => {
    const max = rail.scrollWidth - rail.clientWidth;
    const overflows = max > 2;
    prev.disabled = !overflows || rail.scrollLeft <= 2;
    next.disabled = !overflows || rail.scrollLeft >= max - 2;
    rail.tabIndex = overflows ? 0 : -1;
  };

  const move = (direction: number): void => {
    rail.scrollBy({ left: direction * distance(), behavior: motionOk() ? 'smooth' : 'auto' });
  };

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', () => update(), { passive: true });
  const observer = new ResizeObserver(() => update());
  observer.observe(rail);
  for (const item of rail.querySelectorAll('[data-rail-item]')) observer.observe(item);
  window.addEventListener('load', update);
  update();
}
