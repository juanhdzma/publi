export const KINDS = {
  books: {
    label: 'Libro',
    plural: 'Libros',
    description: 'Resúmenes de libros.',
    intro: 'Resúmenes de lo que voy leyendo.',
    empty: 'Todavía no hay libros.',
    emptyFiltered: 'Nada en libros con este filtro.',
  },
  essays: {
    label: 'Ensayo',
    plural: 'Ensayos',
    description: 'Ensayos.',
    intro: 'Textos propios, cuando tengo algo que decir.',
    empty: 'Todavía no hay ensayos.',
    emptyFiltered: 'Nada en ensayos con este filtro.',
  },
} as const;

export type Kind = keyof typeof KINDS;

export const KIND_KEYS = Object.keys(KINDS) as Kind[];

export const kindPath = (kind: Kind) => `/${kind}/`;

export const kindIntro = (kind: Kind, count: number) => `${KINDS[kind].intro} ${count} en total.`;
