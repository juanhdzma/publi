<div align="center">

<img src="public/favicon.svg" width="72" alt="">

# Publi

**A static site for book summaries, essays and quotes.**

<img src="https://cdn.simpleicons.org/astro" height="14" alt=""> Astro &nbsp;·&nbsp; <img src="https://cdn.simpleicons.org/tailwindcss" height="14" alt=""> Tailwind CSS &nbsp;·&nbsp; <img src="https://cdn.simpleicons.org/typescript" height="14" alt=""> TypeScript &nbsp;·&nbsp; <img src="https://cdn.simpleicons.org/nginx" height="14" alt=""> nginx &nbsp;·&nbsp; <img src="https://cdn.simpleicons.org/docker" height="14" alt=""> Docker

[Features](#features) · [Docs](docs/ARCHITECTURE.md) · [License](LICENSE)

</div>

**The problem:** a reading blog usually drags a CMS, a database and an admin panel along just to show a few pages of text, and each of them needs upkeep.

**What Publi does:** content is plain markdown versioned in git. Astro validates every file against a schema at build time and renders static HTML, which nginx serves from a container. Publishing is adding a `.md` file and pushing to `main`.

The site UI and all content are in Spanish.

<!-- demo-video:start -->
<!-- Pending: run /brag-slim, drag brag-output/brag.mp4 (<10 MB) into a GitHub issue comment,
     paste the user-attachments URL on its own line here, then remove this comment. -->
<!-- demo-video:end -->

![Home](docs/img/home.png)

[Features](#features) · [How do I…](#how-do-i) · [Running](#running) · [Configuration](#configuration) · [Documentation](#documentation)

Screenshots use mock content.

## Features

**Home**

- Counters for books, essays and categories
- The most recent entries across both kinds
- Category chips linking to their static pages

<table><tr>
<td width="74%"><img src="docs/img/home.png" alt="Home, desktop"></td>
<td><img src="docs/img/home-mobile.png" alt="Home, mobile"></td>
</tr></table>

**Entry**

- Featured quote, body, footnotes and a quotes section
- Local images optimized by Astro
- References list at the end

![Entry](docs/img/entry.png)

**Categories**

- Every tag has a page at `/tags/<slug>/`, no JavaScript filter
- Tags on standalone quotes count too
- Slugs normalize accents (`biología` becomes `biologia`)

![Categories](docs/img/tags.png)

Also: `/quotes/` (every published quote), `/rss.xml` (entries and standalone quotes), `/sitemap-index.xml`, `/robots.txt`, a dark mode toggle and a 404 page.

## How do I…

### Publish a book or an essay

Copy a template from `src/content/_templates/` to the right folder and fill it in. The file name is the URL slug.

```sh
cp src/content/_templates/libro.md src/content/books/sapiens.md
cp src/content/_templates/ensayo.md src/content/essays/my-essay.md
```

Books go in `src/content/books/<slug>.md` and essays in `src/content/essays/<slug>.md`. Anything under `_templates/` is ignored by Astro, so templates are never published. Push to `main` to deploy.

Book frontmatter:

```markdown
---
title: "Sapiens"
author: "Yuval Noah Harari"
summary: "One line, shown in listings and in the RSS feed."
publishedAt: 2026-07-30
rating: 4               # optional, integer 1-5
tags: ["historia"]      # optional
draft: false            # optional, default false
quotes: []              # optional, see "Add quotes to an entry"
references: []          # optional, see "Add references"
---

The summary, in markdown.
```

Rules enforced by the schema in `src/lib/schemas.ts`:

- Required for a book: `title`, `author`, `summary`, `publishedAt`. Strings are trimmed and cannot be empty.
- An essay takes the same fields without `author` and `rating`. Its quotes are attributed to the site author (`SITE.author` in `src/config.ts`).
- `rating` is an integer from 1 to `MAX_RATING` (5).
- `tags` are normalized: accents and case are folded, duplicates are removed, and a tag with no letters or digits fails the build.
- A missing or invalid field fails the build with exit code 1, naming the file and the field, so a malformed `.md` never reaches production.
- `draft: true` removes the entry from listings, routes, tag pages, the feed and `/quotes/`.
- A `publishedAt` in the future keeps the entry unpublished until that day. The comparison is by UTC date and today counts as published. The date only takes effect at build time, so the site must be rebuilt (push, or re-run the workflow) on or after that day.
- Lists sort newest first, then by title, then by slug.

### Add images to an entry

Use a local image next to the markdown file. Give the entry its own folder, `src/content/books/<slug>/index.md`, and put the image beside it:

```markdown
![Alt text is required](./cover.png)
```

Astro optimizes the image at build time. External image URLs are not supported.

### Add quotes to an entry

A `quotes` list in the frontmatter of a book or essay. Every quote also appears in `/quotes/`.

```yaml
quotes:
  - text: "The quote shown large above the body."
    page: "cap. 2"        # optional
    featured: true        # optional, one per entry
  - text: "Another quote."
    source: "Other author"  # optional; defaults to the entry author
  - text: "A quote from an unknown author."
    source: null          # shown as "Desconocido"
  - text: "A quote that stays only in the entry."
    publish: false        # optional, default true; false keeps it out of /quotes/
```

- `featured: true` renders the quote large between the header and the body. Mark one per entry; the rest go in a section at the end.
- `source` is who said the phrase. It is only needed when the phrase is not from the entry author, for example a third party quoted in your own essay.
- `source` omitted means the quote inherits the entry author (the site author in an essay). `source: null` means unknown author and renders as `Desconocido`. The code compares against `undefined`, so the two cases are different.
- The attribution line is shown only when `source` is set (`showAttribution`); an inherited author is not repeated under the quote.
- The text `Desconocido` lives in one constant, `UNKNOWN_AUTHOR` in `src/config.ts`.
- `publish: false` leaves the quote visible in its entry but out of `/quotes/`.
- A quote inherits the tags and publish date of its entry.
- Blockquotes in the body are plain markdown and never enter `/quotes/`.

Two other ways to quote inside the body:

```markdown
> The quoted text.
>
> <cite>Author, Work</cite>

A claim that needs nuance.[^1]

[^1]: The nuance.
```

The `<cite>` is optional and adds the dash itself. Footnotes use GFM syntax and number and link themselves.

### Add references

A `references` list at the end of the entry. Only `title` is required.

```yaml
references:
  - title: "Thinking, Fast and Slow"
    author: "Daniel Kahneman"   # optional
    year: "2011"                # optional
    url: "https://..."          # optional, http or https; makes the title a link
    note: "Why it matters"      # optional
```

### Add a standalone quote

For phrases that do not come from any entry on the site. Add an item to `src/content/quotes.yml` (template: `src/content/_templates/cita.yml`). It appears in `/quotes/` and on the page of each of its tags.

```yaml
- id: dijkstra-simplicidad          # required, unique within the file
  text: "Simplicity is prerequisite for reliability."
  author: "Edsger W. Dijkstra"      # optional; absent or null shows "Desconocido"
  work: "EWD498"                    # optional, the work it comes from
  url: "https://..."                # optional, makes the work an external link
  publishedAt: 2026-07-31           # required
  tags: ["software"]                # optional
  draft: false                      # optional, default false
```

In `quotes.yml` the field is `work` (the work it comes from). In an entry's frontmatter the field is `source` (who said it). They are different on purpose.

Published standalone quotes are also in the RSS feed, linking to `/quotes/#<id>`. A tag that exists only on quotes still gets its own page.

## Running

| I want to… | Run |
|---|---|
| Try it | `docker build -t publi --build-arg SITE_URL=http://localhost:8002 . && docker run -d -p 8002:80 publi` |
| Work on the site | `npm install && npm run dev` (Node 22.23.4 or later; http://localhost:4321) |
| Check types and run tests | `npm run check && npm test` |
| Deploy | Push to `main`; details in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |

## Configuration

There is no `.env` file. The only variable is `SITE_URL`.

```bash
SITE_URL=https://example.com   # Absolute URL baked into og:image, canonical links, sitemap, RSS and robots.txt.
```

- `npm run dev` and `npm run build` fall back to `http://localhost:4321` when it is unset.
- The Docker build fails when it is empty. Pass it with `--build-arg SITE_URL=...`.
- In CI it comes from the GitHub repository variable `SITE_URL`.

Site name, author, locale and the unknown-author label live in `src/config.ts`; all UI strings live in `src/lib/copy.ts`.

## Documentation

| Doc | Read it when |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | You want to know how it works and why it's built this way |
| [Deployment](docs/DEPLOYMENT.md) | You're running it on a server or upgrading |
| [Development](docs/DEVELOPMENT.md) | You're changing code: setup, tests, conventions |

---

AGPL-3.0 · [LICENSE](LICENSE)
