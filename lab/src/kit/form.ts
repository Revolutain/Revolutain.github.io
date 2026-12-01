// Browser-side checking for ContactForm.astro.
//
// Uses the browser's own constraint validation (required, type="email") but shows the messages
// from the page instead of the browser's bubbles: each error is a paragraph tied to its field
// with aria-describedby, the field gets aria-invalid, and focus moves to the first problem.
// On a valid submit nothing is sent: the status line says so.

import { contact } from '../content/site';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function check(control: Control): boolean {
  const valid = control.checkValidity();
  const errorId = control.getAttribute('aria-describedby');
  const error = errorId ? document.getElementById(errorId) : null;
  if (error) error.hidden = valid;
  if (valid) control.removeAttribute('aria-invalid');
  else control.setAttribute('aria-invalid', 'true');
  return valid;
}

export function initContactForms(): void {
  for (const form of document.querySelectorAll<HTMLFormElement>('[data-contact-form]')) {
    if (form.dataset.ready) continue;
    form.dataset.ready = '';
    const controls = [...form.querySelectorAll<Control>('input, select, textarea')];
    const note = form.querySelector<HTMLElement>('[data-contact-note]');

    for (const control of controls) {
      // Once a field has been flagged, re-check it as the visitor corrects it.
      control.addEventListener('input', () => {
        if (control.hasAttribute('aria-invalid')) check(control);
      });
      control.addEventListener('blur', () => {
        if (control.required && control.value) check(control);
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalid = controls.filter((control) => !check(control));
      if (invalid.length) {
        if (note) note.textContent = '';
        invalid[0].focus();
        return;
      }
      if (note) note.textContent = contact.form.previewNote;
    });
  }
}
