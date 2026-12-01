// Marks the link of the section being read with aria-current="location", and the section itself
// with data-current.
//
// Works on every nav carrying data-spy (the header menu, the menu dialog, the delta labels).
// A section is current while it crosses a thin band a third of the way down the screen.

export function initScrollspy(): void {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy] a[href^="#"]')];
  const byId = new Map<string, HTMLAnchorElement[]>();
  for (const link of links) {
    const id = decodeURIComponent(link.hash.slice(1));
    if (!id) continue;
    byId.set(id, [...(byId.get(id) ?? []), link]);
  }
  const targets = [...byId.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const inBand = new Set<string>();
  const setCurrent = (id: string | null) => {
    // The section itself is marked too, so a design can style the part being read.
    for (const target of targets) target.toggleAttribute('data-current', target.id === id);
    for (const [key, group] of byId) {
      for (const link of group) {
        if (key === id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) inBand.add(entry.target.id);
        else inBand.delete(entry.target.id);
      }
      // When two sections touch the band, the later one in the page is the one being entered.
      const current = targets.filter((el) => inBand.has(el.id)).pop();
      setCurrent(current ? current.id : null);
    },
    { rootMargin: '-34% 0px -64% 0px' },
  );
  for (const target of targets) observer.observe(target);
}
