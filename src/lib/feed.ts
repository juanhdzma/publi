import { KINDS } from './kinds.ts';
import { ROUTES } from '../config.ts';
import type { ContentItem } from './items.ts';
import type { Quote } from './quotes.ts';

const QUOTE_TITLE_MAX = 80;

export function quoteTitle(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= QUOTE_TITLE_MAX) return flat;
  const cut = flat.slice(0, QUOTE_TITLE_MAX);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : QUOTE_TITLE_MAX)}…`;
}

export function buildFeedItems(items: ContentItem[], quotes: Quote[], site: URL) {
  const entries = items.map((item) => ({
    title: item.author ? `${item.title} — ${item.author}` : item.title,
    description: item.summary,
    pubDate: item.publishedAt,
    link: item.href,
    categories: [KINDS[item.kind].label, ...item.tags],
  }));

  const loose = quotes
    .filter((quote) => quote.standalone && quote.publish && quote.id)
    .map((quote) => ({
      title: `${quoteTitle(quote.text)} — ${quote.attribution}`,
      description: quote.text,
      pubDate: quote.publishedAt,
      link: new URL(`${ROUTES.quotes}#${quote.id}`, site).href,
      categories: ['Cita', ...quote.tags],
    }));

  return [...entries, ...loose].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}
