import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPublished } from './publication.ts';

const entry = (publishedAt: string, draft = false) => ({ draft, publishedAt: new Date(publishedAt) });
const now = new Date('2026-08-12T15:30:00Z');

test('isPublished: past and same day publish, next day does not', () => {
  assert.equal(isPublished(entry('2026-08-11'), now), true);
  assert.equal(isPublished(entry('2026-08-12'), now), true);
  assert.equal(isPublished(entry('2026-08-13'), now), false);
});

test('isPublished compares UTC days at the boundaries', () => {
  assert.equal(isPublished(entry('2026-08-12'), new Date('2026-08-12T00:00:00Z')), true);
  assert.equal(isPublished(entry('2026-08-12'), new Date('2026-08-11T23:59:59Z')), false);
  assert.equal(isPublished(entry('2026-08-12'), new Date('2026-08-12T23:59:59Z')), true);
});

test('isPublished rejects drafts even when the date has passed', () => {
  assert.equal(isPublished(entry('2026-01-01', true), now), false);
});
