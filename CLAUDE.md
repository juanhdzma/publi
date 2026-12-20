# Publi — guía para Claude Code

Sitio estático de resúmenes de libros, ensayos y citas. Astro 7 + Tailwind v4, servido por
nginx en un container. Publicar es agregar un `.md` al repo.

Ver `README.md` para el frontmatter de cada colección.

---

## Entorno

**`node` sale de miniconda (v20) y tapa al de Homebrew (v26).** Astro 7 pide Node 22+, así
que todo comando npm/npx/node hay que prefijarlo:

```sh
export PATH="/opt/homebrew/bin:$PATH"
```

Sin eso falla con `Node.js v20.17.0 is out-of-date and unsupported!`.

---

## Verificar cambios

```sh
npm run check                  # tipos — NO compila CSS
npm run build                  # lo único que valida Tailwind
docker rm -f publi; docker build -t publi --build-arg SITE_URL=http://localhost:8002 . \
  && docker run -d --name publi -p 8002:80 publi   # → localhost:8002
```

`docker-compose.yml` no publica puertos: en el server el acceso es por la red de Docker vía
reverse proxy, contra `publi:80`. El `8002` solo existe en el `docker run` local; no hay
override de Compose a propósito, para que ningún puerto pueda viajar al server.

Los headers de seguridad y el cache viven a nivel `server` en `docker/nginx.conf`. Un `location`
que declare su propio `add_header` pierde los del `server`: si agregas uno, no le pongas
`add_header` o repite los tres. Se verifica así:

```sh
curl -sI http://localhost:8002/_astro/<hash>.css | grep -i x-frame
```

El HTML sale con `expires -1` (`Cache-Control: no-cache`) a propósito: es lo único que no puede cachearse,
porque referencia los `/_astro/` hasheados y un deploy nuevo los renombra.

**`npm run check` no alcanza si tocas `src/styles/`.** Las directivas inválidas de Tailwind
solo aparecen en `build`. Ya pasó dos veces: `check` daba 0 errores y `build` fallaba.

El container tiene healthcheck. Esperar a que resuelva antes de dar algo por bueno:

```sh
until [ "$(docker inspect publi --format '{{.State.Health.Status}}')" != "starting" ]; do sleep 2; done
```

**Al comparar contra lo que se ve en el browser, forzar recarga.** El HTML recién ahora sale
con `no-cache`; las copias que el browser guardó antes siguen ahí hasta que revalide, y un
render viejo se confunde fácil con un bug. Ya pasó: una captura mostraba un layout que el
container no estaba sirviendo. `curl` no miente, el browser sí.

---

## Estilos: todo en `src/styles/`

**Regla dura: las páginas y componentes no llevan utilities de tipografía ni de color.**
Solo layout (grid, flex, gaps, márgenes) más las clases del sistema definidas en
`src/styles/` bajo `@layer components` (`global.css` solo importa: `theme.css`, `base.css`,
`components/*.css`; ninguno pasa de 300 líneas).

El motivo es concreto: cuando los estilos estaban repartidos como utilities en cada `.astro`,
un rediseño dejó `/tags/` atrás con el diseño viejo porque había que acordarse de tocarla.
Si agregas una variante nueva, va al `@layer components`, no al markup.

Los tokens de color y tipografía están en `@theme`: `ink`, `ink-muted`, `paper`, `line`,
`accent`, cada uno con variante `-dark`.

### Dos límites de Tailwind v4 que el build encuentra y el check no

1. **`group` no se puede usar en `@apply`** — es una clase marcadora, no una utility. No hace
   falta: como el CSS de componente es propio, la relación de hover se escribe con el
   selector padre.

   ```css
   .entry:hover .entry-link { @apply underline decoration-accent/60; }
   ```

2. **`@apply` no acepta clases de componente propias.** No se puede `@apply chip` desde otra
   regla. Componer en el markup (`class="chip chip-md"`) o compartir declaración con una
   lista de selectores.

---

## Contenido

Tres colecciones en `src/content.config.ts`, todas con schema Zod:

- `books` — resúmenes, con `author` y `rating`
- `essays` — ensayos propios
- `quotes` — citas sueltas en `src/content/quotes.yml`, una lista con `id` por cita, sin
  entrada detrás. Mientras alguna colección esté vacía, `astro build` avisa "collection X is
  empty": es esperado.

`src/content/_templates/` son las plantillas de publicación. Astro ignora todo lo que empieza
con `_`, así que no se buildean. Si cambia un schema, actualizar la plantilla que toque.

`src/lib/content.ts` centraliza las queries: filtrado de `draft`, orden por fecha, tags,
citas y reading time. **Las páginas no llaman `getCollection` directo**: `ContentItem.entry`
trae la entrada cruda para `render()`.

La atribución de una cita se infiere: por defecto el autor del libro, o el del sitio en un
ensayo. `source` solo se usa cuando la frase es de un tercero. En `quotes.yml` la obra es
`work` y `source` no existe.

**Reglas de atribución y publicación de citas:**

- **`source: null` = autor desconocido.** Distinto de `source` ausente, que hereda el autor
  de la entrada: la lógica compara con `=== undefined`, no con `??`, y el schema es
  `.nullable().optional()`. En `quotes.yml`, `author` pasa a opcional y ausente o `null`
  significa lo mismo.
- **El texto de `null` vive en un solo lugar**: una constante en `src/config.ts` (valor
  `Desconocido`). Solo `src/lib/quotes.ts` lo importa; no hardcodear el texto.
- **`publish: false` en una cita del frontmatter la deja solo dentro de la entrada**, fuera
  de `/quotes/`. Por defecto se publica.
