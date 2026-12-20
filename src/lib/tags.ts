import { ROUTES, SITE } from '../config.ts';
import { plural } from './format.ts';

export type Tagged = { tags: string[] };

export type TagSummary = {
  name: string;
  slug: string;
  /** Entradas y citas sueltas van separadas: el filtro del home solo esconde entradas. */
  entries: number;
  quotes: number;
};

export type TagGroup<I extends Tagged, Q extends Tagged> = TagSummary & {
  items: I[];
  quoteItems: Q[];
};

export function slugifyTag(tag: string): string {
  return tag
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const tagPath = (slug: string) => `${ROUTES.tags}${slug}/`;

export const tagHref = (tag: string) => tagPath(slugifyTag(tag));

export const tagTotal = (tag: Pick<TagSummary, 'entries' | 'quotes'>) => tag.entries + tag.quotes;

const byName = (a: string, b: string) => a.localeCompare(b, SITE.lang);

/* El nombre mostrado no puede depender del orden de las entradas: de las
   variantes de un slug gana la primera alfabéticamente. */
function canonicalNames(sources: Tagged[]): Map<string, string> {
  const names = new Map<string, string>();

  for (const tag of sources.flatMap((source) => source.tags)) {
    const slug = slugifyTag(tag);
    const current = names.get(slug);
    if (slug && (current === undefined || byName(tag, current) < 0)) names.set(slug, tag);
  }

  return names;
}

export function dedupeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  return tags.filter((tag) => {
    const slug = slugifyTag(tag);
    if (seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
}

export function uniqueTags(items: Tagged[]): string[] {
  return [...canonicalNames(items).values()].sort(byName);
}

export function buildTagGroups<I extends Tagged, Q extends Tagged>(
  items: I[],
  quotes: Q[],
): TagGroup<I, Q>[] {
  const names = canonicalNames([...items, ...quotes]);
  const groups = new Map<string, TagGroup<I, Q>>();

  const groupOf = (slug: string) => {
    let group = groups.get(slug);
    if (!group) {
      group = { name: names.get(slug)!, slug, entries: 0, quotes: 0, items: [], quoteItems: [] };
      groups.set(slug, group);
    }
    return group;
  };

  const slugsOf = (source: Tagged) => new Set(source.tags.map(slugifyTag).filter(Boolean));

  for (const item of items) {
    for (const slug of slugsOf(item)) {
      const group = groupOf(slug);
      group.items.push(item);
      group.entries += 1;
    }
  }

  for (const quote of quotes) {
    for (const slug of slugsOf(quote)) {
      const group = groupOf(slug);
      group.quoteItems.push(quote);
      group.quotes += 1;
    }
  }

  return [...groups.values()].sort((a, b) => tagTotal(b) - tagTotal(a) || byName(a.name, b.name));
}

/** 0 para la menos usada, 1 para la más usada; si todas pesan igual, 1. */
export function withWeights<T extends TagSummary>(tags: T[]): (T & { weight: number })[] {
  const totals = tags.map(tagTotal);
  const min = Math.min(...totals);
  const max = Math.max(...totals);

  return tags.map((tag) => ({
    ...tag,
    weight: max === min ? 1 : Number(((tagTotal(tag) - min) / (max - min)).toFixed(3)),
  }));
}

export const tagsIntro = (count: number) =>
  count === 0
    ? 'Todavía no hay categorías.'
    : `${plural(count, 'categoría', 'categorías')}. El tamaño indica cuánto se usa cada una. Una entrada puede estar en varias.`;
