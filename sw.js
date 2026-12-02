// Service worker do Coletor de Campo SAMA: guarda o app no celular para abrir sem internet.
// A versão é trocada automaticamente pelo build_pwa.py sempre que o app muda.
const VERSAO = 'd910f6bb27';
const CACHE = 'coletor-' + VERSAO;
const ARQUIVOS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('coletor-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// O app pede para trocar de versão quando a pessoa toca em "Nova versão disponível"
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Planilha (Apps Script) e outros sites: sempre direto pela rede
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true })
      .then(r => r || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
