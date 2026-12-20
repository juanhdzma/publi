import { SITE } from '../config.ts';

const WORDS_PER_MINUTE = 220;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const seeQuotesLabel = (n: number) => (n === 1 ? 'Ver la cita' : `Ver las ${n} citas`);

export function countLabel(entries: number, quotes: number): string {
  return [
    entries > 0 && plural(entries, 'entrada', 'entradas'),
    quotes > 0 && plural(quotes, 'cita', 'citas'),
  ]
    .filter(Boolean)
    .join(' · ');
}

export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString(SITE.locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
