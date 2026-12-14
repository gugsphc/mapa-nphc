/* Mapa NPHC instalado como aplicativo: busca sempre a versão do site (rede primeiro)
   e guarda uma cópia para funcionar sem internet. */
const CACHE = 'mapa-nphc-10';
const PAGINA = new URL('./', self.registration.scope).href;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || /\/(versao\.json|[^/]+\.zip)$/.test(u.pathname)) return;
  const pagina = r.mode === 'navigate' || /\/(index\.html|mapa-nphc\.html)?$/.test(u.pathname);
  const chave = pagina ? PAGINA : u.origin + u.pathname;
  e.respondWith(
    fetch(u.href, { cache: 'no-cache' }).then(resp => {
      if (resp.ok) { const cp = resp.clone(); caches.open(CACHE).then(c => c.put(chave, cp)); }
      return resp;
    }).catch(() => caches.match(chave).then(m => m || Response.error()))
  );
});
