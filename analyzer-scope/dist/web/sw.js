/* Analyzer Scope · service worker (versión web instalable, docs/PWA.md).
 * Página: primero la red (así llega cada versión nueva) y, sin conexión, la copia guardada.
 * Iconos y manifiesto: de la copia. Peticiones a otros sitios (servidor propio): no se tocan. */
const V = 'as-2026.12.15', F = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // con mala cobertura: si en 4 s no llega y hay copia guardada, se abre la copia (la red sigue y la guarda para la próxima)
    const red = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put('./', c)); } return res; });
    e.respondWith(caches.match('./').then(m => !m ? red : Promise.race([red.catch(() => m), new Promise(ok => setTimeout(() => ok(m), 4000))])));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
