import { isoDate } from './format.ts';

type Publishable = { draft: boolean; publishedAt: Date };

export const isPublished = ({ draft, publishedAt }: Publishable, now: Date) =>
  !draft && isoDate(publishedAt) <= isoDate(now);
