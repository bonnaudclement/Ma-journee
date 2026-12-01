// Coquille en cache (hors ligne), données toujours rechargées en priorité.
const C = 'mj-v10';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'montagne.jpg', 'montagne-900.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(u.href,{cache:'no-cache'}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(u.pathname.endsWith('data.enc.json') ? 'data.enc.json' : e.request, cp)); } return r; })
    .catch(() => caches.match(u.pathname.endsWith('data.enc.json') ? 'data.enc.json' : e.request)));
});
