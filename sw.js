// Guarda l'aplicació al dispositiu perquè s'obri sense internet.
// Mostra a l'instant la versió guardada i, si hi ha connexió, baixa la nova per a la pròxima vegada.
// Els dies escrits no passen per aquí: són al localStorage.
const CACHE = 'operacio-app';
const FILES = ['./', 'icona.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request, {cache: 'no-cache'}).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
