# TEC360 · El rumbo — pitch narrativo

Presentación tipo keynote (13 escenas) para presentar el concepto de storytelling del lanzamiento de TEC360.
Es un sitio estático en HTML, CSS y JS vanilla con ES modules. No tiene frameworks ni paso de build y se publica en **Cloudflare Workers (Static Assets)**.

> **Confidencial hasta el lanzamiento.** Protege el sitio con Cloudflare Access (ver abajo) antes de compartir la URL.

## Estructura

```
public/
  index.html          entrada
  css/styles.css      look & feel (variables en :root)
  js/config.js        ← TODOS los textos, hitos, islas, estadísticas y tiempos
  js/stars.js         universo de estrellas (canvas)
  js/deck.js          motor: slides, builds, navegación, URL, fullscreen
  js/scenes.js        animaciones de cada escena
  assets/fonts/       Outfit autohospedada (OFL)
  assets/img/         personajes (placeholders SVG)
  _headers            caché y no-index
wrangler.jsonc
```

## Editar contenido

Todo el texto vive en `public/js/config.js`:
- `quotes`: **solo** las citas verificadas de Don Eugenio. No agregues otras sin verificarlas.
- `config.origen.tunel.hitos`: hitos de la línea del tiempo (año, texto y `foto` opcional en WebP/JPG). **Verifica fechas y textos con Comunicación Institucional.**
- `config.exploracion.islas`: nombres e íconos de las islas (son placeholders).
- `config.timing`: velocidad de la máquina de escribir, duración de los hitos, etc.

Para cambiar las ilustraciones, reemplaza los SVG de `public/assets/img/` por los oficiales: usa los mismos nombres o cambia la ruta en `config.js`. Usa SVG o WebP.

## Presentar

| Acción | Tecla |
|---|---|
| Avanzar (build o slide) | → · ↓ · Espacio · AvPág · Enter · clic en la mitad derecha · swipe ← |
| Regresar | ← · ↑ · RePág · clic en la mitad izquierda · swipe → |
| Pantalla completa | F o el botón de arriba a la derecha |
| Pantalla negra | B o . (punto) |
| Primera / última | Inicio / Fin |
| Ayuda | ? |

- La portada empieza en negro y la animación arranca con el **primer avance** (clic, → o el clicker).
- Los clickers de presentación (PageUp/PageDown) funcionan sin configurar nada.
- Si hay una animación larga en curso (máquina de escribir, túnel, revelación), el primer avance la **completa** y el siguiente continúa.
- **Deep linking:** la URL refleja la escena (`/#/revelacion`). También acepta números (`/#/8`) y un build (`/#/8/3`).
- Los controles y el cursor se desvanecen después de 2.6 s sin mover el mouse.
- Respeta `prefers-reduced-motion`: en ese modo solo hay fundidos.

## Desarrollo local

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:8787.

## Deploy

```bash
npx wrangler login
```

```bash
npm run deploy
```

Al terminar, Wrangler muestra la URL `https://tec360-storytelling.<tu-subdominio>.workers.dev`.

En CI o en una máquina sin navegador, en lugar de `wrangler login` define `CLOUDFLARE_API_TOKEN` (un token con permiso *Workers Scripts: Edit*) y `CLOUDFLARE_ACCOUNT_ID`.

### Redeployar
Edita lo que necesites y vuelve a correr `npm run deploy`. `index.html`, CSS y JS se sirven con `no-cache`, así que los cambios se ven en cuanto recargas. Las fuentes e imágenes llevan caché de un año: **si reemplazas una imagen, cámbiale el nombre** (por ejemplo `mascota-v2.svg`) y actualiza la ruta en `config.js`.

### Dominio propio
1. El dominio debe estar en la misma cuenta de Cloudflare (zona activa).
2. En Cloudflare, ve a *Workers & Pages → tec360-storytelling → Settings → Domains & Routes → Add → Custom domain* y escribe, por ejemplo, `rumbo.tudominio.mx`. Cloudflare crea el DNS y el certificado.
3. Otra opción es agregarlo en `wrangler.jsonc`:
   ```jsonc
   "routes": [{ "pattern": "rumbo.tudominio.mx", "custom_domain": true }]
   ```
   y redeployar.

### Proteger con Cloudflare Access (solo correos @tec.mx)
1. En el panel de Cloudflare, abre **Zero Trust → Access → Applications → Add an application → Self-hosted**.
2. En *Application domain*, pon el dominio del sitio: el dominio propio o `tec360-storytelling.<subdominio>.workers.dev`.
   - Para el `workers.dev` también puedes ir a *Workers & Pages → tec360-storytelling → Settings → Domains & Routes* y activar **Cloudflare Access** en la fila de `workers.dev`.
3. Crea una política con **Action: Allow** e **Include → Emails ending in → `@tec.mx`**.
4. Método de login: *One-time PIN* (llega un código al correo) o el IdP institucional si ya está conectado a Zero Trust.
5. Guarda y prueba en una ventana de incógnito: debe pedir correo y código antes de mostrar la presentación.
6. Si usas dominio propio, desactiva la ruta `workers.dev` (*Settings → Domains & Routes → workers.dev → Disable*) para que no quede una puerta sin proteger.

## Créditos
- Tipografía Outfit, © The Outfit Project Authors, SIL Open Font License (`public/assets/fonts/OFL.txt`).
- Las ilustraciones son placeholders vectoriales. La de Don Eugenio es una silueta respetuosa sin rasgos, mientras llega la ilustración oficial.
- Fotos de los hitos del túnel (`public/assets/img/hitos/`), tomadas de publicaciones oficiales del Tec. Antes del evento, confirma su uso con Comunicación Institucional:
  - 1989, SEIS: Observatory, Institute for the Future of Education (Archivo VideoTEC). https://observatory.tec.mx/edu-news/innovative-teaching-35-years-of-digital-education-at-tec-de-monterrey/
  - 1996, Universidad Virtual: CONECTA. https://conecta.tec.mx/es/noticias/nacional/institucion/20-avances-educativos-y-tecnologicos-en-80-anos-del-tec-de-monterrey
  - 2000, maestrías en línea: CONECTA (imagen ilustrativa). https://conecta.tec.mx/en/news/national/institution/satellite-vr-30-years-digital-experiences-tec
  - 2002 y 2022, Tecmilenio: CONECTA (fotos de Tecmilenio y Eric Ramírez). https://conecta.tec.mx/es/noticias/nacional/educacion/20-aniversario-asi-ha-evolucionado-tecmilenio-en-su-historia
  - 2026, TEC360: logo (todavía no hay foto pública).

## Deploy alterno (Worker embebido)
Úsalo solo si la subida de *assets* falla, por ejemplo desde una sesión de Claude en la nube, donde el proxy reemplaza el permiso temporal de la subida. `scripts/build-embedded-worker.py` mete todo `public/` dentro de un solo `worker.js` con los mismos encabezados que `_headers`. Se publica en el mismo Worker (`tec360-storytelling`) y en la misma URL:

```bash
python3 scripts/build-embedded-worker.py public /tmp/tec360-build
cd /tmp/tec360-build && printf '{ "name": "tec360-storytelling", "main": "worker.js", "compatibility_date": "2026-12-07", "workers_dev": true }' > wrangler.jsonc && npx wrangler deploy
```
