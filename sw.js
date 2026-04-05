const CACHE_NAME = 'dewise-v1';

// List every file your app needs to work without internet
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/start.mp3',
  './assets/win_clap.mp3',
  './assets/game_over.mp3',
  './assets/flip.mp3',
  './assets/match.mp3'
];

// 1. Install Event: Saves files to the browser's cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('De-wise: Caching all assets...');
      return cache.addAll(ASSETS);
    })
  );
});

// 2. Activate Event: Cleans up old caches (Professional cleanup)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
});

// 3. Fetch Event: Serves files from cache for speed and offline play
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});