- **Los blockquotes del cuerpo no entran a `/quotes/`.** Solo las citas del frontmatter y
  las de `quotes.yml`.
- **Sin campo `lang`.** Todo el contenido y la interfaz van en español.

La lógica de atribución está en `src/lib/attribution.ts` (`npm test`, con `node --test`; toda `src/lib` salvo `content.ts` está libre de `astro:content` para poder probarse).

`getAllTags()` recorre entradas **y** citas sueltas y devuelve `entries` y `quotes` por
separado, más `items` y `quoteItems` ya agrupados por tag. El chip del home muestra `entries`
(lo que hay en la lista de la categoría); el total con citas es `tagTotal(tag)`.

Los textos de UI viven en `src/lib/copy.ts`. Las imágenes de un libro o ensayo son locales, van
junto al `.md` (`books/<slug>/index.md` + la imagen al lado) y Astro las optimiza.

Si agregas un campo al schema, actualiza también el README — es la referencia de publicación.

---

## Tipografía

Dos familias self-hosted vía `@fontsource-variable`: **Crimson Pro** (serif) e **Inter**
(sans). Se importan las variantes `wght`, no las `opsz` — la mitad de KB y el eje óptico no
se usa.

**`src/styles/fonts.css` es el CSS de fontsource recortado a mano** a `latin` y `latin-ext`
(8 `@font-face` en vez de 20). Ya no hay script ni chequeo en CI: si se actualiza
fontsource y cambian los `unicode-range`, hay que rehacer el recorte.

**Cambiar una font toca tres lugares**: `fonts.css`, el `@theme` de `theme.css` y el
`import` del preload en `BaseLayout.astro`. Tocar solo el último deja precargando la font
anterior, y no falla el build ni el check.

---

## Íconos

`public/favicon.svg` es la fuente de `favicon.ico`, `apple-touch-icon.png` y `og.png`. Ya
no hay script que los regenere: si cambia el logo, rehacer los tres a mano (180×180 y
1200×630).

El PNG de Apple se aplana sin canal alpha a propósito: iOS rellena cualquier
transparencia con blanco o negro por su cuenta, y el ícono queda con un borde que no
corresponde.

`og.png` es la preview al compartir el link. Su URL en el `<head>` tiene que ser absoluta
—las redes no resuelven rutas relativas— y sale de `Astro.site`, o sea de `SITE_URL`.

---

## Convenciones

- **Código en inglés** (archivos, variables, funciones, slugs de rutas). **Contenido en
  español.**
- **Cero comentarios** salvo que expliquen un porqué no obvio. Los que hay marcan cosas como
  el `scroll-margin-top` por el header sticky.
- Commits en **Conventional Commits**, cuerpo en español explicando el porqué, no el qué.
- **Todo va directo a `main`.** Sin feature branches ni PRs: es repo de una persona y el
  deploy sale de un push a `main`. Un pedido de "commits separados" son varios commits en
  `main`, no una rama.
- **Commitear sí, pushear solo si lo piden.** El push a `main` dispara build de imagen y
  deploy a Portainer.
- Los slugs de tags normalizan acentos (`biología` → `biologia`) vía `slugifyTag`.

---

## Trampas conocidas

- **`astro check` reporta 0 hints ahora.** Si aparece uno, suele ser una API de zod 4
  deprecada (`z.string().url()` → `z.url()`).
- **Los chips de categoría son links a `/tags/<slug>/`, sin JS.** El filtro del home corría en
  el cliente y se sacó: filtrar es navegar a una página estática.
- **Las entradas con `publishedAt` posterior a hoy no se publican** (fechas YYYY-MM-DD en UTC;
  el día de hoy ya cuenta). El sitio es estático: una entrada programada sale en el primer
  build posterior a su fecha.
- **El link del RSS a una cita suelta va absoluto** (`/quotes/#id`): con `trailingSlash` y link
  relativo `@astrojs/rss` lo convertía en `/quotes/#id/`.
- **El CSP es un `<meta>` que genera Astro (`security.csp`)** con los hashes de los scripts.
  Los `<script is:inline>` no los procesa Astro: `astro.config.mjs` los lee de `src/**/*.astro`
  y los suma a mano. Si un inline lleva `{expr}`, el hash calculado del fuente no coincide.
- **`SITE_URL` es obligatorio al buildear la imagen**: el Dockerfile falla si viene vacío.
  `npm run build` local sigue con el default `http://localhost:4321`.
- **`/quotes/` es multicol (`columns-2`), no grid.** Ahí el margen inferior del último
  elemento de una columna se arrastra al tope de la siguiente y la desalinea, así que el
  separador de `.quote` es `pb-10` y no `mb-10`. Vale para cualquier hijo que se agregue a
  ese contenedor: espaciar con padding.
- **Los headings salen por prop, no fijos.** `ContentCard` y `ContentRow` reciben `level`
  porque cuelgan de encabezados distintos según la página. Si los pones fijos, alguna página
  salta de `h1` a `h3`.
- El **color de la barra del browser** vive en `THEME_COLOR` (`src/config.ts`) y viaja al
  cliente en los `data-light` / `data-dark` del `<meta name="theme-color">`. El toggle lee de
  ahí: no hardcodear los hex en el script. `src/lib/theme.test.ts` falla si difieren del
  `--color-paper` de `theme.css` (el CSS está en oklch, no se puede leer desde TS).
- `dist/` local se desactualiza si corres `check` pero no `build`. Al comparar HTML servido
  contra `dist/`, buildear primero.

---

## Documentación de Astro

https://docs.astro.build — en particular
[content collections](https://docs.astro.build/en/guides/content-collections/),
[routing](https://docs.astro.build/en/guides/routing/) y
[styling](https://docs.astro.build/en/guides/styling/).
