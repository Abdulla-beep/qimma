// قِمّة: يفتح بدون شبكة. ملفات التطبيق كاملة، والخرائط والصور اللي شفتها بس.
const V = 'qimma-v9', TILES = 'qimma-tiles', PICS = 'qimma-photos';
const SHELL = ['./', './index.html', './manifest.webmanifest', './css/app.css', './js/app.js', './js/core.js', './js/hike.js', './js/art.js', './js/track.js', './js/skyline.js', './js/trails.js', './js/geo.js', './vendor/leaflet/leaflet.css', './vendor/leaflet/leaflet.js', './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png',
  ...['reem-kufi-arabic-wght-normal', 'reem-kufi-latin-wght-normal', ...[400, 600, 700].flatMap((w) => [`plex-arabic-${w}`, `plex-latin-${w}`])].map((f) => `./fonts/${f}.woff2`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => ![V, TILES, PICS].includes(n)).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
const trim = async (n, max) => { const c = await caches.open(n), k = await c.keys(); if (k.length > max) await Promise.all(k.slice(0, k.length - max).map((q) => c.delete(q))); };
const first = (n, max) => async (req) => { const c = await caches.open(n), hit = await c.match(req); if (hit) return hit; try { const r = await fetch(req); if (r.ok || r.type === 'opaque') { await c.put(req, r.clone()); trim(n, max); } return r; } catch { return Response.error(); } };
const tiles = first(TILES, 900), pics = first(PICS, 90);
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url);
  if (u.hostname === 'tile.openstreetmap.org') return e.respondWith(tiles(r));
  if (u.hostname.endsWith('.wikimedia.org')) return e.respondWith(pics(r));
  if (u.origin !== location.origin) return;
  // الشبكة أولاً عشان التحديث يوصل، والنسخة المحفوظة إذا ما في شبكة أو تأخرت
  e.respondWith((async () => { const c = await caches.open(V), k = r.mode === 'navigate' ? './index.html' : r, hit = await c.match(k, { ignoreSearch: true }); const net = fetch(r).then((q) => { if (q.ok) c.put(k, q.clone()); return q; }); if (!hit) return net; const slow = new Promise((ok) => setTimeout(() => ok(hit), 2500)); return Promise.race([net.catch(() => hit), slow]); })());
});
