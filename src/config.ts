export const SITE = {
  title: 'Publi',
  tagline: 'Resúmenes de libros y ensayos',
  description: 'Resúmenes de libros y ensayos que voy leyendo y escribiendo.',
  author: 'Juan Hernández',
  lang: 'es',
  locale: 'es-CO',
} as const;

export const UNKNOWN_AUTHOR = 'Desconocido';

export const ROUTES = {
  tags: '/tags/',
  quotes: '/quotes/',
} as const;

export const HOME_RECENT_COUNT = 4;
export const HOME_TOP_TAGS = 8;
export const MAX_RATING = 5;

/* El color de la barra del browser. Va aquí y no en el CSS porque lo consume
   el `<meta>`, que no puede leer una custom property. Es hex y el @theme es
   oklch: `src/lib/theme.test.ts` falla si dejan de coincidir. */
export const THEME_COLOR = {
  light: '#fdfaf4',
  dark: '#120f0c',
} as const;
