import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFeedItems, quoteTitle } from './feed.ts';
import { entryQuote, standaloneQuote } from './quotes.ts';
import type { ContentItem } from './items.ts';

const data = (extra = {}) => ({ text: 'Frase corta', publishedAt: new Date('2026-05-01'), tags: ['ia'], draft: false, ...extra });
const item = {
  kind: 'books', href: '/books/x/', title: 'X', author: 'A', summary: 's', tags: ['t'], publishedAt: new Date('2026-04-01'),
} as ContentItem;

test('quoteTitle keeps short text and cuts long text at a word with an ellipsis', () => {
  assert.equal(quoteTitle('  Hola\n  mundo '), 'Hola mundo');
  const long = quoteTitle('palabra '.repeat(30));
  assert.ok(long.length <= 81 && long.endsWith('palabra…'), long);
});

test('buildFeedItems adds standalone published quotes linked to /quotes/#id, newest first', () => {
  const hidden = entryQuote({ text: 'h', publish: true, featured: false }, { ...item, kind: 'books', publishedAt: item.publishedAt });
  const feed = buildFeedItems([item], [standaloneQuote(data({ author: 'Ada' }), 'ada-1'), hidden], new URL('https://e.com'));

  assert.deepEqual(feed.map((f) => f.link), ['https://e.com/quotes/#ada-1', '/books/x/']);
  assert.equal(feed[0].title, 'Frase corta — Ada');
  assert.deepEqual(feed[0].categories, ['Cita', 'ia']);
  assert.equal(feed[0].pubDate.toISOString().slice(0, 10), '2026-05-01');
});
