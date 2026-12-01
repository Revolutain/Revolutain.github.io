// Model 2, the "where to start" tree.
//
// Two radio groups decide a path. This marks every part of the drawing that lies on that path with
// data-on (the stylesheet draws those parts in ochre, in order), shows the second question that
// belongs to the first answer, and puts the suggestion, with its links, into the live region.
// The strings all come from the page: each outcome is a <template> written by DecisionTree.astro.

export function initTree(root: HTMLElement): void {
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  const firsts = radios.filter((radio) => !radio.closest('[data-after]'));
  const seconds = [...root.querySelectorAll<HTMLFieldSetElement>('fieldset[data-after]')];
  const parts = [...root.querySelectorAll<HTMLElement>('[data-when]')];
  const result = root.querySelector<HTMLElement>('[data-result]');
  let shown = '';

  const render = (): void => {
    const first = firsts.find((radio) => radio.checked)?.value ?? '';
    let end = '';
    for (const group of seconds) {
      const mine = group.dataset.after === first;
      group.hidden = !mine;
      for (const radio of group.querySelectorAll<HTMLInputElement>('input')) {
        if (!mine) radio.checked = false;
        else if (radio.checked) end = radio.value;
      }
    }

    const path = new Set([first, end].filter(Boolean));
    root.toggleAttribute('data-answered', end !== '');
    for (const part of parts) {
      const on = (part.dataset.when ?? '').split(' ').some((token) => path.has(token));
      part.toggleAttribute('data-on', on);
    }

    if (result && end !== shown) {
      const template = root.querySelector<HTMLTemplateElement>(`template[data-outcome="${end}"]`);
      if (template) result.replaceChildren(template.content.cloneNode(true));
      shown = end;
    }
  };

  root.addEventListener('change', render);
  root.querySelector('[data-reset]')?.addEventListener('click', () => {
    for (const radio of radios) radio.checked = false;
    render();
    firsts[0]?.focus();
  });

  // A browser may restore the radios after a reload; draw whatever is already chosen.
  render();
}
