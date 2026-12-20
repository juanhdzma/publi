import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getFeedItems } from '../lib/content';
import { SITE } from '../config';

export async function GET(context: APIContext) {
  const items = await getFeedItems(context.site!);

  return rss({
    title: `${SITE.title} — ${SITE.tagline}`,
    description: SITE.description,
    site: context.site!,
    trailingSlash: true,
    customData: `<language>${SITE.lang}</language>`,
    items,
  });
}
