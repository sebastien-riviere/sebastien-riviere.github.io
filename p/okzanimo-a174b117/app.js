// OK Zanimo: shared "app" layer for every page (service worker, install button, app tab bar).
(() => {
  // Liens du pied de page : à remplir quand les comptes existent (vide = icône grisée, non cliquable).
  const SOCIAL = { facebook: '', instagram: '', mail: '' };
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('[data-soc]').forEach(a => {
    const v = SOCIAL[a.dataset.soc];
    if (!v) { a.setAttribute('aria-disabled', 'true'); a.removeAttribute('href'); return; }
    a.href = a.dataset.soc === 'mail' ? 'mailto:' + v : v; if (a.dataset.soc !== 'mail') { a.target = '_blank'; a.rel = 'noopener'; }
  }));
  if ('serviceWorker' in navigator && location.protocol === 'https:') // pas en local : évite de tester une version en cache
    addEventListener('load', () => navigator.serviceWorker?.register('sw.js').catch(() => {}));
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  document.documentElement.classList.toggle('is-app', !!standalone);
  // Fréquentation : une visite par jour et par onglet, la page vue, l'ouverture depuis l'app installée.
  addEventListener('load', () => { if (!window.ozHit) return;
    const day = new Date().toISOString().slice(0, 10);
    if (sessionStorage.getItem('oz-hit') !== day) { sessionStorage.setItem('oz-hit', day); ozHit('visite'); if (standalone) ozHit('app'); }
    const pg = (location.pathname.match(/(voyager|regles|a-propos)\.html$/) || [])[1] || (document.body.dataset.view === 'list' ? 'annuaire' : 'carte');
    ozHit('page', pg); });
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
