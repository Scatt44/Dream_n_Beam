// Saugus vietinių žaidimo failų talpinimas.
// Kryžminės kilmės užklausos (pvz., CDN bibliotekos) nekaupiamos ir neperimamos.
'use strict';
const CACHE = 'namas-secure-v54-stogo-pastoliai';
const CORE = [
  './', 'index.html', 'css/style.css', 'manifest.json', 'js/boot.js',
  'js/core.js', 'js/footprint.js', 'js/plan.js', 'js/world.js', 'js/nature.js', 'js/house.js', 'js/character.js', 'js/input.js',
  'js/build.js', 'js/site.js', 'js/plot.js', 'js/vehicle.js', 'js/models.js', 'js/environment.js', 'js/suv.js',
  'js/shadows.js', 'js/main.js', 'icons/icon-192.png', 'icons/icon-512.png',
  'assets/models/bulldozer_v1.glb',
  'fonts/RobotoCondensed-Light.ttf', 'fonts/RobotoCondensed-Regular.ttf',
  'fonts/RobotoCondensed-Medium.ttf', 'fonts/RobotoCondensed-Bold.ttf'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('namas-') && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Neperimame jokių kitų domenų užklausų.
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match(request).then(cached =>
      cached || new Response('Failas nerastas neprisijungus', {
        status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}
      })
    ))
  );
});
