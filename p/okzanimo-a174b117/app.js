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
  // Bouton « + » des pages d'infos : signaler une règle, un groupe, une adresse utile. Arrive dans l'admin, rien n'est publié sans validation.
  addEventListener('DOMContentLoaded', () => {
    if (!document.body.hasAttribute('data-plus')) return;
    const C = ["Toute l'île","Bras-Panon","Cilaos","Entre-Deux","L'Étang-Salé","La Plaine-des-Palmistes","La Possession","Le Port","Le Tampon","Les Avirons","Les Trois-Bassins","Petite-Île","Saint-André","Saint-Benoît","Saint-Denis","Saint-Joseph","Saint-Leu","Saint-Louis","Saint-Paul","Saint-Philippe","Saint-Pierre","Sainte-Marie","Sainte-Rose","Sainte-Suzanne","Salazie"];
    const T = [['regle', 'Une règle'], ['groupe', 'Un groupe ou une page'], ['contact', 'Une adresse utile'], ['erreur', 'Une erreur'], ['autre', 'Autre']];
    document.body.insertAdjacentHTML('beforeend', `<button class="plusfab" type="button" aria-label="Ajouter une info" title="Ajouter une info"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
<dialog class="plusdlg" aria-labelledby="pl-t"><form method="dialog" id="plform"><h2 id="pl-t">Ajouter une info</h2><p>Je la vérifie avant de la mettre en ligne.</p>
<div class="chips" role="radiogroup" aria-label="Type d'info">${T.map(([v, l], i) => `<label><input type="radio" name="type" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</div>
<textarea name="txt" required maxlength="300" placeholder="Ton info, en quelques mots"></textarea>
<input type="url" name="lien" placeholder="Lien vers la source (facultatif)">
<select name="com" aria-label="Commune">${C.map(c => `<option>${c}</option>`).join('')}</select>
<input class="hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="row"><button class="ai-btn ghost" value="cancel" formnovalidate>Annuler</button><button class="ai-btn" value="ok">Envoyer</button></div></form>
<div id="plmerci" hidden><h2>Merci !</h2><p>Ton info est bien arrivée.</p><div class="row"><button class="ai-btn" type="button" data-plclose>Fermer</button></div></div></dialog>`);
    const d = document.querySelector('.plusdlg'), f = d.querySelector('form'), merci = d.querySelector('#plmerci'); let t0 = 0;
    document.querySelector('.plusfab').onclick = () => { f.hidden = false; merci.hidden = true; f.reset(); t0 = Date.now(); d.showModal(); };
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-plclose]')) d.close(); });
    f.addEventListener('submit', async e => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault(); const v = Object.fromEntries(new FormData(f));
      const lab = T.find(x => x[0] === v.type)[1];
      const body = { categorie: 'info', statut: 'ok', nom: (lab + ' : ' + v.txt).slice(0, 120), commune: v.com, note: (v.txt + (v.lien ? ' · ' + v.lien : '') + ' · page ' + (location.pathname.split('/').pop() || 'carte')).slice(0, 300), site: v.site, t: t0 };
      const A = window.OZ_API;
      try { if (A) { const r = await fetch(A + '/api/proposition', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw 0; } } catch (err) { alert("L'envoi n'a pas marché. Réessaie dans un moment."); return; }
      f.hidden = true; merci.hidden = false;
    });
  });
})();
