// Mantém o casco do leitor em cache: abre sem rede e atualiza em segundo plano.
const CACHE = 'leitor-casco-fd51b59f'
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())) })
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('leitor-casco-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', e => {
    const req = e.request
    if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
    e.respondWith((async () => {
        const cache = await caches.open(CACHE)
        const key = req.mode === 'navigate' ? './' : req
        const hit = await cache.match(key, { ignoreSearch: true })
        const fresh = fetch(req).then(r => { if (r.ok) cache.put(key, r.clone()); return r }).catch(() => null)
        return hit || (await fresh) || new Response('Sem conexão.', { status: 503 })
    })())
})
