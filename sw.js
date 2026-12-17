/* Stafford Kitchens front page: keeps the front page itself on the phone so the app still opens with no signal.
   It only ever touches this site's own few files. Calls to the app's server are never intercepted. */
const C = 'sk-shell-v1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(u.origin + u.pathname, copy)); } return r; })
    .catch(() => caches.match(u.origin + u.pathname).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
