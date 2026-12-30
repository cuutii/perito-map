/* ============================================================
   SERVICE WORKER de Perito Map  (sw.js)
   ------------------------------------------------------------
   ¿Qué es un service worker?
   Es un archivo que el navegador guarda y ejecuta en segundo
   plano. Su trabajo es GUARDAR los archivos de la app para que
   después pueda abrirse SIN INTERNET (por ejemplo, en el campo,
   donde no hay señal).

   ¿Cómo funciona por dentro?
   1) Al instalarse, baja y guarda una lista de archivos (CACHE_V1)
      y unas pocas baldosas base del mapa.
   2) Cuando la app pide un archivo, este worker intercepta el
      pedido y decide: ¿lo tengo guardado? → lo doy de la caché.
                      ¿no lo tengo?   → voy a buscarlo a internet
                                        (y si lo encuentro, lo guardo).
   3) Si el usuario toca el botón 📥, baja más baldosas de las
      zonas turísticas principales para tener el mapa offline.
   ============================================================ */

// Nombre de la caché. Si cambiamos la versión (V2, V3...), el navegador
// descarga todo de nuevo y borra lo viejo.
const CACHE_V1 = "perito-map-v7";
const CACHE_TILES = "perito-map-tiles";
const CACHE_CLIMA = "perito-map-clima";

// Archivos que queremos que funcionen sin internet.
// Ojo: los paths son relativos a sw.js (que vive en la raíz del proyecto).
const ARCHIVOS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.json",
  "./lib/leaflet.css",
  "./lib/leaflet.js",
  // Iconos de los marcadores del mapa (sin ellos, los pines no se ven)
  "./lib/images/marker-icon.png",
  "./lib/images/marker-icon-2x.png",
  "./lib/images/marker-shadow.png",
  // Íconos de la app
  "./img/icono.svg",
  "./img/icono-192.png",
  // Fotos de los glaciares (descargadas de Wikimedia Commons)
  "./img/perito-moreno.jpg",
  "./img/upsala.jpg",
  "./img/spegazzini.jpg",
  "./img/viedma.jpg",
  "./img/onelli.jpg",
  "./img/hielo-continental.jpg",
  "./img/dickson.jpg"
];

/* ------------------------------------------------------------
   CÁLCULO DE BALDOSAS DEL MAPA (solo matemática, sin librerías)
   OpenStreetMap divide el mundo en casillas (baldosas) de 256 px.
   Dado un rectángulo lat/lng y un zoom, obtenemos sus URLs.
   ------------------------------------------------------------ */
