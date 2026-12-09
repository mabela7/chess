/* Offline cache for the website / installed PWA. Set once, you never edit this.
   - index.html and everything else: network first (so your edits show up), cache as fallback
   - engine/ (Stockfish + chess.js): cache first (huge, never changes)
   If you ever replace a file inside engine/, bump V below (v1 -> v2) so phones re-download it. */
const V = 'chess-v1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(u.pathname.includes('/engine/') ? cacheFirst(r) : networkFirst(r));
});
async function cacheFirst(r) {
  const c = await caches.open(V), hit = await c.match(r);
  if (hit) return hit;
  const res = await fetch(r);
  if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {});
  return res;
}
async function networkFirst(r) {
  const c = await caches.open(V);
  try {
    const res = await fetch(r);
    if (res.ok) c.put(r, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    return (await c.match(r)) || (await c.match('index.html')) || Response.error();
  }
}
