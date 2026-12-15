const CACHE_NAME = 'lassi-shop-app-v73';
const IMAGE_CACHE_NAME = 'lassi-shop-images-v1';
const APP_SHELL = [
  './Logo.png',
  './index.html',
  './styles.css',
  './app.js',
  './menu.json',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

function isImageRequest(request) {
  return /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(new URL(request.url).pathname);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      const oldCacheKeys = keys.filter(key => key.startsWith('lassi-shop-app-') && key !== CACHE_NAME);
      const imageCache = await caches.open(IMAGE_CACHE_NAME);

      for (const key of oldCacheKeys) {
        const oldCache = await caches.open(key);
        const imageRequests = (await oldCache.keys()).filter(isImageRequest);
        for (const request of imageRequests) {
          if (await imageCache.match(request)) continue;
          const response = await oldCache.match(request);
          if (response) await imageCache.put(request, response);
        }
        await caches.delete(key);
      }

      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.destination === 'image') {
    const imageCachePromise = caches.open(IMAGE_CACHE_NAME);
    const networkPromise = imageCachePromise.then(cache =>
      fetch(new Request(request, { cache: 'no-cache' })).then(async response => {
        if (response.ok) await cache.put(request, response.clone());
        return response;
      })
    );
    event.waitUntil(networkPromise.then(
      () => undefined,
      error => console.warn('Image cache refresh failed; cached image retained.', error)
    ));
    event.respondWith(
      imageCachePromise.then(async cache => {
        const cached = await cache.match(request, { ignoreSearch: true });
        return cached || networkPromise;
      })
    );
    return;
  }

  event.respondWith((async () => {
    try {
      const requestUrl = new URL(request.url);
      const menuUrl = new URL('./menu.json', self.registration.scope);
      const networkRequest = requestUrl.pathname === menuUrl.pathname
        ? new Request(request, { cache: 'no-store' })
        : request;
      const response = await fetch(networkRequest);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const appPage = await caches.match(new URL('./index.html', self.registration.scope).href);
        if (appPage) return appPage;
      }
      throw error;
    }
  })());
});