function numeroBaldosa(lat, lng, zoom) {
  const n = 2 ** zoom;
  const x = Math.floor((lng + 180) / 360 * n);
  const latRad = lat * Math.PI / 180;
  const y = Math.floor(
    (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n
  );
  return { x, y };
}

function baldosasDeRectangulo(sur, oeste, norte, este, zoom) {
  const inicio = numeroBaldosa(norte, oeste, zoom);
  const fin = numeroBaldosa(sur, este, zoom);
  const urls = [];
  for (let x = inicio.x; x <= fin.x; x++) {
    for (let y = inicio.y; y <= fin.y; y++) {
      urls.push("https://tile.openstreetmap.org/" + zoom + "/" + x + "/" + y + ".png");
    }
  }
  return urls;
}

// Zonas que se bajan con el botón 📥 (ordenadas de menor a mayor zoom,
// para que primero quede el mapa general y luego el detalle).
function listaBaldosasParaOffline() {
  const zonas = [
    [-50.90, -73.50, -49.20, -72.00, 9],
    [-50.90, -73.50, -49.20, -72.00, 10],
    [-50.38, -72.33, -50.29, -72.20, 11], // El Calafate
    [-50.53, -73.17, -50.46, -73.08, 11], // Perito Moreno
    [-50.38, -72.33, -50.29, -72.20, 12],
    [-50.53, -73.17, -50.46, -73.08, 12],
    [-49.36, -72.92, -49.30, -72.85, 12], // El Chaltén
    [-50.38, -72.33, -50.29, -72.20, 13],
    [-50.53, -73.17, -50.46, -73.08, 13],
    [-50.32, -72.33, -50.27, -72.28, 13], // Puerto Bandera
    [-50.38, -72.33, -50.29, -72.20, 14]
  ];
  const vistas = [];
  zonas.forEach(z => {
    baldosasDeRectangulo(z[0], z[1], z[2], z[3], z[4]).forEach(url => {
      if (!vistas.includes(url)) vistas.push(url);
    });
  });
  // Límite prudente para no abusar del servidor público de OpenStreetMap.
  return vistas.slice(0, 220);
}

function bajarBaldosas(cliente, urls) {
  const total = urls.length;
  let bajadas = 0;
  let indice = 0;
  const CONCURRENCIA = 4;

  function siguiente() {
    if (indice >= urls.length) {
      if (cliente) cliente.postMessage({ tipo: "mapa-listo", bajadas });
      return;
    }
    const url = urls[indice++];
    fetch(url)
      .then(respuesta => {
        if (!respuesta.ok) throw new Error("HTTP " + respuesta.status);
        return caches.open(CACHE_TILES).then(cache => cache.put(url, respuesta));
      })
      .catch(() => { /* una baldosa que falle no rompe la descarga */ })
      .finally(() => {
        bajadas++;
        if (cliente && (bajadas % 10 === 0 || bajadas === total)) {
          cliente.postMessage({ tipo: "progreso-mapa", bajadas, total });
        }
        siguiente();
      });
  }

  for (let i = 0; i < CONCURRENCIA; i++) siguiente();
}

/* ------------------------------------------------------------
   1) INSTALACIÓN: guardamos los archivos listados arriba y el
      mapa general (zoom 9) para que ande apenas se instala.
   ------------------------------------------------------------ */
self.addEventListener("install", evento => {
  self.skipWaiting();

  evento.waitUntil(
    caches.open(CACHE_V1)
      .then(cache => cache.addAll(ARCHIVOS))
      .then(() => {
        // Bajamos solo las baldosas de zoom 9 (pocas y livianas).
        const base = baldosasDeRectangulo(-50.90, -73.50, -49.20, -72.00, 9);
        return Promise.all(base.map(url =>
          fetch(url)
            .then(respuesta => respuesta.ok ? caches.open(CACHE_TILES).then(c => c.put(url, respuesta)) : null)
            .catch(() => null)
        ));
      })
      .catch(error => console.warn("No se pudo precachear todo:", error))
  );
});

/* ------------------------------------------------------------
   2) ACTIVACIÓN: limpiamos cachés viejas de versiones anteriores.
   ------------------------------------------------------------ */
self.addEventListener("activate", evento => {
  evento.waitUntil(
    caches.keys().then(nombres =>
      Promise.all(
        nombres
          .filter(nombre => nombre !== CACHE_V1 && nombre !== CACHE_TILES && nombre !== CACHE_CLIMA)
          .map(nombre => caches.delete(nombre))
      )
    ).then(() => self.clients.claim())
  );
});

/* ------------------------------------------------------------
   3) MENSAJES: el botón 📥 pide bajar más baldosas del mapa.
   ------------------------------------------------------------ */
self.addEventListener("message", evento => {
  if (evento.data && evento.data.tipo === "descargar-mapa") {
    bajarBaldosas(evento.source, listaBaldosasParaOffline());
  }
});

/* ------------------------------------------------------------
   4) PETICIONES: aquí decidimos de dónde sale cada archivo.
   ------------------------------------------------------------ */
self.addEventListener("fetch", evento => {
  const url = new URL(evento.request.url);

  if (evento.request.method !== "GET") return;

  // --- CASO A: las "baldosas" del mapa de OpenStreetMap ---
  // Caché primero: si ya la vimos, la damos sin gastar datos.
  if (url.hostname.endsWith("tile.openstreetmap.org")) {
    evento.respondWith(
      caches.open(CACHE_TILES).then(cache =>
        cache.match(evento.request).then(guardada => {
          const irARed = fetch(evento.request).then(respuesta => {
            if (respuesta && respuesta.status === 200) {
              cache.put(evento.request, respuesta.clone());
            }
            return respuesta;
          }).catch(() => {
            // Sin internet y sin esa baldosa: devolvemos una imagen
            // TRANSPARENTE para que el mapa se vea con huecos en vez
            // de llenar la consola de errores.
            const binario = atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"); // GIF 1x1 transparente
            const bytes = Uint8Array.from(binario, caracter => caracter.charCodeAt(0));
            return new Response(bytes, {
              status: 200,
              headers: { "Content-Type": "image/gif", "Cache-Control": "no-store" }
            });
          });
          return guardada || irARed;
        })
      )
    );
    return;
  }

  // --- CASO B: el clima (Open-Meteo) ---
  // Red primero, caché de respaldo.
  if (url.hostname.endsWith("open-meteo.com")) {
    evento.respondWith(
      fetch(evento.request)
        .then(respuesta => {
          if (respuesta && respuesta.status === 200) {
            const copia = respuesta.clone();
            caches.open(CACHE_CLIMA).then(cache => cache.put(evento.request, copia));
          }
          return respuesta;
        })
        .catch(() =>
          caches.open(CACHE_CLIMA).then(cache =>
            cache.match(evento.request).then(guardada =>
              guardada || new Response(
                JSON.stringify({ error: "sin-conexion" }),
                {
                  status: 503,
                  statusText: "Sin conexion",
                  headers: { "Content-Type": "application/json" }
                }
              )
            )
          )
        )
    );
    return;
  }

  // --- CASO C: todo lo demás (nuestros archivos, Leaflet, fotos) ---
  // Caché primero, red de respaldo.
  evento.respondWith(
    caches.match(evento.request).then(guardada => {
      if (guardada) return guardada;

      return fetch(evento.request).then(respuesta => {
        if (respuesta && respuesta.status === 200 && respuesta.type === "basic") {
          const copia = respuesta.clone();
          caches.open(CACHE_V1).then(cache => cache.put(evento.request, copia));
        }
        return respuesta;
      });
    })
  );
});
