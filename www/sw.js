// Guarda la app para que funcione sin conexión. Sube el número de versión cada vez que cambies algún archivo.
const VERSION = 'prova-0.2.0';
const FILES = ['./', 'index.html', 'styles.css', 'logic.js', 'gen.js', 'sound.js', 'art.js', 'texts.js', 'story.js', 'puzzles.js', 'app.js',
  'fonts/bitter.woff2', 'fonts/fira-Regular.woff2', 'fonts/fira-SemiBold.woff2', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Primero la red (para recibir cambios), y si no hay conexión, la copia guardada.
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request)));
});
