import type { APIRoute } from 'astro';
import { shop } from '../config/shop';
import { withBase } from '../lib/paths';

export const GET: APIRoute = () =>
  new Response(JSON.stringify({
    name: shop.name, short_name: shop.name, start_url: withBase('/'), display: 'standalone',
    background_color: '#150F16', theme_color: '#150F16',
    icons: [{ src: withBase('favicon.svg'), sizes: 'any', type: 'image/svg+xml' }],
  }), { headers: { 'Content-Type': 'application/manifest+json' } });
