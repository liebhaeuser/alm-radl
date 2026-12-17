// Alm-X-Press service worker: offline play + update check.
// Raise VERSION with every release: the browser compares this file byte by byte, so a new VERSION
// is what makes the game offer "Neue Version bereit".
const VERSION = '2026-12-17-pakete-1';
const CACHE = 'almx-' + VERSION;
const ASSETS = ['./', 'index.html', 'babylon.js', 'peerjs.min.js', 'qrcode.js', 'fredoka.woff2', 'tricks.html',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  // no skipWaiting here: the new version waits until the player taps "Aktualisieren"
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'})))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('almx-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if(e.data === 'SKIP_WAITING') self.skipWaiting(); else if(e.data === 'VERSION' && e.source) e.source.postMessage({version: VERSION}); });

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if(req.method !== 'GET' || url.origin !== location.origin) return;   // peer server, photos etc. go straight to the network
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true});
    if(hit) return hit;
    try{ return await fetch(req); }
    catch(err){ if(req.mode === 'navigate') return (await c.match('index.html')) || Response.error(); throw err; }
  }));
});
