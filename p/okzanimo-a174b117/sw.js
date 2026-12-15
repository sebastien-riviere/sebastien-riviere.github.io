// OK Zanimo service worker: app shell available offline, refreshed in the background.
const V = 'oz-v16';
const SHELL = ['./', 'index.html', 'voyager.html', 'regles.html', 'aide.html', 'data/aide.js', 'a-propos.html', 'pages.css', 'app.js',
  'vendor/leaflet.js', 'vendor/leaflet.css', 'data/lieux.js', 'data/regles.js', 'data/carte-reunion.js', 'data/relief-reunion.js',
  'logo/logo-620.png', 'logo/medaillon-144.png', 'icons/icon-192.png', 'manifest.webmanifest',
  'fonts/nunito-700-normal-latin.woff2', 'fonts/nunito-800-normal-latin.woff2', 'fonts/nunito-900-normal-latin.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(s => new Request(s, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // API, map tiles: always live
  e.respondWith(caches.open(V).then(async c => {
    const key = r.mode === 'navigate' ? (u.pathname.endsWith('/') ? 'index.html' : u.pathname.split('/').pop()) : r;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) c.put(key, res.clone()); return res; }).catch(() => hit || c.match('index.html'));
    return hit ? (e.waitUntil(net), hit) : net;
  }));
});
