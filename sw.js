// Service worker · Banco de problemas
// Estrategia:
//   · Navegación (HTML): network-first con respaldo a la caché (y a index.html
//     cuando no hay red), para que la app abra sin conexión.
//   · Estáticos locales (CSS, JS, iconos, manifest): stale-while-revalidate.
//   · Todo lo externo (Firestore, Firebase Auth, el CDN de MathJax): se deja
//     pasar a la red sin tocar, para no interferir con la nube ni cachear
//     datos vivos.
//
// Sube la versión para invalidar la caché al publicar cambios.
const VERSION = 'banco-v19-tipografia';
const CACHE = `banco-${VERSION}`;

// App shell: rutas relativas para funcionar bajo /Wordtex/ en GitHub Pages.
const SHELL = [
  './',
  './index.html',
  './assets/styles.css',
  './assets/portfolio-theme.css',
  './assets/favicon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './manifest.webmanifest',
  './js/app.js',
  './js/animaciones.js',
  './js/store.js',
  './js/ui.js',
  './js/render.js',
  './js/prompt-ia.js',
  './js/estadisticas.js',
  './old/tikz.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // addAll falla entero si un recurso da 404; cacheamos uno a uno para ser
      // tolerantes a rutas con query-string de versión que no coincidan.
      .then((cache) => Promise.all(SHELL.map((url) =>
        cache.add(url).catch((e) => console.warn('SW: no se cacheó', url, e))
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves.filter((c) => c.startsWith('banco-') && c !== CACHE).map((c) => caches.delete(c))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const mismaOrigen = url.origin === self.location.origin;

  // Recursos externos (Firebase, Google, CDN de MathJax): no interceptar.
  if (!mismaOrigen) return;

  // Navegación / documentos HTML: network-first.
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Estáticos locales: stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((cacheada) => {
      const red = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copia = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
          }
          return res;
        })
        .catch(() => cacheada);
      return cacheada || red;
    })
  );
});
