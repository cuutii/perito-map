# 🧊 Perito Map — Mapa, GPS y guía del Calafate

**Perito Map** es una mini app web para recorrer, desde el mapa, **El Calafate, el Lago Argentino y los glaciares de la región de Los Glaciares** (Santa Cruz, Argentina).

Está pensada para **turistas que no conocen la zona** y para usarla **sin internet**: con el GPS muestra cuántos kilómetros hay hasta el destino elegido y hacia qué lado queda, avisa con datos turísticos al pasar por un lugar, guarda la última localización para poder compartirla en caso de pérdida, y permite descargar el mapa para el campo.

Se instala en el celular desde el navegador (**PWA**) y funciona offline.

## 🌍 Demo

🔗 **https://cuutii.github.io/perito-map/**

> **Para usarla sin internet:** abrila una vez con conexión, tocá el botón **📥** para bajar el mapa de las zonas principales y después apagá los datos. El GPS, la distancia, la guía y el recorrido siguen funcionando sin señal.

## ✨ Características

### 🧭 GPS, distancia y orientación
- **🎯 Seguimiento GPS continuo**: actualiza tu posición, la precisión (± metros) y el círculo de exactitud en el mapa.
- **¿A dónde querés ir?**: elegí entre 7 glaciares y 8 lugares/hitos (Lago Argentino, El Calafate, Laguna Nimez, Acceso al Parque, Lago Viedma, Puerto Bandera, El Chaltén, Río Santa Cruz).
- **Distancia en km y rumbo** (punto cardinal y grados) calculados con la fórmula de Haversine, **100% offline**, sin servidores ni claves.
- **Línea guía punteada** desde tu posición hasta el destino, con el aviso claro de que es una **línea recta, no una ruta por camino** (no seguir sobre hielo, lagos ni campos sin señalización).
- **Botón «Elegir como destino»** dentro de cada popup del mapa.

### 🆘 Última localización (por si te perdés)
- Cada vez que el GPS obtiene una posición, se guarda en el celular con **fecha, coordenadas y precisión**.
- **💬 Enviar por WhatsApp**: abre el mensaje ya escrito con la última posición y un enlace a OpenStreetMap.
- **📋 Copiar texto**: por si no hay WhatsApp o querés pegarlo en un SMS.
- **📌 Punto de referencia**: guardá «donde dejé el auto» o un punto de encuentro, se pinta en el mapa y también se puede compartir o borrar.

### ℹ️ Guía de viaje (anotaciones al pasear)
- Al acercarte a un lugar aparece una **anotación flotante** sobre el mapa con datos reales básicos para el turista: qué es, datos principales y un consejo práctico.
- Ejemplo: al estar en la costanera de El Calafate aparece **«📍 Lago Argentino»** con su superficie (~5.300 km²), por qué es turquesa, qué río nace de él y cómo orientarse.
- Se puede activar o desactivar, y opcionalmente pedir **notificaciones del sistema** del celular (con permiso explícito).
- Avisa una sola vez por lugar, hasta que te alejás y volvés.

### 🗺️ Mapa y recorrido
- **7 glaciares** con foto real guardada localmente + **8 puntos de interés** con pin propio.
- **Mi recorrido**: al tocar un glaciar se suma una tarjeta con foto, tipo y dato curioso; se guarda en `localStorage`.
- **Clima en vivo de El Calafate** (Open-Meteo, sin clave) con último dato guardado para cuando no hay conexión.

### 📲 Instalable y offline
- **📲 Instalar app**: si el navegador lo permite (Android/Chrome), aparece el botón para instalarla en pantalla de inicio. En iPhone: *Compartir → Agregar a pantalla de inicio*.
- **📥 Descargar mapa offline**: baja y guarda hasta 220 baldosas de OpenStreetMap de las zonas principales (El Calafate, Perito Moreno, Puerto Bandera, El Chaltén y vista general) con barra de progreso.
- **Service Worker + Cache API**: guarda la app, fotos, iconos, Leaflet, mapa y clima.

## 🛠️ Tecnologías

| Tecnología | Para qué |
| --- | --- |
| **HTML5 / CSS3 / JavaScript (ES6)** | App sin frameworks ni compilación |
| **Leaflet 1.9.4** | Mapa (copiado en `lib/`, funciona sin conexión) |
| **OpenStreetMap** | Mapa base (*tiles*) |
| **Geolocation API** | GPS puntual y seguimiento continuo (`watchPosition`) |
| **Fórmula de Haversine** | Distancia y rumbo en línea recta, sin internet |
| **Service Worker + Cache API** | Modo sin internet y descarga de baldosas |
| **localStorage** | Recorrido, última posición, punto de referencia y clima |
| **Web App Manifest** | Instalar la app en el celular |

## 📁 Estructura del proyecto

