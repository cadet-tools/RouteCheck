// Saglabā tikai rīka publiskos failus. Uzdevumu un rezultātu dati paliek esošajā ierīces glabātuvē.
const root = new URL('./', self.location.href);
const shell = new URL('index.html', root).href;
const cacheName = 'routecheck-shell-v1:' + root.pathname;
let shellUpdate = Promise.resolve();
const isAsset = url => url.origin === root.origin && url.pathname.startsWith(root.pathname) &&
    /^(?:js\/|css\/|assets\/|manifest\.webmanifest$)/.test(url.pathname.slice(root.pathname.length));

async function saveShell(response) {
    const cache = await caches.open(cacheName);
    const html = await response.clone().text();
    const previous = await cache.match(shell);
    if (previous && await previous.text() === html) return;
    const assets = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
        .map(match => new URL(match[1], root)).filter(isAsset);
    for (const style of assets.filter(url => url.pathname.endsWith('.css'))) {
        const response = await fetch(style, { cache: 'no-store' });
        if (!response.ok) throw Error('RouteCheck stylesheet unavailable');
        for (const match of (await response.text()).matchAll(/url\(\s*['"]?([^'"\s)]+)/g)) {
            const url = new URL(match[1], style);
            if (isAsset(url)) assets.push(url);
        }
    }
    const files = new Set(assets.map(url => url.href));
    await cache.addAll([...files].map(url => new Request(url, { cache: 'no-store' })));
    await cache.put(shell, response);
}

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const response = await fetch(shell, { cache: 'no-store' });
        if (!response.ok) throw Error('RouteCheck unavailable');
        await saveShell(response);
        await self.skipWaiting();
    })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function openPage(event) {
    let response;
    try {
        response = await fetch(event.request, { cache: 'no-store' });
        if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
            const copy = response.clone();
            shellUpdate = shellUpdate.then(() => saveShell(copy)).catch(() => {});
            event.waitUntil(shellUpdate);
        }
        if (response.status < 500) return response;
    } catch { }
    const cached = await (await caches.open(cacheName)).match(shell);
    if (!cached) return response || Response.error();
    const html = (await cached.text()).replace('<html ', '<html data-offline="true" ');
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

async function openAsset(request) {
    try {
        const response = await fetch(request, { cache: 'no-store' });
        if (response.status < 500) return response;
    } catch { }
    return await (await caches.open(cacheName)).match(request) || Response.error();
}

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (request.mode === 'navigate' && url.origin === root.origin &&
        (url.pathname === root.pathname || url.pathname === new URL(shell).pathname)) {
        event.respondWith(openPage(event));
    } else if (isAsset(url)) {
        event.respondWith(openAsset(request));
    }
});
