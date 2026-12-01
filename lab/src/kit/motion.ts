// One switch for all motion: the class "motion-ok" on <html>.
//
// It is present only when the system allows motion and the visitor has not paused it. CSS gates
// every animation on it, and scripts ask motionOk() or subscribe with onMotionChange().

const root = document.documentElement;
const KEY = 'alluvial:motion';
const system = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set<(ok: boolean) => void>();

export const motionOk = (): boolean => root.classList.contains('motion-ok');

export function onMotionChange(listener: (ok: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function paused(): boolean {
  return root.dataset.motion === 'off';
}

function apply(): void {
  const ok = !system.matches && !paused();
  root.classList.toggle('motion-ok', ok);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]')) {
    button.setAttribute('aria-pressed', String(paused()));
    button.textContent = paused() ? 'Resume motion' : 'Pause motion';
    // Nothing to pause when the system setting already stops motion.
    button.hidden = system.matches;
  }
  for (const listener of listeners) listener(ok);
}

export function initMotion(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]')) {
    button.addEventListener('click', () => {
      const off = !paused();
      if (off) root.dataset.motion = 'off';
      else delete root.dataset.motion;
      try {
        if (off) localStorage.setItem(KEY, 'off');
        else localStorage.removeItem(KEY);
      } catch {
        /* storage blocked: the choice lasts for this page only */
      }
      apply();
    });
  }
  system.addEventListener('change', apply);
  apply();
}
