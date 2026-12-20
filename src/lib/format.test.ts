import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countLabel, formatDate, isoDate, plural, readingMinutes } from './format.ts';

const words = (n: number) => Array(n).fill('palabra').join(' ');

test('readingMinutes: minimum of 1 and rounding at the half minute', () => {
  assert.equal(readingMinutes(undefined), 1);
  assert.equal(readingMinutes(''), 1);
  assert.equal(readingMinutes(words(220)), 1);
  assert.equal(readingMinutes(words(329)), 1);
  assert.equal(readingMinutes(words(330)), 2);
  assert.equal(readingMinutes(words(661)), 3);
});

test('plural picks the form by count', () => {
  assert.equal(plural(0, 'categoría', 'categorías'), '0 categorías');
  assert.equal(plural(1, 'categoría', 'categorías'), '1 categoría');
  assert.equal(plural(2, 'categoría', 'categorías'), '2 categorías');
});

test('countLabel drops zero parts', () => {
  assert.equal(countLabel(0, 0), '');
  assert.equal(countLabel(1, 0), '1 entrada');
  assert.equal(countLabel(0, 3), '3 citas');
  assert.equal(countLabel(2, 1), '2 entradas · 1 cita');
});

test('formatDate renders es-CO in UTC without shifting the day', () => {
  assert.equal(formatDate(new Date('2026-08-12T00:00:00Z')), '12 de agosto de 2026');
  assert.equal(formatDate(new Date('2026-12-31T23:59:59-05:00')), '1 de enero de 2027');
});

test('isoDate keeps only YYYY-MM-DD', () => {
  assert.equal(isoDate(new Date('2026-08-12T15:30:00Z')), '2026-08-12');
});

test('seeQuotesLabel: singular and plural', async () => {
  const { seeQuotesLabel } = await import('./format.ts');
  assert.equal(seeQuotesLabel(1), 'Ver la cita');
  assert.equal(seeQuotesLabel(3), 'Ver las 3 citas');
});
