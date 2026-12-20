import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookSchema, essaySchema, standaloneQuoteSchema } from './schemas.ts';

const essay = { title: 'T', summary: 's', publishedAt: '2026-08-12' };
const loose = { text: 'x', publishedAt: '2026-08-12' };

test('valid minimal essay gets defaults', () => {
  const parsed = essaySchema.parse(essay);
  assert.deepEqual([parsed.tags, parsed.quotes, parsed.references, parsed.draft], [[], [], [], false]);
});

test('strings are trimmed and empty ones rejected', () => {
  assert.equal(essaySchema.parse({ ...essay, title: '  Hola  ' }).title, 'Hola');
  for (const field of ['title', 'summary'] as const) {
    assert.equal(essaySchema.safeParse({ ...essay, [field]: '   ' }).success, false, field);
  }
  assert.equal(essaySchema.safeParse({ ...essay, quotes: [{ text: '' }] }).success, false);
  assert.equal(essaySchema.safeParse({ ...essay, quotes: [{ text: 'x', source: '' }] }).success, false);
  assert.equal(standaloneQuoteSchema.safeParse({ ...loose, author: '' }).success, false);
  assert.equal(bookSchema.safeParse({ ...essay, author: ' ' }).success, false);
});

test('standalone quote takes work, not source', () => {
  assert.equal(standaloneQuoteSchema.parse({ ...loose, work: 'Obra' }).work, 'Obra');
  assert.equal('source' in standaloneQuoteSchema.parse({ ...loose, source: 'Obra' }), false);
  assert.equal(standaloneQuoteSchema.safeParse({ ...loose, work: '' }).success, false);
});

test('source null stays null (unknown author)', () => {
  const parsed = essaySchema.parse({ ...essay, quotes: [{ text: 'x', source: null }] });
  assert.equal(parsed.quotes[0].source, null);
});

test('tags: slugless rejected, duplicates by slug collapsed, trimmed', () => {
  assert.equal(essaySchema.safeParse({ ...essay, tags: ['!!!'] }).success, false);
  assert.equal(essaySchema.safeParse({ ...essay, tags: [''] }).success, false);
  assert.deepEqual(essaySchema.parse({ ...essay, tags: ['IA ', 'ia', 'Biología', 'biologia'] }).tags, ['IA', 'Biología']);
});

test('urls only accept http and https', () => {
  const ok = (url: string) =>
    essaySchema.safeParse({ ...essay, references: [{ title: 'R', url }] }).success &&
    standaloneQuoteSchema.safeParse({ ...loose, url }).success;

  assert.equal(ok('https://ejemplo.com/a'), true);
  assert.equal(ok('http://ejemplo.com'), true);
  assert.equal(ok('javascript:alert(1)'), false);
  assert.equal(ok('data:text/html,hola'), false);
  assert.equal(ok('ftp://ejemplo.com'), false);
});

test('rating is an integer from 1 to MAX_RATING', () => {
  const book = { ...essay, author: 'A' };
  for (const rating of [1, 5]) assert.equal(bookSchema.safeParse({ ...book, rating }).success, true);
  for (const rating of [0, 6, 3.5]) assert.equal(bookSchema.safeParse({ ...book, rating }).success, false);
});

test('an entry accepts at most one featured quote', () => {
  const featured = (n: number) => Array.from({ length: n }, (_, i) => ({ text: `c${i}`, featured: true }));
  assert.equal(essaySchema.safeParse({ ...essay, quotes: featured(1) }).success, true);
  assert.equal(essaySchema.safeParse({ ...essay, quotes: featured(2) }).success, false);
});
