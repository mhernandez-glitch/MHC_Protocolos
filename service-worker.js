const CACHE_NAME = 'mhc-protocolos-v1.0.0';

// Lista completa de archivos de la suite para precarga offline
const ASSETS_TO_CACHE = [
  '/MHC_Protocolos/',
  '/MHC_Protocolos/index.html',
  '/MHC_Protocolos/manifest.json',
  '/MHC_Protocolos/icon-192.png',
  '/MHC_Protocolos/icon-512.png',
  '/MHC_Protocolos/pro_mhc_01_spat62.html',
  '/MHC_Protocolos/pro_mhc_02_wenner.html',
  '/MHC_Protocolos/pro_mhc_03_schlumberger.html',
  '/MHC_Protocolos/pro_mhc_04_doble_tenaza.html',
  '/MHC_Protocolos/pro_mhc_05_tenaza_simple.html',
  '/MHC_Protocolos/pro_mhc_06_aislacion_bt.html',
  '/MHC_Protocolos/pro_mhc_07_hipot_cc.html',
  '/MHC_Protocolos/mhc_terreno_te1.html'
  // Agrega aquí pro_mhc_08_tablero.html, pro_mhc_09..., etc. a medida que los subas
];

// 1. Instalación: Precarga tolerante a fallos de toda la suite
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        ASSETS_TO_CACHE.map((url) =>
          fetch(url, { cache: 'reload' }).then((response) => {
            if (response.ok) return cache.put(url, response);
          })
        )
      );
    })
  );
});

// 2. Activación: Limpia cachés antiguos cuando subes una nueva versión
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    ).then(() => self.clients.claim())
  );
});

// 3. Intercepción de red: Sirve desde caché al instante (100% offline)
// y actualiza en segundo plano si hay señal Entel/Wi-Fi
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Ignorar peticiones de APIs externas dinámicas (ej. geocodificación inversa)
  const url = new URL(event.request.url);
  if (url.origin !== location.origin && !url.href.includes('cdnjs') && !url.href.includes('jsdelivr') && !url.href.includes('unpkg')) {
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      const networkFetch = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => null);

      return cachedResponse || networkFetch;
    })
  );
});