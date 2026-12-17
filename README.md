# Lector PDF IA · Landing

La página pública de [Lector PDF IA](https://github.com/jsagudelodev/lector-ia-backend): qué hace, cómo
funciona, el catálogo de plantillas, los planes y cómo pedir una prueba.

Angular 21 (standalone, signals, OnPush), en la misma versión que el
[panel](https://github.com/proyectosjsdev/lector-ia-frontend). Se **prerenderiza** al compilar
(`outputMode: "static"`): el resultado es HTML estático, que los buscadores leen completo y que se
publica en cualquier hosting de archivos, sin servidor.

## Uso

```bash
npm install
npm start          # desarrollo en http://localhost:4200
npm run build      # compila y prerenderiza en dist/lector-ia-landing/browser
npm test           # pruebas (Vitest)
```

## Cómo está organizado

```
src/
├── styles.scss                 # tokens del diseño (colores, espacios, tipografía) y bloques compartidos
├── index.html                  # metadatos para buscadores y redes
└── app/
    ├── app.ts                  # arma la página con las secciones, en orden
    ├── configuracion/sitio.ts  # correo, URL del panel y de la API: todo lo provisional, en un lugar
    ├── compartido/revelar.ts   # la aparición al hacer scroll
    └── secciones/              # una carpeta por sección de la página
```

**El contenido sale de lo que el producto hace hoy** (`docs/FUNCIONALIDADES.md` del backend). Si una
funcionalidad cambia allá, se revisa aquí: la página no debe prometer nada que el servicio no haga.

## Pendiente antes de publicar

En `src/app/configuracion/sitio.ts`:

- **`urlSitio`**: hoy es `https://lector-ia-landing.pages.dev`. La usan la imagen para redes y la URL
  canónica, y **también está escrita en `public/robots.txt` y `public/sitemap.xml`**: cambiarla en los tres.
- **`correoContacto`**: hoy es `jsagudelodev@gmail.com` (provisional hasta tener un correo del dominio propio). Es a donde llegan las solicitudes de prueba.
- **`urlPanel`** y **`urlDocumentacion`**: hoy son `#`.
- **`urlApi`**: la que aparece en los ejemplos de código.

Y los **precios de los planes**, que dicen «A consultar» hasta que se decidan (BL-47 del backend).

## Medición

Lighthouse sobre la versión compilada (2026-09-29): celular 89 · 100 · 100 · 100 y escritorio
99 · 100 · 100 · 100 (rendimiento, accesibilidad, buenas prácticas y SEO). Lo que falta en celular es
compresión y caché, que pone el hosting, no el sitio.
