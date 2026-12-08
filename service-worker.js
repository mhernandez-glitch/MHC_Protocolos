const CACHE_NAME = 'mhc-protocolos-v1.3.1';

const ASSETS_TO_CACHE = [
  '/MHC_Protocolos/',
  '/MHC_Protocolos/index.html',
  '/MHC_Protocolos/manifest.json',
  '/MHC_Protocolos/icon-512.png',
  '/MHC_Protocolos/Firma_MH_Azul.png',
  '/MHC_Protocolos/Logo%20MHC%20SpA.jpg',
  '/MHC_Protocolos/Logo%20MHC%20SpA%20Blanco.png',
  '/MHC_Protocolos/mhc_terreno_te_1.html',
  '/MHC_Protocolos/pro_mhc_01_spat62.html',
  '/MHC_Protocolos/pro_mhc_02_resistividad_de_terreno_wenner.html',
  '/MHC_Protocolos/pro_mhc_03_resistividad_de_terreno_schlumberger.html',
  '/MHC_Protocolos/pro_mhc_04_spat_doble_tenaza.html',
  '/MHC_Protocolos/pro_mhc_05_spat_tenaza_simple.html',
  '/MHC_Protocolos/pro_mhc_06_prueba_de_aislacion_bt.html',
  '/MHC_Protocolos/pro_mhc_07_prueba_hi_pot_cc.html',
  '/MHC_Protocolos/pro_mhc_08_verificacion_inicial_bt_ric_n_19.html',
  '/MHC_Protocolos/pro_mhc_09_termografia_bt_mt.html',
  '/MHC_Protocolos/pro_mhc_10_instalacion_de_analizador_de_redes.html',
  '/MHC_Protocolos/pro_mhc_11_medicion_de_corrientes_de_fuga.html',
  '/MHC_Protocolos/pro_mhc_12_spat_m_todo_de_la_pendiente_tagg.html'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
          return null;
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.hostname.includes('nominatim.openstreetmap.org')) {
    event.respondWith(
      fetch(event.request).catch(() => new Response('{}', { headers: { 'Content-Type': 'application/json' } }))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('/MHC_Protocolos/index.html');
          }
          return new Response('', { status: 408, statusText: 'Offline' });
        });
    })
  );
});
