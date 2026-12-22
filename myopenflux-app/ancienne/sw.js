
const scope = self.registration.scope;
const prefix = 'myopenflux:' + scope + ':';
const cacheName = prefix + '7c9d0b4018e925de0573';
const assets = ["index.html","manifest.webmanifest","icons/favicon.ico","icons/apple-touch-icon.png","examples/signal.wav","examples/flux.mp4","assets/Inter_400Regular-R4043qy8.woff2","assets/Inter_700Bold-C1iGozO7.woff2","assets/PlaybackPanel-D5cxh0sR.js","assets/PlaybackPanel-VpZ_p9Ds.css","assets/SpaceGrotesk_400Regular-D2injdrG.woff2","assets/SpaceGrotesk_700Bold-DwjbKxrL.woff2","assets/backup-DjrJs9ws.js","assets/embed-BByQFXDW.js","assets/embed-DjhpGgIw.css","assets/hls.light-CzaK-447.js","assets/html-playlist-n2LxHARm.js","assets/m3u-COySy_c7.js","assets/mof-CGTjOfEs.js","assets/player.es-BK22HCjs.js","assets/public-reader-BI8xgoy3.js","assets/publication-name-B4g9KqsP.js","assets/rss-BDHhbPS4.js","assets/web-DLPpL33L.js"].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  const home = new URL(scope);
  if (request.mode === 'navigate' && url.origin === home.origin &&
      [home.pathname, home.pathname + 'index.html'].includes(url.pathname)) {
    event.respondWith(caches.open(cacheName).then(async cache =>
      (await cache.match(new URL('index.html', scope).href, { ignoreVary: true })) ?? fetch(request)
    ));
  } else if (assets.includes(url.href)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url.href, { ignoreVary: true })) ?? fetch(request)));
  }
});
