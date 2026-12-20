import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getAllPublished } from '../lib/content';
import { KINDS } from '../lib/kinds';
import { SITE } from '../config';

export async function GET(context: APIContext) {
  const items = await getAllPublished();

  return rss({
    title: `${SITE.title} — ${SITE.tagline}`,
    description: SITE.description,
    site: context.site!,
    trailingSlash: true,
    customData: `<language>${SITE.lang}</language>`,
    items: items.map((item) => ({
      title: item.author ? `${item.title} — ${item.author}` : item.title,
      description: item.summary,
      pubDate: item.publishedAt,
      link: item.href,
      categories: [KINDS[item.kind].label, ...item.tags],
    })),
  });
}
