// Model 1, the task-cost estimator.
//
// Everything here happens in the page: the numbers are read from the fields, multiplied, and
// written back into the two <output> elements. Nothing is saved (no storage of any kind) and
// nothing is sent (no request, no form). Reloading the page clears it.
import { motionOk } from '../../kit/motion';
import { estimator as copy, type FieldId } from './models';

type Reading = { state: 'empty' } | { state: 'bad' } | { state: 'ok'; value: number };

const whole = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
const tenth = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
const cent = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });

/** Hours to one decimal place; money to the unit once it is large, to the cent while it is small. */
const hoursText = (n: number): string => tenth.format(n);
const moneyText = (n: number): string => (n >= 1000 ? whole : cent).format(n);

/**
 * Read what was typed. Accepts 1500, 1,500, 4.5, and 4,5; ignores spaces, a leading currency
 * sign, and a trailing percent sign. Anything else is "bad" and is explained in words.
 */
export function read(raw: string): Reading {
  const text = raw
    .replace(/[\s\u00a0\u202f]/g, '')
    .replace(/^[$\u20ac\u00a3\u00a5]/, '')
    .replace(/%$/, '');
  if (!text) return { state: 'empty' };
  let plain: string | null = null;
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) plain = text.replace(/,/g, '');
  else if (/^\d+,\d{1,2}$/.test(text)) plain = text.replace(',', '.');
  else if (/^(\d+\.?\d*|\.\d+)$/.test(text)) plain = text;
  if (plain === null) return { state: 'bad' };
  const value = Number(plain);
  return Number.isFinite(value) ? { state: 'ok', value } : { state: 'bad' };
}

interface Field {
  id: FieldId;
  input: HTMLInputElement;
  hint: HTMLElement;
  max: number;
  tooLarge: string;
}

export function initEstimator(root: HTMLElement): void {
  const fields = new Map<FieldId, Field>();
  for (const wrap of root.querySelectorAll<HTMLElement>('[data-field]')) {
    const input = wrap.querySelector('input');
    const hint = wrap.querySelector<HTMLElement>('[data-hint]');
    if (!input || !hint) continue;
    fields.set(wrap.dataset.field as FieldId, {
      id: wrap.dataset.field as FieldId,
      input,
      hint,
      max: input.dataset.max ? Number(input.dataset.max) : Infinity,
      tooLarge: input.dataset.tooLarge ?? copy.notNumber,
    });
  }
  const bar = root.querySelector<HTMLElement>('[data-bar]');
  const flag = root.querySelector<HTMLElement>('[data-flag]');

  /** A field's number, or null while it is empty or wrong. Also sets the line under the field. */
  const valueOf = (id: FieldId): number | null => {
    const field = fields.get(id);
    if (!field) return null;
    const reading = read(field.input.value);
    let message = '';
    if (reading.state === 'bad') message = copy.notNumber;
    else if (reading.state === 'ok' && reading.value > field.max) message = field.tooLarge;
    field.input.setAttribute('aria-invalid', String(message !== ''));
    field.hint.toggleAttribute('data-error', message !== '');
    const line = message || (field.hint.dataset.hint ?? '');
    if (field.hint.textContent !== line) field.hint.textContent = line;
    return reading.state === 'ok' && !message ? reading.value : null;
  };

  /** Write a figure. A change is marked for a moment in ochre, unless motion is off. */
  const show = (holder: HTMLElement | null, text: string | null, quiet: boolean): void => {
    const num = holder?.querySelector<HTMLElement>('[data-num]');
    const pending = holder?.querySelector<HTMLElement>('[data-pending]');
    if (!holder || !num) return;
    const next = text ?? '--';
    if (num.textContent === next) return;
    num.textContent = next;
    if (text === null) num.setAttribute('aria-hidden', 'true');
    else num.removeAttribute('aria-hidden');
    if (pending) pending.hidden = text !== null;
    holder.toggleAttribute('data-live', text !== null);
    holder.dataset.size = next.length > 13 ? 's' : next.length > 9 ? 'm' : '';
    if (quiet || text === null || !motionOk()) return;
    holder.querySelector('.led__wash')?.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 900, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
  };

  const showSplit = (name: string, hours: number | null, money: number | null): void => {
    const holder = root.querySelector<HTMLElement>(`[data-split="${name}"]`);
    const h = holder?.querySelector<HTMLElement>('[data-h]');
    const c = holder?.querySelector<HTMLElement>('[data-c]');
    const pending = holder?.querySelector<HTMLElement>('[data-pending]');
    if (!holder || !h || !c) return;
    h.textContent = hours === null ? '--' : `${hoursText(hours)} h`;
    if (hours === null) h.setAttribute('aria-hidden', 'true');
    else h.removeAttribute('aria-hidden');
    c.textContent = money === null ? '' : moneyText(money);
    if (pending) pending.hidden = hours !== null;
    holder.toggleAttribute('data-live', hours !== null);
  };

  const work = (name: string, text: string): void => {
    const line = root.querySelector<HTMLElement>(`[data-work="${name}"]`);
    if (line && line.textContent !== text) line.textContent = text;
  };

  const update = (quiet = false): void => {
    const people = valueOf('people');
    const hours = valueOf('hours');
    const weeks = valueOf('weeks');
    const cost = valueOf('cost');
    const share = valueOf('share');

    const hoursYear = people !== null && hours !== null && weeks !== null ? people * hours * weeks : null;
    const costYear = hoursYear !== null && cost !== null ? hoursYear * cost : null;

    show(root.querySelector<HTMLElement>('[data-out="hours"]'), hoursYear === null ? null : hoursText(hoursYear), quiet);
    show(root.querySelector<HTMLElement>('[data-out="cost"]'), costYear === null ? null : moneyText(costYear), quiet);

    // The working, with the visitor's numbers in place of the words once they are all there.
    work(
      'hours',
      hoursYear !== null && people !== null && hours !== null && weeks !== null
        ? `${cent.format(people)} × ${cent.format(hours)} × ${cent.format(weeks)} = ${hoursText(hoursYear)} h`
        : copy.working.hours,
    );
    work('cost', hoursYear !== null && cost !== null && costYear !== null ? `${hoursText(hoursYear)} h × ${cent.format(cost)} = ${moneyText(costYear)}` : copy.working.cost);

    const part = hoursYear !== null && share !== null ? share / 100 : null;
    showSplit('removed', part === null || hoursYear === null ? null : hoursYear * part, part === null || costYear === null ? null : costYear * part);
    showSplit('kept', part === null || hoursYear === null ? null : hoursYear * (1 - part), part === null || costYear === null ? null : costYear * (1 - part));
    if (bar) {
      bar.style.setProperty('--share', String(part ?? 0));
      bar.toggleAttribute('data-on', hoursYear !== null);
    }
  };

  // Typing replaces the example, so the "example figures" line goes as soon as a field is edited.
  root.addEventListener('input', () => {
    if (flag) flag.hidden = true;
    update();
  });

  root.querySelector('[data-example]')?.addEventListener('click', () => {
    for (const field of fields.values()) field.input.value = copy.example.values[field.id] ?? '';
    if (flag) flag.hidden = false;
    update();
  });

  root.querySelector('[data-clear]')?.addEventListener('click', () => {
    for (const field of fields.values()) field.input.value = '';
    if (flag) flag.hidden = true;
    update();
    fields.get('people')?.input.focus();
  });

  // A browser may put back what was typed before a reload; start from whatever is there.
  update(true);
}
