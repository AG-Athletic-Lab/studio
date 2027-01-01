// Studio AG Athletic Lab – service worker : l'appli s'installe sur l'écran d'accueil.
// Les pages viennent toujours du réseau (créneaux à jour) ; la copie locale ne sert que hors connexion.
const CACHE = 'studio-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const cle = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(cle, c)); }
    return r;
  }).catch(() => caches.open(CACHE).then(x => x.match(cle)).then(r => r || Response.error())));
});

// Notifications : rappels de séance, fin de carnet, réservations (gérant)
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { b: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.t || 'Studio AG Athletic Lab', {
    body: d.b || '', icon: 'icon-192.png?v=1', badge: 'icon-192.png?v=1', data: { u: d.u || '' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    const w = L.find(c => 'focus' in c);
    if (w) return w.focus();
    return self.clients.openWindow((e.notification.data && e.notification.data.u) || self.registration.scope);
  }));
});
