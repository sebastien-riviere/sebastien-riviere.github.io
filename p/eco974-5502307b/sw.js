// Offline cache for the public site (network first, cache as fallback). Bump V to invalidate.
const V = 'eco974-v31', CORE = ['./', 'index.html', 'data/acteurs.js', 'data/evenements.js', 'data/archive-2026.js', 'data/carte-reunion.js', 'data/relief-reunion.js', 'fonts/inter-tight-latin.woff2', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); });
