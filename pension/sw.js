/* 연금주식관리 — 서비스워커
   v66 · 2027-01-01 (v66: 배당 자동조사 DIV_FACTS 갱신 반영 · sw v66-r2-2027-01-01)
   v65 · 2026-12-29 (v65: 서비스워커 자동 업데이트 리로드 때 PIN 화면으로 튕기지 않게 — PIN 화면 중엔 자동 리로드 보류, PIN 해제 뒤엔 sessionStorage 1회성 열쇠로 리로드 후 PIN 건너뛰기)
   v64 · 2026-12-28 (v64: 메인 화면 좌우 스와이프 = 계정 순환 전환 — 안&권연금 → 엄마연금 → 처가집연금 → 안&권연금 …)
   (v63: 2중 안전 삭제 잠금 — 모든 삭제 버튼 1.2초 길게 누르기 + 재확인 팝업)
   · 화면(HTML 탐색 요청)은 **네트워크 우선**: 온라인이면 항상 서버의 최신 파일을 받고(HTTP 캐시도 건너뜀),
     오프라인일 때만 마지막으로 받아 둔 화면을 보여 줍니다. → 폰에 옛 버전(v33 등)이 남지 않습니다.
   · 아이콘·manifest 같은 정적 파일만 캐시 우선(뒤에서 조용히 갱신)
   · 다른 출처(Apps Script JSONP 등)는 건드리지 않습니다.
   · 캐시 이름에 이 앱만의 접두사(pensionapp-)를 써서, 다른 앱의 캐시를 지우지 않습니다. */
var VERSION = 'v66-r2-2027-01-01';
var PREFIX = 'pensionapp-';
var CACHE = PREFIX + VERSION;
var LEGACY = ['pension-v35-2026-12-18'];
var SHELL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];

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
        return null;                       /* 다른 앱(gagebu·pension…)의 캐시는 그대로 둔다 */
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;   /* 외부(Apps Script·시세 API)는 그대로 통과 */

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
            return hit || caches.match('index.html') || caches.match('/pension/index.html');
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
