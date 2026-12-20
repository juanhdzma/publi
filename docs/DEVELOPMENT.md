# Development

## Prerequisites

- Node 22.23.4 or later (`engines` in `package.json`; CI and the Docker image use Node 26). A Node older than 22 fails with `Node.js ... is out-of-date and unsupported`. If your shell resolves an older `node` first, put the right one on `PATH` before running npm.
- Docker, only to verify against nginx.

## Commands

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # astro check (types); does not compile CSS
npm test          # node --test src/lib/*.test.ts
npm run build     # builds dist/; the only step that validates Tailwind
npm run preview   # serves dist/
```

Run `npm run build` after touching anything in `src/styles/`: invalid Tailwind directives show up only there.

`astro build` warns `collection "quotes" does not exist or is empty` while `quotes.yml` has no items. That is expected.

## Tests

`npm test` runs the suites in `src/lib/` with Node's built-in runner: schemas, attribution, tags, publication dates, feed, home data, formatting, copy and theme color sync. CI runs `npm run check` and `npm test` before building the image.

## Verifying against nginx

```sh
docker build -t publi --build-arg SITE_URL=http://localhost:8002 . \
  && docker run -d --name publi -p 8002:8080 publi
curl -sI http://localhost:8002/ | grep -i cache-control
```

Browsers keep old copies of HTML until they revalidate; use `curl` or a forced reload when comparing against what the container serves.

## Conventions

- Code, file names and route slugs in English; content and UI in Spanish.
- Styles live in `src/styles/` (`theme.css`, `base.css`, `components/*.css`). Pages and components carry layout utilities only (grid, flex, gaps, margins) plus the component classes. Colors and type are tokens in `@theme`: `ink`, `ink-muted`, `paper`, `line`, `accent`, each with a `-dark` variant.
- UI strings go in `src/lib/copy.ts`; the unknown-author label in `src/config.ts`.
- Pages call the functions in `src/lib/content.ts`, not `getCollection`.
- Headings are passed as a `level` prop to `ContentCard` and `ContentRow` so pages do not skip heading levels.
- Commits follow Conventional Commits; work goes straight to `main`.
- Changing a schema means updating the matching template in `src/content/_templates/` and the publishing section of the README.

## Fonts

Two families, self-hosted through `@fontsource-variable` using the `wght` variants: Crimson Pro (titles and quotes) and Inter (body and navigation). `src/styles/fonts.css` is fontsource's CSS trimmed by hand to `latin` and `latin-ext`. Changing a font touches three places: `fonts.css`, the `@theme` in `src/styles/theme.css`, and the preload import in `src/layouts/BaseLayout.astro`.

## Icons

`public/favicon.svg` is the source of `favicon.ico`, `apple-touch-icon.png` (180x180, flattened without alpha so iOS does not add a background) and `og.png` (1200x630, the share preview). When the logo changes, regenerate the three by hand. The `og.png` URL in `<head>` is absolute and derives from `SITE_URL`.
