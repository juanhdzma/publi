import { SITE, UNKNOWN_AUTHOR } from '../config.ts';
import { resolveAttribution } from './attribution.ts';
import { plural } from './format.ts';
import type { Kind } from './kinds.ts';
import type { EntryQuote, StandaloneQuoteData } from './schemas.ts';

export type Quote = {
  /** Solo las citas sueltas: es el id de quotes.yml. */
  id?: string;
  text: string;
  page?: string;
  featured: boolean;
  /** false: la cita se queda en su entrada y no sale en /quotes/. */
  publish: boolean;
  publishedAt: Date;
  /** Quién dijo la frase. Por defecto el autor del libro, o el del ensayo. */
  attribution: string;
  /** true cuando la cita nombra a su autor (source definido, incluso null); false cuando hereda el de la entrada. */
  showAttribution: boolean;
  /** De dónde salió: la entrada que la contiene, o la obra en una cita suelta. */
  origin?: string;
  originHref?: string;
  /** true cuando originHref apunta fuera del sitio. */
  external?: boolean;
  kind?: Kind;
  /** true en las citas de quotes.yml, que no pertenecen a ninguna entrada. */
  standalone: boolean;
  tags: string[];
};

export type QuoteStats = {
  total: number;
  authors: number;
  standalone: number;
  summary: string;
};

type QuoteOrigin = {
  kind: Kind;
  href: string;
  title: string;
  author?: string;
  publishedAt: Date;
  tags: string[];
};

export function entryQuote(quote: EntryQuote, origin: QuoteOrigin): Quote {
  return {
    text: quote.text,
    page: quote.page,
    featured: quote.featured,
    publish: quote.publish,
    publishedAt: origin.publishedAt,
    attribution: resolveAttribution(quote.source, origin.author ?? SITE.author, UNKNOWN_AUTHOR),
    showAttribution: quote.source !== undefined,
    origin: origin.title,
    originHref: origin.href,
    kind: origin.kind,
    standalone: false,
    tags: origin.tags,
  };
}

export function standaloneQuote(data: StandaloneQuoteData, id: string): Quote {
  return {
    id,
    text: data.text,
    featured: false,
    publish: true,
    publishedAt: data.publishedAt,
    attribution: data.author ?? UNKNOWN_AUTHOR,
    showAttribution: true,
    origin: data.work,
    originHref: data.url,
    external: Boolean(data.url),
    standalone: true,
    tags: data.tags,
  };
}

export function quoteStats(quotes: Quote[]): QuoteStats {
  const total = quotes.length;
  const authors = new Set(quotes.map((quote) => quote.attribution)).size;
  const standalone = quotes.filter((quote) => quote.standalone).length;

  const summary =
    total === 0
      ? 'Todavía no hay citas.'
      : `${plural(total, 'frase', 'frases')} de ${plural(authors, 'autor', 'autores')}. ${plural(standalone, 'suelta', 'sueltas')}, el resto salió de los libros y ensayos del sitio.`;

  return { total, authors, standalone, summary };
}
