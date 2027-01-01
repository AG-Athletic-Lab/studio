// Studio AG Athletic Lab – service worker : l'appli s'installe sur l'écran d'accueil.
// Les pages viennent toujours du réseau (créneaux à jour) ; la copie locale ne sert que hors connexion.
const CACHE = 'studio-v1';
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
