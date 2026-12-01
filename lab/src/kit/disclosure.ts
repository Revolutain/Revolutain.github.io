// Show-and-hide panels (accordions) that animate their height without measuring it.
//
// Markup:
//   <div data-disclosure>
//     <button type="button" data-disclosure-button aria-expanded="false" aria-controls="p1">Read bio</button>
//     <div class="disclosure__panel" id="p1"><div class="disclosure__inner">...</div></div>
//   </div>
// kit.css animates the panel from grid-template-rows 0fr to 1fr. This sets aria-expanded and the
// data-open attribute, and makes a closed panel inert so nothing hidden can take focus.
// Without script every panel is simply open. Add data-disclosure-group="name" to several roots to
// make them exclusive: opening one closes the others.

export function initDisclosures(scope: ParentNode = document): void {
  const roots = [...scope.querySelectorAll<HTMLElement>('[data-disclosure]')];
  const set = (root: HTMLElement, open: boolean) => {
    const button = root.querySelector<HTMLButtonElement>('[data-disclosure-button]');
    const panel = root.querySelector<HTMLElement>('.disclosure__panel');
    if (!button || !panel) return;
    root.toggleAttribute('data-open', open);
    button.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  };

  for (const root of roots) {
    if (root.dataset.disclosureReady !== undefined) continue;
    root.dataset.disclosureReady = '';
    set(root, root.hasAttribute('data-open'));
    root.querySelector('[data-disclosure-button]')?.addEventListener('click', () => {
      const open = !root.hasAttribute('data-open');
      const group = root.dataset.disclosureGroup;
      if (open && group) {
        for (const other of roots) if (other !== root && other.dataset.disclosureGroup === group) set(other, false);
      }
      set(root, open);
    });
  }
}
