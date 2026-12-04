const CACHE = 'distinte-v8';
const FILES = [
  './',
  './index.html',
  './manifest.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method === 'POST' &&
    u.pathname.endsWith('index.html')
  ) {
    e.respondWith((async () => {
      const fd = await e.request.formData();
      const file = fd.get('shared_file');
      const cl = await self.clients.get(
        e.resultingClientId || e.clientId
      );
      if (file && cl) {
        setTimeout(() => {
          cl.postMessage({
            type: 'SHARED_FILE',
            file: file
          });
        }, 600);
      }
      return Response.redirect(
        './index.html?shared=1',
        303
      );
    })());
    return;
  }

  e.respondWith(
    caches.match(e.request).then(
      (r) => r || fetch(e.request)
    )
  );
});
