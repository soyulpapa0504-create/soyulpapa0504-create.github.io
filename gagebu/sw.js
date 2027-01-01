/* 우리가족 가계부 — 서비스워커
   v76 · 2027-01-01 (v76: 같은 날짜 안 상단 정렬 순서 통일 — 정산 → 수입 → 지출 예산·예정건 → 지출(시간·날짜순) → 이체 → 취소 · 날짜 상세 팝업·내역 탭·목록/예산 상세 팝업·정산용 내역·차계부 항목 팝업 공통 · 1일·6일 고정출금·(예산) 우선(v69) 제거 · v75: 정산 행(isSettleTx)을 모든 연·월·날짜에서 같은 날짜 안 항상 맨 위로 — 날짜 상세 팝업·내역 탭·목록/예산 상세 팝업·정산용 내역·차계부 항목 팝업 공통 정렬 · v74: 연체 탭 '흑자 메꾸기'가 새 - 행을 추가하지 않고 해당 연체 항목 금액에서 바로 차감 — 부분 상계는 금액·메모(`12월 흑자 상계 N원`) 갱신, 전액 상계는 항목 삭제 · 버튼 `흑자 메꾸기 (바로 차감)` · v73: 정산 행(말일 정산·예산 잔액 정산)을 회색 톤으로 구분 표시 — 사용처·금액 회색, 아이콘 회색 원, 옅은 회색 배경+점선 테두리+왼쪽 포인트 바, `정산` 배지 · v72: 연말정산 안창현·권영아 탭에서도 상단 파랑 카드(.tax-hero)를 합산 탭과 같은 큰 크기로 — body.tab-tax-hero · 급여 상세 월 목록의 추정 달 `12월 (추정)` 표시(2026·2025년 안창현 12월) · v71: 서비스워커 자동 업데이트 리로드 때 PIN 화면으로 튕기지 않게 — PIN 화면 중엔 자동 리로드 보류, PIN 해제 뒤엔 sessionStorage 1회성 열쇠로 리로드 후 PIN 건너뛰기 · v69: 금액 0원이면 부호 없는 `0원` 금액 숫자만 회색 · 매월 1일·6일 날짜 팝업 — 고정 자동이체·고정 출금 맨 위, (예산) 봉투 행은 아래로)
   · 화면(HTML 탐색 요청)은 **네트워크 우선**: 온라인이면 항상 서버의 최신 파일을 받고(HTTP 캐시도 건너뜀),
     오프라인일 때만 마지막으로 받아 둔 화면을 보여 줍니다. → 폰에 옛 버전(v33 등)이 남지 않습니다.
   · 아이콘·manifest 같은 정적 파일만 캐시 우선(뒤에서 조용히 갱신)
   · 다른 출처(Apps Script JSONP 등)는 건드리지 않습니다.
   · 캐시 이름에 이 앱만의 접두사(gagebu-)를 써서, 다른 앱의 캐시를 지우지 않습니다. */
var VERSION = 'v76-r2-2027-01-01';
var PREFIX = 'gagebu-';
var CACHE = PREFIX + VERSION;
var LEGACY = [];
var SHELL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'sorento.png?v=48', 'casper.png?v=47'];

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
            return hit || caches.match('index.html') || caches.match('/gagebu/index.html');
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
