const CACHE = 'painel-polo-v7';
const BASE = ['./', 'index.html', 'estilo.css', 'js/app.js', 'js/calculo.js', 'js/regras.js', 'js/config.js', 'js/dados.js', 'js/demo.js', 'js/plano.js', 'js/polo.js', 'js/nota.js', 'img/polo.webp', 'vendor/supabase.js', 'fontes/archivo.woff2', 'icones/192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('painel-polo-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
// Rede primeiro e sem a copia de 10 minutos do GitHub Pages, para sempre abrir a versao nova; a copia so entra sem internet.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(e.request, c))); } return r; })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data.json(); } catch { /* mensagem sem conteudo */ }
  e.waitUntil(self.registration.showNotification(m.titulo || 'Painel do Polo', { body: m.texto || 'Há um aviso novo no painel.', icon: 'icones/192.png', badge: 'icones/192.png', tag: m.marca || 'polo' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('./'))));
});
