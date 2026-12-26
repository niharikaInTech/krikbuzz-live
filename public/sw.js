// Network first, cached copy when offline
self.addEventListener('install', e => e.waitUntil(caches.open('v2').then(c => c.addAll(['/','/manifest.json','/explore.js']))));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || e.request.url.includes('/api/')) return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); });
