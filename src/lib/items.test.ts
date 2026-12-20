import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byNewest, toContentItem } from './items.ts';
import { bookSchema, essaySchema } from './schemas.ts';

const book = (extra = {}) =>
  bookSchema.parse({
    title: 'Meditaciones',
    author: 'Marco Aurelio',
    summary: 'Resumen',
    publishedAt: '2026-08-12',
    rating: 4,
    tags: ['Historia'],
    quotes: [
      { text: 'Una' },
      { text: 'Dos', featured: true, page: 'cap. 2' },
      { text: 'Tres', source: null, publish: false },
    ],
    references: [{ title: 'Obra', url: 'https://ejemplo.com' }],
    ...extra,
  });

test('toContentItem builds slug, href, quotes and references from a book', () => {
  const item = toContentItem('books', { id: 'meditaciones', body: 'uno dos tres', data: book() });

  assert.equal(item.slug, 'meditaciones');
  assert.equal(item.href, '/books/meditaciones/');
  assert.equal(item.author, 'Marco Aurelio');
  assert.equal(item.rating, 4);
  assert.equal(item.readingMinutes, 1);
  assert.equal(item.references[0].url, 'https://ejemplo.com');
  assert.deepEqual(item.quotes.map((q) => q.attribution), ['Marco Aurelio', 'Marco Aurelio', 'Desconocido']);
  assert.equal(item.featuredQuote?.text, 'Dos');
  assert.deepEqual(item.otherQuotes.map((q) => q.text), ['Una', 'Tres']);
  assert.equal(item.quotes[2].publish, false);
});

test('toContentItem for an essay has no author or rating and no featured quote', () => {
  const data = essaySchema.parse({ title: 'E', summary: 's', publishedAt: '2026-01-01', quotes: [{ text: 'x' }] });
  const item = toContentItem('essays', { id: 'ensayo', data });

  assert.equal(item.href, '/essays/ensayo/');
  assert.equal(item.author, undefined);
  assert.equal(item.rating, undefined);
  assert.equal(item.featuredQuote, undefined);
  assert.equal(item.quotes[0].attribution, 'Juan Hernández');
});

test('byNewest sorts descending by publishedAt', () => {
  const dates = ['2026-01-01', '2026-03-01', '2026-02-01'].map((d) => ({ publishedAt: new Date(d) }));
  assert.deepEqual(
    dates.sort(byNewest).map((d) => d.publishedAt.toISOString().slice(0, 10)),
    ['2026-03-01', '2026-02-01', '2026-01-01'],
  );
});

test('byNewest breaks date ties by title (es) and then by slug or id', () => {
  const day = new Date('2026-01-01');
  const rows = [
    { publishedAt: day, title: 'Zeta', slug: 'a' },
    { publishedAt: day, title: 'Ñandú', slug: 'b' },
    { publishedAt: day, title: 'Ábaco', slug: 'z' },
    { publishedAt: day, title: 'Ábaco', slug: 'c' },
    { publishedAt: day, text: 'Ábaco', id: 'b' },
  ];
  const order = (list: typeof rows) => list.sort(byNewest).map((r) => r.slug ?? r.id);

  assert.deepEqual(order([...rows]), ['b', 'c', 'z', 'b', 'a']);
  assert.deepEqual(order([...rows].reverse()), ['b', 'c', 'z', 'b', 'a']);
});
