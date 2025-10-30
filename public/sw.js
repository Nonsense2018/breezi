// Service Worker for Breezi PWA
const VERSION = '1.1.0';
const CACHE_NAME = `breezi-v${VERSION}`;
const RUNTIME_CACHE = `breezi-runtime-v${VERSION}`;
const AQI_CACHE = `breezi-aqi-v${VERSION}`;

const ASSETS_TO_CACHE = [
  '/',
  '/manifest.json',
  '/favicon.png',
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker version', VERSION);
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker version', VERSION);
  const currentCaches = [CACHE_NAME, RUNTIME_CACHE, AQI_CACHE];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      const oldCaches = cacheNames.filter((name) => !currentCaches.includes(name));
      const hasUpdate = oldCaches.length > 0;
      
      return Promise.all(
        oldCaches.map((name) => {
          console.log('[SW] Deleting old cache:', name);
          return caches.delete(name);
        })
      ).then(() => {
        // Only notify clients if this is an update (old caches were found and deleted)
        if (hasUpdate) {
          console.log('[SW] Update detected, notifying clients');
          return self.clients.matchAll().then((clients) => {
            clients.forEach((client) => {
              client.postMessage({
                type: 'SW_UPDATED',
                version: VERSION,
              });
            });
          });
        } else {
          console.log('[SW] First installation, skipping update notification');
        }
      });
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Stale-while-revalidate for AQI API calls
  if (url.pathname.includes('/api/aqi/') || url.pathname.includes('/api/pollen/')) {
    event.respondWith(
      caches.open(AQI_CACHE).then(async (cache) => {
        const cachedResponse = await cache.match(request);
        const fetchPromise = fetch(request).then((response) => {
          if (response && response.status === 200) {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(() => cachedResponse);

        // Return cached immediately if available, otherwise wait for network
        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Skip other external resources
  if (url.hostname.includes('firebase') ||
      url.hostname.includes('airnowapi.org') ||
      url.hostname.includes('nominatim.openstreetmap.org')) {
    return;
  }

  // Cache-first strategy for app shell
  event.respondWith(
    caches.match(request).then((response) => {
      if (response) {
        return response;
      }

      return fetch(request).then((response) => {
        // Don't cache if not a valid response
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }

        // Clone the response
        const responseToCache = response.clone();
        const cacheName = url.pathname.startsWith('/api/') ? RUNTIME_CACHE : CACHE_NAME;

        caches.open(cacheName).then((cache) => {
          cache.put(request, responseToCache);
        });

        return response;
      }).catch(() => {
        // Return offline fallback for navigation requests
        if (request.mode === 'navigate') {
          return caches.match('/');
        }
      });
    })
  );
});

// Push notification event
self.addEventListener('push', (event) => {
  const data = event.data?.json() || {};
  const title = data.notification?.title || 'Breezi Alert';
  const options = {
    body: data.notification?.body || 'Air quality update',
    icon: '/favicon.png',
    badge: '/favicon.png',
    data: data.data || {},
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow('/')
  );
});