```
perito-map/
├── index.html           ← la app (datos, mapa, GPS, guía)
├── style.css            ← estilos (diseño oscuro, responsive)
├── sw.js                ← service worker: guarda la app y baja el mapa offline
├── manifest.json        ← permite instalarla en el celular
├── img/                 ← 7 fotos reales + iconos de la app
├── lib/                 ← Leaflet copiado localmente
├── servidor-prueba.ps1  ← servidor local para probarla como si estuviera en internet
└── README.md            ← este archivo
```

## 🚀 Cómo usarla

### En el celular (recomendado)
1. Abrí https://cuutii.github.io/perito-map/ y aceptá el permiso de ubicación.
2. Tocá **📥** una vez para bajar el mapa offline.
3. Elegí un destino en **«¿A dónde querés ir?»** para ver km y dirección.
4. Activá **🎯** si querés seguimiento continuo mientras caminás o viajás.
5. Si te perdés o querés avisar dónde estuviste, usá **💬 Enviar por WhatsApp** o guardá un **📌 Punto de referencia**.
6. Opcional: **📲** para instalarla en el inicio de pantalla.

### En tu computadora
```powershell
powershell -ExecutionPolicy Bypass -File servidor-prueba.ps1
```
Abrí `http://localhost:8123`.

> El *service worker* y la geolocalización requieren `http://` o `https://`; si abrís `index.html` con doble clic (`file://`), el modo offline y el GPS pueden quedar bloqueados.

## ✏️ Personalización

- **Glaciares**: array `glaciares` en `index.html`. Cada objeto tiene `id`, `nombre`, `lat`, `lng`, `radio` (metros para la anotación de guía), `tipo`, `superficie`, `foto`, `dato`, `consejo`.
- **Lugares turísticos**: array `puntosInteres` en `index.html`, con la misma idea (`categoria` en vez de `tipo`/`superficie`).
- Si agregás una foto nueva, sumala a `ARCHIVOS` en `sw.js` para que quede disponible offline.
- Si agregás un lugar lejano, podés sumar su rectángulo a `listaBaldosasParaOffline()` en `sw.js`.

## ⚠️ Aclaraciones

- Las **coordenadas y distancias son aproximadas** y sirven de orientación: la distancia es **en línea recta**, no por camino ni tiempo de viaje. **Nunca** la uses para cruzar hielo, lagos o zonas cerradas del parque.
- La **última localización se guarda solo en tu celular** (`localStorage`): no se sube a ningún servidor. Compartirla depende de que el usuario toque el botón.
- Los **datos turísticos** son básicos y orientativos; para horarios, tarifas, cierres de senderos y datos oficiales, consultá el [Parque Nacional Los Glaciares](https://www.argentina.gob.ar/ambiente/parquesnacionales/losglaciares) o la Oficina de Turismo de El Calafate.
- El **clima** proviene de Open-Meteo y se actualiza cada 15 minutos mientras la app está abierta.
- Las baldosas descargadas respectan el uso del servidor público de OpenStreetMap (máximo 220 por descarga).

## 📸 Créditos de imágenes

Imágenes obtenidas de [Wikimedia Commons](https://commons.wikimedia.org/) y guardadas localmente en `img/`:

- **Glaciar Perito Moreno** — © [Fernando](https://commons.wikimedia.org/wiki/User:Fernando) ([archivo](https://commons.wikimedia.org/wiki/File:Perito_Moreno_Glacier_2023.jpg)). CC BY-SA 4.0.
- **Glaciar Upsala** — © [Marianocecowski](https://commons.wikimedia.org/wiki/User:Marianocecowski) (2004) ([archivo](https://commons.wikimedia.org/wiki/File:SantaCruz-Upsala-P2140135b.jpg)). CC BY-SA 3.0.
- **Glaciar Spegazzini** — © [Fernando](https://commons.wikimedia.org/wiki/User:Fernando) ([archivo](https://commons.wikimedia.org/wiki/File:Spegazzini_Glacier_2023.jpg)). CC BY-SA 4.0.
- **Glaciar Viedma** — © Osvaldo R. T. Hu ([archivo](https://commons.wikimedia.org/wiki/File:Glaciar_Viedma_01.jpg)). CC BY-SA 3.0.
- **Laguna Onelli** — © [Heretiq](https://commons.wikimedia.org/wiki/User:Heretiq) ([archivo](https://commons.wikimedia.org/wiki/File:LagunaOneli.jpg)). CC BY-SA 2.5.
- **Campo de Hielo Continental (imagen satelital)** — NASA / [Landsat 8 OLI – Visible Earth](https://landsat.visibleearth.nasa.gov/view.php?id=90464) ([archivo](https://commons.wikimedia.org/wiki/File:Sothernpatagonia_oli_2016120_2016145_2016122_lrg.jpg)). Dominio público.
- **Glaciar Dickson** — © [John Spooner](https://www.flickr.com/photos/29809546@N00) (2008) ([archivo](https://commons.wikimedia.org/wiki/File:Lago_Dickson.jpg)). CC BY 2.0.

Todas se distribuyen sin modificaciones y con la atribución indicada.

## 📄 Licencia

MIT — libre para usar, modificar y compartir.
