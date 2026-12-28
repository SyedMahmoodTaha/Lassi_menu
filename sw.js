const CACHE_NAME = 'lassi-shop-app-v83';
const IMAGE_CACHE_NAME = 'lassi-shop-images-v1';
const MAX_IMAGE_CACHE_ENTRIES = 128;
const APP_SHELL = [
  './Logo.png',
  './index.html',
  './maintenance.css',
  './styles.css',
  './app.js',
  './firebase-config.js',
  './push-notifications.js',
  './menu.json',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

function getNotificationUrl(payload) {
  const requestedUrl = payload.fcmOptions?.link || payload.data?.link || payload.data?.url;
  if (!requestedUrl) return self.registration.scope;

  try {
    const url = new URL(requestedUrl, self.registration.scope);
    const appScope = new URL(self.registration.scope);
    return url.origin === appScope.origin && url.pathname.startsWith(appScope.pathname)
      ? url.href
      : self.registration.scope;
  } catch (error) {
    console.warn('Invalid notification link; opening the menu instead.', error);
    return self.registration.scope;
  }
}

function showOfferNotification(payload) {
  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || data.title || 'Lassi Shop offer';
  const options = {
    body: notification.body || data.body || 'A new offer is waiting for you.',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    data: { url: getNotificationUrl(payload) }
  };
  const image = notification.image || data.image;
  if (image) options.image = image;
  return self.registration.showNotification(title, options);
}

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.stopImmediatePropagation();
  const targetUrl = event.notification.data?.url || self.registration.scope;
  event.waitUntil((async () => {
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appScope = new URL(self.registration.scope);
    const existingClient = clients.find(client => {
      const clientUrl = new URL(client.url);
      return clientUrl.origin === appScope.origin && clientUrl.pathname.startsWith(appScope.pathname);
    });
    if (existingClient) {
      await existingClient.navigate(targetUrl);
      await existingClient.focus();
      return;
    }
    await self.clients.openWindow(targetUrl);
  })());
});

try {
  importScripts('./firebase-config.js');
  importScripts(
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js'
  );
  const firebaseApp = self.firebase.initializeApp(self.LASSI_FIREBASE_CONFIG);
  self.firebase.messaging(firebaseApp).onBackgroundMessage(showOfferNotification);
} catch (error) {
  console.warn('Firebase background notifications are unavailable; app caching remains active.', error);
}

function isImagePath(pathname) {
  return /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(pathname);
}

function isImageRequest(request) {
  return isImagePath(new URL(request.url).pathname);
}

function collectMenuImagePaths(value, paths) {
  if (Array.isArray(value)) {
    value.forEach(entry => collectMenuImagePaths(entry, paths));
    return;
  }
  if (!value || typeof value !== 'object') return;

  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string' && key.toLowerCase().endsWith('image')) {
      const url = new URL(entry, self.registration.scope);
      if (url.origin === self.location.origin && isImagePath(url.pathname)) {
        paths.add(url.pathname);
      }
    } else {
      collectMenuImagePaths(entry, paths);
    }
  }
}

async function trimImageCache(cache) {
  const requests = await cache.keys();
  const excess = requests.length - MAX_IMAGE_CACHE_ENTRIES;
  if (excess <= 0) return;
  for (const request of requests.slice(0, excess)) {
    await cache.delete(request);
  }
}

async function pruneImageCache(cache, currentImagePaths) {
  const retainedPaths = new Set();
  const requests = await cache.keys();
  for (const request of requests.reverse()) {
    const pathname = new URL(request.url).pathname;
    if (!currentImagePaths.has(pathname) || retainedPaths.has(pathname)) {
      await cache.delete(request);
    } else {
      retainedPaths.add(pathname);
    }
  }
  await trimImageCache(cache);
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL.map(path => new Request(path, { cache: 'reload' }))))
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

      const appCache = await caches.open(CACHE_NAME);
      const menuUrl = new URL('./menu.json', self.registration.scope);
      const menuResponse = await appCache.match(menuUrl.href);
      if (!menuResponse) throw new Error('Current app shell is missing menu.json.');

      const currentImagePaths = new Set();
      for (const path of ['./Logo.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png']) {
        currentImagePaths.add(new URL(path, self.registration.scope).pathname);
      }
      collectMenuImagePaths(await menuResponse.json(), currentImagePaths);
      await pruneImageCache(imageCache, currentImagePaths);

      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.destination === 'video' || request.headers.has('range')) {
    event.respondWith(fetch(request));
    return;
  }

  if (request.destination === 'image') {
    const imageCachePromise = caches.open(IMAGE_CACHE_NAME);
    const networkPromise = imageCachePromise.then(cache =>
      fetch(new Request(request, { cache: 'no-cache' })).then(async response => {
        if (response.status === 200) {
          try {
            await cache.put(request, response.clone());
            await trimImageCache(cache);
          } catch (error) {
            console.warn('Image cache write failed; image served from network.', error);
          }
        }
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
      if (response.status === 200) {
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
