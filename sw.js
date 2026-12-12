// PWA-TEC-001 · service worker network-first: siempre intenta la red; la caché es el respaldo sin conexión.
const CACHE = 'senercom-mant-tec-v2';
const ARCHIVOS = ['./', './index.html', './manual.html', './manifest.json', './logo-senercom.png', './icon-192.png', './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARCHIVOS.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = e.request.url;
  // Nunca se cachea el backend ni Google (sesión, datos)
  if (e.request.method !== 'GET' || u.includes('script.google.com') || u.includes('googleapis.com/oauth2') || u.includes('accounts.google.com')) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: u.startsWith(self.registration.scope) }))
  );
});
