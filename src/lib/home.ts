import { HOME_RECENT_COUNT, HOME_TOP_TAGS, ROUTES } from '../config.ts';
import { KIND_KEYS, KINDS, kindPath, type Kind } from './kinds.ts';
import type { TagSummary } from './tags.ts';

export function buildHomeData<I extends { kind: Kind }>(items: I[], tags: TagSummary[]) {
  const columns = KIND_KEYS.map((kind) => ({
    kind,
    title: KINDS[kind].plural,
    href: kindPath(kind),
    empty: KINDS[kind].empty,
    emptyFiltered: KINDS[kind].emptyFiltered,
    items: items.filter((item) => item.kind === kind),
  })).map((column) => ({
    ...column,
    message: column.items.length === 0 ? column.empty : column.emptyFiltered,
  }));

  const stats = [
    ...columns.map(({ kind, href, items: kindItems }) => ({
      href,
      count: kindItems.length,
      label: (kindItems.length === 1 ? KINDS[kind].label : KINDS[kind].plural).toLowerCase(),
    })),
    {
      href: ROUTES.tags,
      count: tags.length,
      label: tags.length === 1 ? 'categoría' : 'categorías',
    },
  ];

  return {
    total: items.length,
    recent: items.slice(0, HOME_RECENT_COUNT),
    /* El filtro solo esconde entradas: un tag que solo existe por citas sueltas
       daría un chip que no hace nada. */
    topTags: tags.filter((tag) => tag.entries > 0).slice(0, HOME_TOP_TAGS),
    columns,
    stats,
  };
}
