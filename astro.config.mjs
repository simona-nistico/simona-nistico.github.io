// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://simona-nistico.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  redirects: { '/home': '/' },
  integrations: [sitemap()],
});
