import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COPY } from './copy.ts';

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

test('COPY: no empty strings', () => {
  assert.ok(strings(COPY).every((text) => text.trim().length > 0));
});

test('COPY: templated labels interpolate', () => {
  assert.equal(COPY.rating.label(3, 5), '3 de 5');
  assert.equal(COPY.tag.description('2 entradas', 'Historia'), '2 entradas en la categoría Historia.');
});
