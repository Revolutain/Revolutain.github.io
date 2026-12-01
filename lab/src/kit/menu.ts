// The Menu button and its full-screen dialog (SiteHeader.astro).
//
// A native <dialog> opened with showModal(): the browser traps focus, makes the page behind
// inert, closes on Escape, and returns focus to the button. Following a link closes it first, so
// the page scrolls to the section with the dialog out of the way.

export function initMenu(): void {
  const dialog = document.querySelector<HTMLDialogElement>('#menu-dialog');
  const open = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  if (!dialog || !open || typeof dialog.showModal !== 'function') return;

  open.addEventListener('click', () => {
    dialog.showModal();
    open.setAttribute('aria-expanded', 'true');
  });
  dialog.addEventListener('close', () => open.setAttribute('aria-expanded', 'false'));
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a[href^="#"]')) dialog.close();
  });
  open.setAttribute('aria-expanded', 'false');
}
