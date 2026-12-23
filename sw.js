/* Stafford Kitchens front page: keeps the front page itself on the phone so the app still opens with no signal.
   It only ever touches this site's own few files. Calls to the app's server are never intercepted. */
const C = 'sk-shell-v12', FILES = ['./', 'manifest.webmanifest', 'icon-192-v2.png', 'icon-512-v2.png', 'icon-maskable-512-v3.png', 'apple-touch-icon-v3.png', 'logo-1024.png', 'robin-banner-v1.jpg', 'betty-banner-v1.jpg', 'susan-banner-v1.jpg', 'vanstock-banner-v1.jpg', 'icon-survey-v1.png', 'icon-rem-v1.png', 'icon-pay-v1.png', 'icon-trades-v1.png', 'icon-mat-v1.png', 'icon-stock-v1.png', 'icon-bot-v1.png', 'warroom-banner-v1.jpg', 'icon-wr-v1.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('sk-shell-v') === 0 && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(u.origin + u.pathname, copy)); } return r; })
    .catch(() => caches.match(u.origin + u.pathname).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
/* Buzzing phones (23/12/2026). The words come locked from the app's own server and are only ever a first name and a number. If they can't be read, or none came,
   the phone says the one fixed line. Something always shows: Chrome and iPhones take buzzing away from an app that stays quiet. Nothing here runs on a phone
   that hasn't tapped "Make it buzz" and then Allow. */
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) {}
  const show = self.registration.showNotification('Stafford Kitchens', { body: typeof m.b === 'string' && m.b ? m.b.slice(0, 120) : 'You’ve got something new in the Stafford Kitchens app', tag: 'sk', renotify: true, icon: 'icon-192-v2.png', badge: 'badge-96-v1.png', vibrate: [200, 100, 200] });
  // the number on the icon: iPhones have it. Android's Chrome doesn't; there the phone puts its own dot or 1 on while the message is waiting
  const num = typeof m.t === 'number' && self.navigator.setAppBadge ? Promise.resolve(m.t ? self.navigator.setAppBadge(m.t) : self.navigator.clearAppBadge()).catch(() => {}) : null;
  // the app, if it's open, is told it came: that's how a test knows it worked
  const tell = show.then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true })).then(l => l.forEach(c => c.postMessage({ sk: 'came' })));
  e.waitUntil(Promise.all([show, num, tell]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(caches.open('sk-buzz').then(c => c.put('tapped', new Response(String(Date.now())))).catch(() => {})   // so the app opens on their alerts
    .then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
    .then(l => { if (l.length) { l[0].postMessage({ sk: 'buzz' }); return l[0].focus(); } return self.clients.openWindow('./'); }));
});
// The app asks "can you?" before it offers the button, so a phone still holding the old front page is never signed up for something it can't show.
self.addEventListener('message', e => { if (e.data && e.data.sk === 'can' && e.ports[0]) e.ports[0].postMessage('buzz1'); });
