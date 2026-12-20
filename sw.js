// Permite abrir la app sin señal. Muestra la copia guardada y baja la nueva por detrás.
const CAJA = 'visit-plani';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    const guardada = await caja.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
      if (r.ok) await caja.put(e.request.url.split('?')[0], r.clone());
      return r;
    });
    if (guardada) { e.waitUntil(red.catch(() => {})); return guardada; }
    return red;
  })());
});
