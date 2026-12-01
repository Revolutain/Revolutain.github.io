// Boardroom: two small behaviours. Everything else is the kit and CSS.
//
// 1. Entrances. The section rules draw and the timeline's line and stations settle the first time
//    they come onto the screen. Nothing is hidden until the page has actually been scrolled, so a
//    page that is printed, captured whole, or read without scrolling is already finished. CSS does
//    the movement and only under html.motion-ok; this sets data-armed, then data-seen.
// 2. Holding still. When the timeline runs vertically, opening one stage closes the one above it
//    and the stage just tapped would slide away. While the panels change height, the tapped
//    heading is kept where it was on the screen.

const SETTLE_MS = 1700;

function entrances(): void {
  const blocks = [...document.querySelectorAll<HTMLElement>('[data-enter]')];
  if (!blocks.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const block = entry.target as HTMLElement;
        observer.unobserve(block);
        block.dataset.seen = '';
        // Once the entrance has played, the timeline's panels go back to their own transitions.
        setTimeout(() => {
          block.dataset.settled = '';
        }, SETTLE_MS);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
  );

  const arm = () => {
    for (const block of blocks) {
      const box = block.getBoundingClientRect();
      // Whatever is already on screen, or has been passed, stays as it is.
      if (box.top < innerHeight) continue;
      block.dataset.armed = '';
      observer.observe(block);
    }
  };
  addEventListener('scroll', arm, { once: true, passive: true });
}

function holdStill(): void {
  const timeline = document.querySelector<HTMLElement>('[data-timeline]');
  if (!timeline) return;

  let stop: AbortController | undefined;

  // Capture phase: measure before the kit's own click handler changes anything.
  timeline.addEventListener(
    'click',
    (event) => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-disclosure-button]') : null;
      if (!button) return;

      stop?.abort();
      const controller = new AbortController();
      stop = controller;
      // The visitor's own scrolling always wins.
      for (const type of ['wheel', 'touchmove', 'keydown']) {
        addEventListener(type, () => controller.abort(), { signal: controller.signal, passive: true });
      }

      const top = button.getBoundingClientRect().top;
      const until = performance.now() + 900;
      const step = () => {
        if (controller.signal.aborted) return;
        const drift = button.getBoundingClientRect().top - top;
        if (Math.abs(drift) > 0.5) scrollBy(0, drift);
        if (performance.now() < until) requestAnimationFrame(step);
        else controller.abort();
      };
      requestAnimationFrame(step);
    },
    { capture: true },
  );
}

entrances();
holdStill();
