import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';

// GitHub Pages serves the site from /repo-name/. The deploy workflow passes the
// real address in; on your own computer the site simply lives at "/".
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  integrations: [preact()],
});
