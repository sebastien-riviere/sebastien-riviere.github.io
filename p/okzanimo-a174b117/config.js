// Adresse de l'API (votes, propositions). Vide = mode maquette : rien n'est envoyé, tout reste dans le navigateur.
// Local : http://127.0.0.1:8787   ·   En ligne : https://api.okzanimo.re (à confirmer à la mise en ligne)
window.OZ_API = new URLSearchParams(location.search).get('api') || '';
