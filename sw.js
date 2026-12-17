const cacheName = 'ydreo-card-v1';
const files = [
    './', 'style.css', 'script.js', 'manifest.webmanifest',
    'assets/contact/card-qr.svg', 'assets/contact/channey.vcf',
    'assets/images/profile.jpg', 'assets/images/cover.webp', 'assets/images/yd-monogram.svg',
    'assets/images/icon-192.png', 'assets/images/icon-512.png',
    ...['gcash', 'gotyme', 'maribank'].flatMap(bank => [
        `assets/images/${bank}.png`, `assets/payments/${bank}.png`
    ]),
    ...['playbolt', 'villa-maxima', 'forge-preview', 'das', 'petid', 'ydcentral', 'kwatro', 'paps-barbershop']
        .map(name => `assets/projects/${name}.webp`)
];
const urls = new Set(files.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        for (const key of await caches.keys()) {
            if (key.startsWith('ydreo-card-') && key !== cacheName) await caches.delete(key);
        }
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    url.search = '';
    if (url.href === self.registration.scope + 'index.html') url.href = self.registration.scope;
    if (!urls.has(url.href)) return;
    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        let response;
        try {
            response = await fetch(event.request);
        } catch {
            return await cache.match(url.href) || Response.error();
        }
        if (response.ok && !response.redirected) {
            await cache.put(url.href, response.clone()).catch(() => {});
        } else if (response.status === 404 || response.status === 410) {
            await cache.delete(url.href);
        }
        return response;
    })());
});
