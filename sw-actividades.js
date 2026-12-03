// Service worker de NOTEBOOK WILLIAM PROAÑO
// - Guarda lo básico para poder abrir la app sin internet.
// - Con internet siempre baja la versión más nueva (así ves los cambios al actualizar index.html).
// - Permite mostrar notificaciones (aviso de jornada) y abre la app al tocarlas.
const CACHE_NAME = 'actividades-v2';
const ASSETS = ['./', './index.html', './manifest.json', './icon-actividades-192.png', './icon-actividades-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Primero internet; si no hay conexión, usa lo guardado. Solo archivos de esta misma app.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(resp => {
      if (resp && resp.ok) {
        const copia = resp.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copia)).catch(() => {});
      }
      return resp;
    }).catch(() => caches.match(req))
  );
});

// Al tocar una notificación, abre la app o la trae al frente.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
      if (lista.length) return lista[0].focus();
      return self.clients.openWindow('./');
    })
  );
});
