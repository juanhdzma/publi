import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildTagGroups,
  dedupeTags,
  slugifyTag,
  tagHref,
  tagPath,
  tagsIntro,
  tagTotal,
  uniqueTags,
  withWeights,
} from './tags.ts';

test('slugifyTag strips accents, case and punctuation', () => {
  assert.equal(slugifyTag('Biología '), 'biologia');
  assert.equal(slugifyTag('  --IA!! '), 'ia');
  assert.equal(slugifyTag('Año Nuevo'), 'ano-nuevo');
  assert.equal(slugifyTag('!!!'), '');
});

test('tag paths', () => {
  assert.equal(tagPath('biologia'), '/tags/biologia/');
  assert.equal(tagHref('Biología'), '/tags/biologia/');
});

test('dedupeTags keeps the first variant of each slug', () => {
  assert.deepEqual(dedupeTags(['IA', 'Biología', 'ia', 'biologia', 'Otra']), ['IA', 'Biología', 'Otra']);
});

test('uniqueTags dedupes by slug, picks a stable name and sorts', () => {
  const a = [{ tags: ['Biología'] }, { tags: ['biologia', 'Zeta'] }];
  const b = [...a].reverse();
  assert.deepEqual(uniqueTags(a), ['biologia', 'Zeta']);
  assert.deepEqual(uniqueTags(b), uniqueTags(a));
});

test('buildTagGroups counts an entry once per slug and splits entries from quotes', () => {
  const items = [
    { id: 1, tags: ['IA', 'ia', 'Software'] },
    { id: 2, tags: ['Software'] },
  ];
  const quotes = [{ id: 'q', tags: ['software'] }, { id: 'r', tags: ['Solo citas'] }];

  const groups = buildTagGroups(items, quotes);

  assert.deepEqual(
    groups.map(({ slug, entries, quotes: q }) => [slug, entries, q]),
    [
      ['software', 2, 1],
      ['ia', 1, 0],
      ['solo-citas', 0, 1],
    ],
  );
  assert.deepEqual(groups[0].items.map((i) => i.id), [1, 2]);
  assert.deepEqual(groups[0].quoteItems.map((q) => q.id), ['q']);
  assert.equal(groups[0].name, 'software');
});

test('buildTagGroups ignores tags without a slug', () => {
  assert.deepEqual(buildTagGroups([{ tags: ['!!!'] }], []), []);
});

test('tagTotal sums entries and quotes', () => {
  assert.equal(tagTotal({ entries: 2, quotes: 3 }), 5);
});

test('withWeights normalizes between the real min and max', () => {
  const tag = (slug: string, entries: number) => ({ name: slug, slug, entries, quotes: 0 });
  assert.deepEqual(
    withWeights([tag('a', 5), tag('b', 3), tag('c', 1)]).map((t) => t.weight),
    [1, 0.5, 0],
  );
  assert.deepEqual(withWeights([tag('a', 2), tag('b', 2)]).map((t) => t.weight), [1, 1]);
  assert.deepEqual(withWeights([tag('a', 1)]).map((t) => t.weight), [1]);
  assert.deepEqual(withWeights([]), []);
});

test('tagsIntro pluralizes the category count', () => {
  assert.equal(tagsIntro(0), 'Todavía no hay categorías.');
  assert.match(tagsIntro(1), /^1 categoría\. /);
  assert.match(tagsIntro(3), /^3 categorías\. /);
});
