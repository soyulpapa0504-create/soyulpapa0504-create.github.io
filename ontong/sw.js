/* 💳 지역화폐 잔액(온통대전 권영아·온통대전 안창현·계룡상품권 권영아·계룡상품권 안창현·온누리) — 서비스워커
   v21 · 2026-12-30 (2027-01-01 자동 전환 — 계룡 평시 11%·월 50만, 온통대전 11%·월 50만 공유 / 12/31까지 13%·계룡 40만·온통 70만 유지 · v20 로고 유지)
   · 화면(HTML 탐색 요청)은 **네트워크 우선**: 온라인이면 항상 서버의 최신 파일을 받고(HTTP 캐시도 건너뜀),
     오프라인일 때만 마지막으로 받아 둔 화면을 보여 줍니다.
   · 아이콘·manifest 같은 정적 파일만 캐시 우선(뒤에서 조용히 갱신)
   · 다른 출처(Apps Script JSONP 등)는 건드리지 않습니다.
   · 캐시 이름에 이 앱만의 접두사(ontong-)를 써서, 다른 앱(gagebu·pension·briefing…)의 캐시를 지우지 않습니다. */
var VERSION = 'v21-r2-2026-12-30';
var PREFIX = 'ontong-';
var CACHE = PREFIX + VERSION;
var LEGACY = [];
var SHELL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png',
  'assets/ontong.png', 'assets/ontong-kwon.png', 'assets/ontong-ahn.png', 'assets/onnuri.png', 'assets/gyeryong-blue.png', 'assets/gyeryong-pink.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});


self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') { try { self.skipWaiting(); } catch (err) {} }
});
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k === CACHE) return null;
        if (k.indexOf(PREFIX) === 0 || LEGACY.indexOf(k) >= 0) return caches.delete(k);
        return null;                       /* 다른 앱(gagebu·pension·briefing…)의 캐시는 그대로 둔다 */
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;   /* 외부(Apps Script)는 그대로 통과 */

  var isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
  if (isHTML) {
    e.respondWith(
      fetch(new Request(req.url, { cache: 'no-store', credentials: 'same-origin' }))
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
          }
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (hit) {
            return hit || caches.match('index.html') || caches.match('/ontong/index.html');
          });
        })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
