import assert from 'node:assert/strict';
import { test } from 'node:test';
import { entryQuote, quoteStats, standaloneQuote } from './quotes.ts';

const origin = {
  kind: 'books' as const,
  href: '/books/meditaciones/',
  title: 'Meditaciones',
  author: 'Marco Aurelio',
  publishedAt: new Date('2026-08-12T00:00:00Z'),
  tags: ['estoicismo'],
};
const base = { text: 'Frase', publish: true, featured: false };

test('entryQuote attributes by source: inherit, named, null', () => {
  assert.equal(entryQuote(base, origin).attribution, 'Marco Aurelio');
  assert.equal(entryQuote({ ...base, source: 'Will Durant' }, origin).attribution, 'Will Durant');
  assert.equal(entryQuote({ ...base, source: null }, origin).attribution, 'Desconocido');
});

test('entryQuote falls back to the site author for essays and links to the entry', () => {
  const quote = entryQuote(base, { ...origin, kind: 'essays', author: undefined });
  assert.equal(quote.attribution, 'Juan Hernández');
  assert.equal(quote.originHref, '/books/meditaciones/');
  assert.equal(quote.standalone, false);
  assert.equal(quote.kind, 'essays');
});

test('standaloneQuote: unknown author, external link and standalone flag', () => {
  const data = { text: 'x', publishedAt: new Date('2026-01-01'), tags: [], draft: false };
  const loose = standaloneQuote(data);
  assert.equal(loose.attribution, 'Desconocido');
  assert.equal(loose.standalone, true);
  assert.equal(loose.kind, undefined);
  assert.equal(loose.external, false);

  const linked = standaloneQuote({ ...data, author: 'Ada', source: 'Notas', url: 'https://ejemplo.com' });
  assert.equal(linked.attribution, 'Ada');
  assert.equal(linked.origin, 'Notas');
  assert.equal(linked.external, true);
});

test('quoteStats counts quotes, distinct authors and standalone ones', () => {
  const data = { text: 'x', publishedAt: new Date('2026-01-01'), tags: [], draft: false };
  const quotes = [entryQuote(base, origin), standaloneQuote({ ...data, author: 'Ada' }), standaloneQuote(data)];

  const stats = quoteStats(quotes);

  assert.deepEqual([stats.total, stats.authors, stats.standalone], [3, 3, 2]);
  assert.equal(
    stats.summary,
    '3 frases de 3 autores. 2 sueltas, el resto salió de los libros y ensayos del sitio.',
  );
});

test('quoteStats singular and empty', () => {
  assert.equal(quoteStats([]).summary, 'Todavía no hay citas.');
  assert.match(quoteStats([entryQuote(base, origin)]).summary, /^1 frase de 1 autor\. 0 sueltas, /);
});
