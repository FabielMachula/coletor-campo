// Service worker do Coletor de Campo SAMA: guarda o app no celular para abrir sem internet.
// A versão é trocada automaticamente pelo build_pwa.py sempre que o app muda.
const VERSAO = '16ddad2f6e';
const CACHE = 'coletor-' + VERSAO;
const ARQUIVOS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

// Versão nova entra sozinha, sem esperar o toque na faixa azul (desde a 2.4.1): os rascunhos ficam guardados no aparelho.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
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
