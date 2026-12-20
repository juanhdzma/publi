import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildHomeData } from './home.ts';
import { kindIntro, kindPath } from './kinds.ts';

const item = (kind: 'books' | 'essays', n: number) => ({ kind, n });
const tag = (slug: string, entries: number, quotes = 0) => ({ name: slug, slug, entries, quotes });

test('buildHomeData: recent is capped at 4 and columns split by kind', () => {
  const items = [1, 2, 3].map((n) => item('books', n)).concat([4, 5].map((n) => item('essays', n)));
  const home = buildHomeData(items, []);

  assert.equal(home.total, 5);
  assert.deepEqual(home.recent.map((i) => i.n), [1, 2, 3, 4]);
  assert.deepEqual(home.columns.map((c) => [c.kind, c.title, c.href, c.items.length]), [
    ['books', 'Libros', '/books/', 3],
    ['essays', 'Ensayos', '/essays/', 2],
  ]);
  assert.equal(home.columns[0].empty, 'Todavía no hay libros.');
});

test('buildHomeData: topTags skips quote-only tags and caps at 8', () => {
  const tags = [tag('solo-citas', 0, 9), ...Array.from({ length: 10 }, (_, i) => tag(`t${i}`, 1))];
  const { topTags } = buildHomeData([], tags);

  assert.equal(topTags.length, 8);
  assert.equal(topTags.some((t) => t.slug === 'solo-citas'), false);
});

test('buildHomeData: stats use singular and plural labels', () => {
  const stats = buildHomeData([item('books', 1), item('essays', 1), item('essays', 2)], [tag('a', 1)]).stats;

  assert.deepEqual(stats, [
    { href: '/books/', count: 1, label: 'libro' },
    { href: '/essays/', count: 2, label: 'ensayos' },
    { href: '/tags/', count: 1, label: 'categoría' },
  ]);
});

test('kind helpers', () => {
  assert.equal(kindPath('essays'), '/essays/');
  assert.equal(kindIntro('books', 3), 'Resúmenes de lo que voy leyendo. 3 en total.');
});

test('buildHomeData: column message is empty text without items, filtered text otherwise', () => {
  const home = buildHomeData([item('books', 1)], []);
  assert.equal(home.columns[0].message, home.columns[0].emptyFiltered);
  assert.equal(home.columns[1].message, 'Todavía no hay ensayos.');
});
