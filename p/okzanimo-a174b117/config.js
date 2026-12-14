// Adresse de l'API (votes, propositions). Vide = mode maquette : rien n'est envoyé.
window.OZ_API = new URLSearchParams(location.search).get('api') || 'https://okzanimo-api.sebastienriviere-contact.workers.dev';
