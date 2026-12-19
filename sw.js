/* Stafford Kitchens front page: keeps the front page itself on the phone so the app still opens with no signal.
   It only ever touches this site's own few files. Calls to the app's server are never intercepted. */
const C = 'sk-shell-v10', FILES = ['./', 'manifest.webmanifest', 'icon-192-v2.png', 'icon-512-v2.png', 'icon-maskable-512-v3.png', 'apple-touch-icon-v3.png', 'logo-1024.png', 'robin-banner-v1.jpg', 'betty-banner-v1.jpg', 'susan-banner-v1.jpg', 'vanstock-banner-v1.jpg', 'icon-survey-v1.png', 'icon-rem-v1.png', 'icon-pay-v1.png', 'icon-trades-v1.png', 'icon-mat-v1.png', 'icon-stock-v1.png', 'icon-bot-v1.png', 'warroom-banner-v1.jpg', 'icon-wr-v1.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('sk-shell-v') === 0 && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(u.origin + u.pathname, copy)); } return r; })
    .catch(() => caches.match(u.origin + u.pathname).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
