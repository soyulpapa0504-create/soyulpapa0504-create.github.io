/* 엄마 주식계좌(개인 · 연금 · 전체 3탭 통합) — 서비스워커
   v77-r2 · 2027-01-02 (배당 막대 3상태 색 구분 — 확정 검정 · 당월예상 노랑 · 예상 흰 바탕+파랑 점선, 헤더 배지·범례 제거하고 각 막대 금액 밑에 예상/확정 라벨, 하단 요약 '연도년도 총배당금 N원'(확정 배당만 합산) · 자동 업데이트 패치 r2: updateViaCache:'none' · 컨트롤러 교체 시 자동 리로드 · 버튼/복귀 시 reg.update · SKIP_WAITING)
   · 화면(HTML 탐색 요청)은 **네트워크 우선**: 온라인이면 항상 서버의 최신 파일을 받고(HTTP 캐시도 건너뜀),
     오프라인일 때만 마지막으로 받아 둔 화면을 보여 줍니다. → 폰에 옛 버전(v33 등)이 남지 않습니다.
   · 아이콘·manifest 같은 정적 파일만 캐시 우선(뒤에서 조용히 갱신)
   · 다른 출처(공개 시세 gviz JSONP 등)는 건드리지 않습니다.
   · 캐시 이름에 이 앱만의 접두사(pensionmom-)를 써서, 다른 앱의 캐시를 지우지 않습니다. */
var VERSION = 'v77-r2-2027-01-02';
var PREFIX = 'pensionmom-';
var CACHE = PREFIX + VERSION;
var LEGACY = [];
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
            return hit || caches.match('index.html') || caches.match('/pension-mom/index.html');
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
