/* 숟가락 칼로리 — 오프라인 캐시 서비스 워커
   - 앱 껍데기(./, ./index.html, ./manifest.webmanifest)를 미리 받아 둡니다.
   - 화면 이동은 네트워크 우선(온라인이면 항상 최신 index.html), 실패하면 캐시로 대신합니다.
   - 그 밖의 같은 출처 정적 파일은 캐시 우선으로 응답합니다. (Gemini·OpenAI 등 외부 요청은 그대로 통과) */
var CACHE = 'spoon-calorie-v10';
var ASSETS = ['./', './index.html', './manifest.webmanifest'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          return key === CACHE ? null : caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 외부 API(Gemini·OpenAI)는 건드리지 않음

  // 화면 이동: 네트워크 우선 → 실패하면 캐시된 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) {
          return hit || caches.match('./');
        });
      })
    );
    return;
  }

  // 그 밖의 정적 자원: 캐시 우선
  event.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
