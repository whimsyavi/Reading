// Keeps a copy of the app on the phone so it opens without internet.
// Your books are never sent anywhere; they live in the app's storage on the phone.
const CACHE = 'reading-d6d7186069';
const FILES = ['./', './index.html', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './fonts/inter.woff2', './fonts/fraunces.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())); });
// Only this app's own old copies are removed (other apps on the same site keep theirs).
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('reading-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Every release has its own copy, so the files always match. A new release installs in the background;
  // pulling down at the top, or Open it on the notice, switches to it.
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = req.mode === 'navigate' ? './index.html' : req;
    const hit = await c.match(key, {ignoreSearch: true});
    if (hit) return hit;
    try { const r = await fetch(req); if (r && r.ok) c.put(key, r.clone()); return r; } catch { return new Response('Offline', {status: 503}); }
  }));
});
