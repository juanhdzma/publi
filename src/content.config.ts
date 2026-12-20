import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { bookSchema, essaySchema, standaloneQuoteSchema } from './lib/schemas.ts';

/** Los `_templates` quedan afuera: viven fuera de la carpeta de cada colección. */
const markdown = (kind: string) => glob({ pattern: '**/*.md', base: `./src/content/${kind}` });

const books = defineCollection({ loader: markdown('books'), schema: bookSchema });

const essays = defineCollection({ loader: markdown('essays'), schema: essaySchema });

const quotes = defineCollection({
  loader: file('./src/content/quotes.yml'),
  schema: standaloneQuoteSchema,
});

export const collections = { books, essays, quotes };
