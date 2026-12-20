import { z } from 'astro/zod';
import { MAX_RATING } from '../config.ts';
import { dedupeTags, slugifyTag } from './tags.ts';

const text = z.string().trim().min(1);
const httpUrl = z.url({ protocol: /^https?$/ });

const tag = text.refine((value) => slugifyTag(value) !== '', 'La categoría no tiene letras ni números');
const tags = z.array(tag).default([]).transform(dedupeTags);

const quote = z.object({
  text,
  source: text.nullable().optional(),
  publish: z.boolean().default(true),
  page: text.optional(),
  featured: z.boolean().default(false),
});

const reference = z.object({
  title: text,
  author: text.optional(),
  year: text.optional(),
  url: httpUrl.optional(),
  note: text.optional(),
});

export type Reference = z.infer<typeof reference>;
export type EntryQuote = z.infer<typeof quote>;

const shared = {
  title: text,
  summary: text,
  publishedAt: z.coerce.date(),
  tags,
  draft: z.boolean().default(false),
  quotes: z
    .array(quote)
    .refine((quotes) => quotes.filter((q) => q.featured).length <= 1, 'Solo una cita puede ser featured')
    .default([]),
  references: z.array(reference).default([]),
};

export const bookSchema = z.object({
  ...shared,
  author: text,
  rating: z.number().int().min(1).max(MAX_RATING).optional(),
});

export const essaySchema = z.object(shared);

export const standaloneQuoteSchema = z.object({
  text,
  author: text.nullable().optional(),
  work: text.optional(),
  url: httpUrl.optional(),
  publishedAt: z.coerce.date(),
  tags,
  draft: z.boolean().default(false),
});

export type EntryData = z.infer<typeof bookSchema> | z.infer<typeof essaySchema>;
export type StandaloneQuoteData = z.infer<typeof standaloneQuoteSchema>;
