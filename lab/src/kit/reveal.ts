// Fallback for [data-reveal] where scroll-driven animations are not supported.
//
// Browsers with animation-timeline: view() run the reveal in CSS alone (kit.css) and this does
// nothing. Elsewhere it adds html.reveal-js, which hides the blocks, then marks each one
// data-revealed as it enters the screen. No script means no hiding, so content is never lost.

export function initReveal(): void {
  if (CSS.supports('animation-timeline: view()')) return;
  const blocks = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!blocks.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.revealed = '';
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  document.documentElement.classList.add('reveal-js');
  for (const block of blocks) observer.observe(block);
}
