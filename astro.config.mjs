// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from './src/integrations/sitemap.mjs';

// Static output for Cloudflare Pages (build: `npm run build`, output: `dist`).
export default defineConfig({
  site: 'https://seniors.newtreecap.com',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Writes sitemap.xml and robots.txt after each build.
  integrations: [sitemap()],
});
