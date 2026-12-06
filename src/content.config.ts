import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string(),
    link: z.string().optional(),
    icon: z.string().default('campaign'),
    /** How much of the date to show: "May 2025" or just "2025". */
    precision: z.enum(['month', 'year']).default('month'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { news };
