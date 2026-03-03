const CACHE_NAME = 'lirc-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './index.css',
  './manifest.json',
  './assets/cjclogo.png',
  './assets/your-library-image.jpg',
  './assets/bg.jpg',
  './js/main.js',
  './js/scanner.js',
  './js/db.js',
  './libs/quagga.min.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});