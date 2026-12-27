// Adresse de l'API (votes, propositions). Vide = mode maquette : rien n'est envoyé, tout reste dans le navigateur.
// Local : http://127.0.0.1:8787   ·   En ligne : API déployée (domaine api.okzanimo.re non encore branché)
window.OZ_API = new URLSearchParams(location.search).get('api') || 'https://okzanimo-api.sebastienriviere-contact.workers.dev';
// Compteur de fréquentation : totaux par jour côté serveur, aucune donnée personnelle, pas de cookie.
window.ozHit = (t, k) => { const A = window.OZ_API; if (!A || navigator.doNotTrack === '1') return;
  try { fetch(A + '/api/hit', { method: 'POST', body: JSON.stringify({ t, k: k || '' }), keepalive: true, mode: 'no-cors' }).catch(() => {}); } catch (e) {} };
