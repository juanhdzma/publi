import { readingMinutes } from './format.ts';
import { kindPath, type Kind } from './kinds.ts';
import { slugifyTag } from './tags.ts';
import { entryQuote, type Quote } from './quotes.ts';
import type { EntryData, Reference } from './schemas.ts';

export type EntryLike = { id: string; body?: string; data: EntryData };

export type ContentItem<E = unknown> = {
  kind: Kind;
  slug: string;
  href: string;
  title: string;
  summary: string;
  publishedAt: Date;
  tags: string[];
  tagSlugs: string[];
  readingMinutes: number;
  quotes: Quote[];
  featuredQuote?: Quote;
  otherQuotes: Quote[];
  references: Reference[];
  author?: string;
  rating?: number;
  entry: E;
};

export const byNewest = (a: { publishedAt: Date }, b: { publishedAt: Date }) =>
  b.publishedAt.valueOf() - a.publishedAt.valueOf();

export function toContentItem<E extends EntryLike>(kind: Kind, entry: E): ContentItem<E> {
  const { data } = entry;
  const slug = entry.id;
  const href = `${kindPath(kind)}${slug}/`;
  const author = 'author' in data ? data.author : undefined;
  const rating = 'rating' in data ? data.rating : undefined;

  const quotes = data.quotes.map((quote) =>
    entryQuote(quote, { kind, href, title: data.title, author, publishedAt: data.publishedAt, tags: data.tags }),
  );
  const featuredQuote = quotes.find((quote) => quote.featured);

  return {
    kind,
    slug,
    href,
    title: data.title,
    summary: data.summary,
    publishedAt: data.publishedAt,
    tags: data.tags,
    tagSlugs: data.tags.map(slugifyTag),
    readingMinutes: readingMinutes(entry.body),
    quotes,
    featuredQuote,
    otherQuotes: quotes.filter((quote) => quote !== featuredQuote),
    references: data.references,
    author,
    rating,
    entry,
  };
}
