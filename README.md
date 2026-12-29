# Portfolio de Lucas Sosa

Portfolio de Lucas Sosa sobre soluciones tecnológicas a medida, con proyectos de desarrollo web, automatización y análisis de datos.
La base del sitio sigue siendo HTML, CSS y JavaScript; React se usa como isla
para la introducción y la galería de proyectos.

`index.html` es el único documento de entrada. Vite lo compone en desarrollo y
en el build reemplazando las directivas `@include` por los fragmentos de
`templates/`; el navegador recibe un HTML completo, sin requests adicionales
para construir las secciones.

## Desarrollo local

```bash
npm install
npm run dev
```

Build de producción:

```bash
npm run build
npm run preview
```

Vite genera el sitio desplegable en `dist/`. En producción usa la base
`/portfolio-v2/` para que los recursos resuelvan correctamente en GitHub Pages.
El workflow de GitHub Actions publica únicamente ese directorio después de
ejecutar los tests y el build en cada push a `main`.

## Arquitectura visual

- `index.html`: shell del documento, metadatos, orden de secciones y scripts.
- `templates/`: un fragmento HTML por sección estática, desde navbar hasta
  footer. Cada archivo conserva el `id` público usado por navegación y scripts.
- `vite.config.js`: composición build-time de los fragmentos y recarga completa
  al editarlos durante desarrollo.
- `src/components/portfolio-intro/`: supernova LS de tres segundos con apertura
  circular sobre la página. Se reproduce una vez por sesión. Usá `?intro=1`
  para repetirla o `?intro=0` para omitirla. Respeta el movimiento reducido.
- `src/components/projects/ProjectsSection.jsx`: estructura semántica y acciones
  de la galería de proyectos.
- `src/components/projects/projects-gallery.css`: composición editorial,
  responsive, temas y movimiento progresivo de la galería.
- `src/components/ProjectDetailsDialog.jsx`: detalle accesible de cada caso.
- `src/data/projects.js`: única fuente de contenido real de los proyectos.

## Principios

- Contenido y navegación disponibles sin WebGL.
- Scroll vertical natural, sin scroll artificial ni captura de `wheel`.
- Imágenes reales, enlaces reales y estructura semántica para SEO y teclado.
- Diseño responsive con soporte para tema claro y `prefers-reduced-motion`.
- La introducción usa la escena de fondo existente y se puede saltar con un
  clic, una tecla o al desplazarse.

## Validación

```bash
npm test
npm run build
git diff --check
```

También se debe comprobar el recorrido completo, enlaces, teclado, diálogo de
detalle, responsive, tema claro/oscuro y ausencia de overflow horizontal.

La prueba de navegación real se ejecuta contra la vista previa local después
del build, con `node --test tests/navbar.browser.mjs`. Requiere una instalación
existente de Playwright y Chrome: `PLAYWRIGHT_MODULE_PATH` permite indicar la
ruta del módulo externo, sin agregar dependencias al portfolio. Opcionalmente,
`BROWSER_CHANNEL` selecciona otro navegador instalado y `PORTFOLIO_TEST_URL`
cambia la URL de la vista previa. Comprueba los tres tamaños, enlaces accesibles,
activación por teclado y alineación del logo con portada y Contacto.
