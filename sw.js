// Keeps a copy of the talker on the device, so it opens without internet.
// KEEP THIS FILE THE SAME from version to version. When a browser swaps one of these for a newer one while the page
// is opening, the page sometimes hangs on a blank screen (about 2 in 100 in testing). So this never needs replacing:
// each opening shows the saved page at once, then saves the newest one for next time.
const CACHE = 'one-button-talker', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
async function refresh() {
  const r = await fetch('./', { cache: 'no-cache' });
  if (!r.ok || r.redirected) return;
  // Only a complete talker page may replace the saved one, never an error or a Wi-Fi sign-in page.
  const page = await r.clone().text();
  if (!page.includes('<title>One Button Talker') || !page.trimEnd().endsWith('</html>')) return;
  const c = await caches.open(CACHE), old = await c.match('./');
  // A page made with another password would leave him stuck at a password box, so keep the one that works.
  const was = old && await old.text(), id = s => s.match(/name="talker-key" content="(\w+)"/)?.[1];
  if (!was || was !== page && id(was) === id(page)) await c.put('./', r);
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const opening = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(c => c.match(opening ? './' : e.request)).then(r => r || fetch(e.request)));
  if (opening) e.waitUntil(refresh().catch(() => {}));
});
self.addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(refresh().catch(() => {})); });
