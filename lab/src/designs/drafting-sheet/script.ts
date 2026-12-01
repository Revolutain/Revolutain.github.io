// Drafting Sheet: which step FIG. 2 has reached.
//
// A step is reached once the top of its section has come three quarters of the way up the
// screen, and stays reached while the reader is further down the page. The figure gets
// data-step (0 to 4) and every part whose step has been reached gets data-on. style.css does the
// rest: on a phone the parts draw in as each step arrives; beside the text on a wide screen the
// drawing follows the scroll position where CSS scroll-driven animation exists, and falls back
// to these same steps where it does not. Colour (the stage being read) follows data-step even
// when motion is off.

const figure = document.querySelector<HTMLElement>('[data-fig]');
const sections = [...document.querySelectorAll<HTMLElement>('[data-fig-step]')];

if (figure && sections.length && 'IntersectionObserver' in window) {
  const parts = [...figure.querySelectorAll<Element>('[data-k]')];
  const reached = new Set<Element>();
  let live = false;

  const apply = (): void => {
    const step = reached.size;
    figure.dataset.step = String(step);
    for (const part of parts) part.toggleAttribute('data-on', Number(part.getAttribute('data-k')) <= step);
    if (!live) {
      // The first reading sets the drawing without movement; later changes may draw.
      live = true;
      requestAnimationFrame(() => requestAnimationFrame(() => figure.setAttribute('data-live', '')));
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Inside the band, or already scrolled past above it.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) reached.add(entry.target);
        else reached.delete(entry.target);
      }
      apply();
    },
    { rootMargin: '0px 0px -25% 0px' },
  );
  for (const section of sections) observer.observe(section);
}
