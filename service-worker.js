const CACHE_NAME = 'mhc-protocolos-v1.0.2';

const ASSETS_TO_CACHE = [
  '/MHC_Protocolos/',
  '/MHC_Protocolos/index.html',
  '/MHC_Protocolos/manifest.json',
  '/MHC_Protocolos/Logo MHC SpA Blanco.png',
  '/MHC_Protocolos/Logo MHC SpA.jpg',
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
  '/MHC_Protocolos/pro_mhc_11_medicion_de_corrientes_de_fuga.html'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        ASSETS_TO_CACHE.map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'no-store' });
            if (response && response.ok) {
              await cache.put(url, response);
            }
          } catch (e) {}
        })
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) {
        // Actualizar en segundo plano si hay internet
        fetch(event.request).then((netRes) => {
          if (netRes && netRes.status === 200) {
            caches.open(CACHE_NAME).then((c) => c.put(event.request, netRes));
          }
        }).catch(() => {});
        return cached;
      }

      return fetch(event.request).then((netRes) => {
        if (netRes && netRes.status === 200) {
          const clone = netRes.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return netRes;
      }).catch(() => {
        // Si es navegación principal y no hay red, devolver index.html desde caché
        if (event.request.mode === 'navigate') {
          return caches.match('/MHC_Protocolos/index.html');
        }
      });
    })
  );
});
