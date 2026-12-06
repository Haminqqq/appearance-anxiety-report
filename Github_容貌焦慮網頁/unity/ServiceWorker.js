// 更新網頁殼時請調高版本號，舊快取會在新版啟用時被清除
const cacheName = "ShapeOfMe-v3";
const contentToCache = [
    "Build/ShapeOfMe.loader.js",
    "Build/ShapeOfMe.framework.js",
    "Build/ShapeOfMe.data",
    "Build/ShapeOfMe.wasm",
    "TemplateData/style.css?v=3"

];

self.addEventListener('install', function (e) {
    console.log('[Service Worker] Install');
    self.skipWaiting(); // 新版立即接手，不必等舊分頁關閉
    
    e.waitUntil((async function () {
      const cache = await caches.open(cacheName);
      console.log('[Service Worker] Caching all: app shell and content');
      await cache.addAll(contentToCache);
    })());
});

self.addEventListener('fetch', function (e) {
    e.respondWith((async function () {
      let response = await caches.match(e.request);
      console.log(`[Service Worker] Fetching resource: ${e.request.url}`);
      if (response) { return response; }

      response = await fetch(e.request);
      const cache = await caches.open(cacheName);
      console.log(`[Service Worker] Caching new resource: ${e.request.url}`);
      cache.put(e.request, response.clone());
      return response;
    })());
});

// 啟用新版時刪除舊版快取，避免回訪讀者一直看到舊的載入畫面
self.addEventListener('activate', function (e) {
    e.waitUntil((async function () {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== cacheName).map(k => caches.delete(k)));
      await self.clients.claim();
    })());
});
