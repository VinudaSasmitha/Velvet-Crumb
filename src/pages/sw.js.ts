import type { APIRoute } from 'astro';
import { withBase } from '../lib/paths';

/** Keeps visited pages working without internet. Every build gets a new version, and old copies are removed. */
export const GET: APIRoute = () => {
  const code = `
const CACHE = 'velvet-crumb-${Date.now()}';
const HOME = '${withBase('/')}';
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.add(HOME)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('velvet-crumb-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
const keep = (request, response) => {
  if (response.ok) { const copy = response.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
  return response;
};
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(HOME)) return;
  // Films are asked for in pieces, which cannot be saved: the browser handles them itself.
  if (url.pathname.endsWith('.mp4')) return;
  // Files in _astro never change once published, so the saved copy is always right.
  if (url.pathname.includes('/_astro/')) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => keep(e.request, r))));
  } else {
    e.respondWith(fetch(e.request).then((r) => keep(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match(HOME))));
  }
});
`;
  return new Response(code.trimStart(), { headers: { 'Content-Type': 'text/javascript' } });
};
