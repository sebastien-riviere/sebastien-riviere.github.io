// OK Zanimo: shared "app" layer for every page (service worker, install button, app tab bar).
(() => {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost'))
    addEventListener('load', () => navigator.serviceWorker?.register('sw.js').catch(() => {}));
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  document.documentElement.classList.toggle('is-app', !!standalone);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
  let deferred = null;
  const btns = () => document.querySelectorAll('[data-install]');
  const show = on => btns().forEach(b => { b.hidden = !on; });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; show(true); });
  addEventListener('appinstalled', () => { deferred = null; show(false); });
  if (!standalone) addEventListener('DOMContentLoaded', () => show(true)); // visible tant que l'app n'est pas installée ; sans invite native, on explique comment faire
  document.addEventListener('click', async e => {
    if (!e.target.closest('[data-install]')) return;
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; show(false); return; }
    const d = document.getElementById('installhelp'); if (d) d.showModal();
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-ihclose]')) document.getElementById('installhelp')?.close(); });
})();
