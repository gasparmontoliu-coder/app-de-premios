// Guarda l'aplicació al dispositiu perquè s'obri sense internet.
// Mostra a l'instant la versió guardada i, si hi ha connexió, baixa la nova i avisa la pàgina perquè es recarregui.
// Els dies escrits no passen per aquí: són al localStorage.
const CACHE = 'operacio-app';
const FILES = ['./', 'icona.png'];
let nova = Promise.resolve(false); // hi ha versió nova, segons l'última obertura
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request, {cache: 'no-cache'}).then(async r => {
    if (!r.ok) return r;
    const c = await caches.open(CACHE), old = key === './' && await c.match(key);
    const changed = old && await old.text() !== await r.clone().text();
    await c.put(key, r.clone());
    r.nova = changed;
    return r;
  });
  if (key === './') nova = fresh.then(r => !!r.nova, () => false);
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
// La pàgina ho pregunta quan ja està a punt: si l'avís sortís d'aquí, podria arribar abans que ella i perdre's.
self.addEventListener('message', e => { if (e.data === 'hi-ha-nova') e.waitUntil(nova.then(si => si && e.source.postMessage('versio-nova'))); });
