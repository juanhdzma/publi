import { getCollection, type CollectionEntry } from 'astro:content';
import { buildHomeData } from './home.ts';
import { byNewest, toContentItem, type ContentItem as Item } from './items.ts';
import type { Kind } from './kinds.ts';
import { quoteStats, standaloneQuote, type Quote } from './quotes.ts';
import { buildTagGroups } from './tags.ts';

export type ContentItem = Item<CollectionEntry<Kind>>;
export type { Quote } from './quotes.ts';
export type { TagSummary } from './tags.ts';

const notDraft = ({ data }: { data: { draft: boolean } }) => !data.draft;

const loadEntries = {
  books: () => getCollection('books', notDraft),
  essays: () => getCollection('essays', notDraft),
};

export async function getPublished(kind: Kind): Promise<ContentItem[]> {
  const entries: CollectionEntry<Kind>[] = await loadEntries[kind]();
  return entries.map((entry) => toContentItem(kind, entry)).sort(byNewest);
}

async function getStandaloneQuotes(): Promise<Quote[]> {
  const entries = await getCollection('quotes', notDraft);
  return entries.map(({ data }) => standaloneQuote(data)).sort(byNewest);
}

export async function getAllPublished(): Promise<ContentItem[]> {
  const [books, essays] = await Promise.all([getPublished('books'), getPublished('essays')]);
  return [...books, ...essays].sort(byNewest);
}

export async function getAllQuotes(): Promise<Quote[]> {
  const [items, standalone] = await Promise.all([getAllPublished(), getStandaloneQuotes()]);
  return [...items.flatMap((item) => item.quotes.filter((quote) => quote.publish)), ...standalone].sort(byNewest);
}

export async function getQuoteStats() {
  return quoteStats(await getAllQuotes());
}

export async function getAllTags() {
  const [items, quotes] = await Promise.all([getAllPublished(), getStandaloneQuotes()]);
  return buildTagGroups(items, quotes);
}

export async function getHomeData() {
  const [items, quotes] = await Promise.all([getAllPublished(), getStandaloneQuotes()]);
  return buildHomeData(items, buildTagGroups(items, quotes));
}
