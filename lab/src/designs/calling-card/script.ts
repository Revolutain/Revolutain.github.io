// Calling Card: the sections open as panels, and the clock in the corner keeps time.
//
// The open panel is whatever the URL hash names, so the labels stay plain links, a #section
// address opens its panel, and the Back button closes it. This module only presents that state:
// it shows the one section, gives it the role of a dialog while it is open, keeps focus inside by
// making the card inert, and hands focus back to the link that opened it.
import { motionOk, onMotionChange } from '../../kit/motion';

const root = document.documentElement;
// main only: the inline head script sets data-panel on <html> before this runs, and an empty
// hash would otherwise resolve to that element and leave the card inert after Back.
const panels = [...document.querySelectorAll<HTMLElement>('main [data-panel]')];
const byId = new Map(panels.map((panel) => [panel.id, panel]));
/** Everything that is the card, not a panel. Inert while a panel is open. */
const card = [...document.querySelectorAll<HTMLElement>('.skip-link, .site-header, .card, .edge')];
const spyLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-spy] a[href^="#"]')];

type Entrance = 'slide' | 'step' | 'still';

let open: HTMLElement | null = null;
let opener: HTMLElement | null = null;

/** The panel named by the address, if any. */
function named(): HTMLElement | null {
  const raw = location.hash.slice(1);
  if (!raw) return null;
  try {
    return byId.get(decodeURIComponent(raw)) ?? null;
  } catch {
    return null;
  }
}

/** When this element's own CSS animations have finished; at once if it has none. */
function settled(el: HTMLElement): Promise<unknown> {
  return Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
}

/**
 * aria-current on every link to the open panel. The kit's scrollspy sets the same attribute from
 * what crosses a band of the screen; an open sheet always crosses it, so the two agree once the
 * sheet is in place. This states it at once, and again when the sheet has stopped moving.
 */
function mark(id: string | null): void {
  for (const link of spyLinks) {
    if (id && link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function present(panel: HTMLElement, entrance: Entrance): void {
  panel.dataset.open = entrance;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.scrollTop = 0;
  for (const el of card) el.inert = true;
  root.dataset.panel = panel.id;
  panel.querySelector<HTMLElement>('[data-panel-close]')?.focus({ preventScroll: true });
  void settled(panel).then(() => {
    if (open === panel) mark(panel.id);
  });
}

function retire(panel: HTMLElement): void {
  delete panel.dataset.open;
  panel.removeAttribute('role');
  panel.removeAttribute('aria-modal');
}

/** Bring the page into line with the address. */
function sync(first = false): void {
  const next = named();
  if (next === open && !first) return;
  const previous = open;
  open = next;

  if (next) {
    if (!previous) {
      const active = document.activeElement;
      opener = active instanceof HTMLElement && active !== document.body ? active : null;
    } else if (previous !== next) {
      retire(previous);
    }
    present(next, first ? 'still' : previous ? 'step' : 'slide');
  } else if (previous) {
    // The sheet leaves (at once when motion is off, since it then has no animation to wait for).
    previous.dataset.open = 'out';
    void settled(previous).then(() => {
      if (previous.dataset.open === 'out') retire(previous);
    });
    delete root.dataset.panel;
    for (const el of card) el.inert = false;
    const back = opener?.isConnected ? opener : document.querySelector<HTMLElement>(`.delta-labels a[href="#${previous.id}"]`);
    back?.focus({ preventScroll: true });
    opener = null;
  }
  mark(next ? next.id : null);
}

// ---------- History ----------
// Each entry of this page carries its distance from the card, so Close can return to the card
// itself however many panels were followed on the way.

function stamped(): number | null {
  const state: unknown = history.state;
  if (state && typeof state === 'object' && 'cc' in state) {
    const value = (state as { cc: unknown }).cc;
    if (typeof value === 'number') return value;
  }
  return null;
}

const bare = (): string => location.pathname + location.search;

let depth = stamped() ?? -1;
if (depth < 0) {
  if (named()) {
    // Arrived on a #section address: put the card underneath, so Back and Close lead to it.
    const hash = location.hash;
    history.replaceState({ cc: 0 }, '', bare());
    history.pushState({ cc: 1 }, '', hash);
    depth = 1;
  } else {
    history.replaceState({ cc: 0 }, '');
    depth = 0;
  }
}

addEventListener('hashchange', () => {
  const known = stamped();
  if (known === null) {
    depth += 1;
    history.replaceState({ cc: depth }, '');
  } else {
    depth = known;
  }
  sync();
});

function close(): void {
  if (!open) return;
  if (depth > 0) {
    history.go(-depth);
  } else {
    history.replaceState({ cc: 0 }, '', bare());
    sync();
  }
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || !open) return;
  if (target.closest('[data-panel-close]')) {
    close();
    return;
  }
  // Previous and Next replace the address, so Back still leads to the card.
  const step = target.closest<HTMLAnchorElement>('a[data-panel-step]');
  if (step && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    history.replaceState({ cc: depth }, '', step.hash);
    sync();
    return;
  }
  // A click on the card beside the sheet.
  if (!open.contains(target) && !target.closest('dialog')) close();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && open && !event.defaultPrevented) close();
});

sync(true);

// ---------- The clock ----------
// The visitor's own date and time, in their locale. It ticks each second; with motion paused or
// reduced it shows minutes only and changes once a minute.

const clock = document.querySelector<HTMLTimeElement>('[data-clock]');
const daySlot = clock?.querySelector<HTMLElement>('[data-clock-day]');
const dateSlot = clock?.querySelector<HTMLElement>('[data-clock-date]');
const timeSlot = clock?.querySelector<HTMLElement>('[data-clock-time]');

if (clock && daySlot && dateSlot && timeSlot) {
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
  const date = new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  const seconds = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' });
  const minutes = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  let timer = 0;

  const write = (slot: HTMLElement, text: string): void => {
    if (slot.textContent !== text) slot.textContent = text;
  };

  const tick = (): void => {
    clearTimeout(timer);
    const now = new Date();
    const fine = motionOk();
    write(daySlot, weekday.format(now));
    write(dateSlot, date.format(now));
    write(timeSlot, (fine ? seconds : minutes).format(now));
    clock.dateTime = now.toISOString();
    if (document.hidden) return;
    const untilNext = fine ? 1000 - now.getMilliseconds() : 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds());
    timer = window.setTimeout(tick, untilNext + 20);
  };

  document.addEventListener('visibilitychange', tick);
  onMotionChange(tick);
  tick();
}
