/* ☀️ 아침 브리핑 — 서비스워커
   v39 · 2027-01-02
   · 화면(HTML 탐색 요청)과 데이터(./market-1d.json·./car-eff.json)는 **네트워크 우선**: 온라인이면 항상 서버의 최신 파일을 받고(HTTP 캐시도 건너뜀),
     오프라인일 때만 마지막으로 받아 둔 화면·시세를 보여 줍니다.
   · 아이콘·manifest 같은 정적 파일만 캐시 우선(뒤에서 조용히 갱신)
   · 다른 출처(Apps Script JSONP 등)는 건드리지 않습니다.
   · 캐시 이름에 이 앱만의 접두사(briefing-)를 써서, 다른 앱(gagebu·pension…)의 캐시를 지우지 않습니다.
   · v16: 자동차 탭 차 사진은 ../gagebu/casper.png?v=47 · ../gagebu/sorento.png?v=48 (상대경로 참조, 이 앱 캐시(briefing-)에만 저장)
   · v17: 자동차 탭 양옆 모든 섹션(엔진오일·에어컨 필터·타이어) Y 정렬 — 캐스퍼 엔진오일 빈 바 예약 + 메타 2줄 높이 예약
           + 주행가능거리 아래 당월 추정 전비·연비(car-eff.json) + 타이어(위치교환 1만·교체 5만 km) 섹션
           + 캐스퍼 차체 사진 scale 0.96055(실제 불투명 차체 너비 = 쏘렌토의 80%)
   · v18: 자동차 탭 주요 이슈 배너의 캐스퍼 충전 이슈를 배터리 30% 미만(충전 필요)일 때만 표시 — 충전중·충전완료·80% 초과 오버 충전 이슈 제거
   · v19: 차량 위젯 오독 방어 — rangeKm <=0 · 15km 미만(직전 정상값 20km 미만이면 허용) · 직전 정상값 대비 60% 이상 급락은 오독으로 버리고
           직전 정상값(오늘 d.ev → 이전 날짜 d.ev → localStorage)으로 표시 + 같은 패킷 battery 함께 무시 + 오독으로 생긴 가짜 충전중/충전완료 제거
   · v20: 연금/주식 탭 — 맨 위 합계·전일 대비 줄 삭제, 계좌 배지 ‘전일 대비’→‘DAY’(DAY·MTD·YTD 한 줄),
           ‘📰 증시 & 보유 종목 기사’ 제목줄·1줄 요약 제거, 코스피(^KS11) 추가 6종 2×3 대칭 그리드(나스닥·코스피 / 금·인도 / 달러·엔),
           컴팩트 카드(이름+현재값 한 줄·우측 전일%, 그래프 높이 86 → 46으로 절반) — market-1y.json v20, 390×844 한 화면 여백 조정
   · v21: 6시 저장본 고정 — 실시간 liveEv·livePension 오버레이와 5분 자동 갱신·visibilitychange 재요청 제거,
           각 날짜 아침_브리핑 저장본(d.ev, d.pension)만 표시 · 첫 로딩 stale 캐시 날짜(2026-12-18 등) 버그 수정(userPickedDate)
   · v22: 연금/주식 탭 주요증시 6종 그래프 1년 → 1일 기준(./market-1d.json — 1일 장중 points · 전일 종가 점선 기준선 ·
           선/영역 색은 1일 changePct 기준 · 고/저는 1일 장중 최고/최저 · 좌측 하단 1년 수익률 유지 · 캡션 ‘1일 그래프’)
   · v23: 🏘️ 계룡 탭 추가(💳 가계부 뒤 · 📦 기타 앞) — 아침_브리핑 JSON의 realestate(🏡 하대실·부동산) / gyeryong(📰 계룡 소식) 카드 리스트,
           항목 제목 탭 시 새 창 열기 · 하단 계룡정보·계룡아고라 바로가기 링크 2개
   · v24: 계룡 카드 탭 시 외부 사이트 이동 대신 앱 내 중앙 팝업(광고 없는 detail 본문 · images 핵심 이미지/크게 보기 · 원문 보기·닫기 버튼,
           배경·ESC 닫기) · 카드의 ↗ 화살표 제거 · 이미지 있는 항목에 📷 표시
   · v25: 🚗 자동차 탭만 실시간 차량_상태 복원 — 오늘 날짜일 때 서버 응답의 liveEv(배터리%·주행가능거리·위젯기준시각·수신시각·
           충전중/충전완료)를 d.ev 위에 덮어쓰고 카드 메타에 '실시간 · HH:MM 수신' 표기(2열 카드에 충전 배지 복원·odo는 d.ev 그대로),
           v19 오독 방어 유지 · ↻ 새로고침/앱 열기(복귀) 때 갱신 · 과거 날짜와 다른 탭은 06:00 저장본 고정 그대로
           + 🏘️ 계룡 NEW 배지 — 아직 안 열어 본 카드 제목 앞에만 NEW(localStorage briefing_gyeryong_read_v1 · 키=url||title),
           카드를 열면 즉시 읽음 처리·배지/탭 점 제거 · 계룡 탭 버튼에 안 읽은 항목 있을 때 작은 점(•)
   · v26: 1핑거 좌우 탭 스와이프 순환(wrap-around) — 첫 탭(중요체크포인트)에서 오른쪽으로 밀면 마지막 탭(기타),
           마지막 탭에서 왼쪽으로 밀면 첫 탭 · 2핑거 상하 날짜 이동·경계는 그대로
   · v27: 자동차 카드 제목·배지 오표시 수정 — 에어컨 필터 초과인데 '쏘렌토 엔진오일 교체 필요'로 뜨던 버그
           (오일 언급 문자열만으로 오일 교체 필요 판정 → 실제 도래/초과 km 기준으로만 판정), 소모품별 제목·배지 정확화
           + 자동차 탭 소모품(에어컨 필터·엔진오일·타이어) 교체 완료 체크박스(localStorage briefing_maint_v1 · 다음 km로 이동·해제 가능,
           체크 완료 2026-12-28 쏘렌토 에어컨 필터 85,000km → 다음 90,000km)
           + 업무 탭·중요체크포인트 업무 카드를 금일 기준 순수 회사 업무 3블록(금일 근무·금일업무·서명, 교육)으로 정리
   · v28: 업무 탭을 금일·익일 양식으로 개편 — 금일 야간근무(시간 + 이름 한 줄·막내 배지) → 금일휴가자(쉼표 나열) →
           금일업무(1. 2. 3. 번호목록) → 서명, 교육 → 구분 카드로 이어서 익일 야간근무·익일휴가자·익일업무·익일 서명, 교육
           (work.tomorrow / 없으면 생략) · 없는 블록은 아예 출력하지 않음 · 중요체크포인트 업무 카드 요약은 그대로
   · v29: 탭 라우팅 정면 정리 — 배당·배당락·분배·양도세·증시·폐장·FOMC·주식·연금·ETF·국장/미장 → 연금/주식 탭,
           상품권·지역화폐 캐시백/할인 종료 → 기타, 국민연금·어식백세·건강보험·스케일링·전세임대 → 기타,
           단전·물탱크·시간외·근무·수리·센서 → 업무 탭에만 (가계부·연금에 교차 표시 없음)
           + 연금/주식 탭 카드 4구획(계좌 주가 · 지수 · 뉴스 · 배당) — 뉴스/배당 분리, 배당 카드에 ‘배당·증시 일정’ 섹션,
           DAY는 무조건 직전 장마감 기준(dayChange 0이어도 prevCloseChange·prevCloseValue fallback + ‘12/24 마감 기준’ 표시)
           + 기타 탭 카드 4구획(돈되는알림 · 보안알림 · 택배/우편 · 기타알림)
           + 날씨 탭 하루 1카드 7일치(오늘 자세히 + 2~7일차 대략)
           + 계룡 탭 3구획(대실(하대실) 소식 · 계룡 소식 · 대실(하대실) 부동산) + NEW 배지(오늘 날짜·isNew·badge 신규 항목만)
   · v30: 날씨 탭 ‘오늘’ 카드 시인성 개편 — 줄글 요약·주간 나열·영하권 박스 제거, 2×2 정보격자(강수·기온·미세먼지·특보)
           + 한 줄 하이라이트 칩(비·눈 예정 날짜·확률 / 캐스퍼 충전 한 줄만, 정비 문구는 자동차 탭 전용), 2~7일차 카드 그대로
           + 연금/주식 ‘배당’ 카드 = 보유 종목 월별 예상 배당(pension.dividends, 전달대비 주당 증감) · ‘뉴스’ 카드 = 증시·배당 일정 + 기사 전체
           + 계룡·광역교통 일정(관보 고시)은 계룡 탭 대실(하대실) 소식으로 라우팅
   · v31: ☀️ 날씨 탭 2지역 전환 — 맨 위 세그먼트 ‘🏠 계룡 두마면 | 🏢 대전 대화동’(기본 계룡 두마면),
           선택 지역의 오늘 상세 + 7일 카드로 즉시 교체 · 캐스퍼 충전 칩은 어느 지역에서든 ‘대전 대화동 기준’(weather.evTip),
           weather.locations(duma·daehwa) 없으면 기존 단일 weather 구조로 폴백 · 오늘 격자에 바람·습도 셀 추가
           + 연금/주식 ‘배당’ 카드 = 가장 가까운 한 달만 2열 미니 카드(종목명 · 배당일(payDate, 없으면 N월 배당 예정) · 주당 배당금+등락),
           월별 합계·종목별 총액·총 주수·둘째 달은 표시하지 않음
   · v32: ☀️ 날씨 탭을 토글 없이 좌 계룡 두마면 | 우 대전 대화동 2열 비교로 개편 — 상단 ‘오늘’ 2열 카드(기온·체감·최고/최저·강수%·미세먼지·상세),
           바로 아래 ‘💬 오늘의 코멘트’(☂ 우산·😷 마스크·⚡ 캐스퍼 충전(대전 대화동 기준)·🧥 옷차림을 실제 수치로 생성),
           하단 6일 카드도 좌 계룡 | 우 대전 2열로 간략 비교 · locations 없으면 기존 단일 구조 폴백
   · v33: 연금/주식 ‘배당’ 카드를 공시 확정분만 표시 — confirmed: true + dps 있는 종목만 ‘배당일 …’ · ‘주당 XX원’ + 전달 대비 등락(↑/↓/전달 동일),
           아직 공시 안 뜬 종목(confirmed: false 또는 dps 없음)은 작년 예상치 없이 ‘배당일 미정’ · ‘배당금 미정’(은은한 회색) · 하단 안내 ‘공시 확정분만 표시 · 미공시 종목은 미정’
           + 📦 기타 탭 체크리스트(체크박스·완료 카운트·취소선) 제거 → 읽기 전용 행(일정·알림과 같은 주제면 합침) · 오늘(브리핑 날짜) 항목에만 NEW 배지
           + 공통 만료 필터 — 지난 기간·마감 숨김(상품권·지역화폐 할인/종료 알림은 7일까지) · 배송완료/수령 택배는 수령일+1일까지만(미완료는 유지) · 이벤트 응모는 당일 응모분만·당첨/발표는 당일 발표분만
   · v34: 연금/주식 ‘배당’ 카드 종목명 앞에 배당 주기 배지 — pension.dividends 각 항목의 freq(월배당 연주황 · 분기배당 연파랑 · 연배당 연초록),
           freq 없는 종목은 배지 없이 기존 그대로(2열 미니 카드 · 공시 확정분/미정 표시 유지)
   · v35: 고정 출금일 중요알람 — 브리핑 날짜가 말일(해당 월 마지막 날, 28/29/30/31 자동) · 1일 · 5일 · 6일일 때만 가계부 탭 상단과
           총괄(중요체크포인트) 맨 위에 빨강/주황 ‘중요’ 알람 카드(제목 · 출금 합계 · 주요 항목) 표시, 나머지 날은 완전히 숨김
           · 문구·금액·항목은 아침_브리핑 JSON budget.paydayAlert 우선(없으면 날짜 기준 제목만, 앱에서 금액 계산·폴백 없음)
           + ☀️ 날씨 탭 ‘오늘의 코멘트’를 2×2 한눈에 보기 타일(☂️ 우산 · 😷 마스크 · ⚡ 충전 · 🧥 옷차림)로 개편 —
           큰 아이콘+항목명+큼직한 결론(챙기세요/불필요 · 필수/권장/자유 · 충전 필요/미리 충전/패스 가능 · 두껍게/따뜻하게/가볍게/시원하게)+작은 근거 1줄,
           행동이 필요한 타일은 진한 컬러 배경·테두리·결론 배지, 불필요·자유·패스 가능은 차분한 회색
           + 자동차 탭 소모품(엔진오일·에어컨 필터·타이어 위치교환/교체) 완료 체크 버그 수정 — 완료를 누르면 다음 주기로 넘어가며
           체크박스는 다시 미체크([ ] 완료) 상태, 바로 아래 작은 회색 ‘이전 85,000km 완료 · 취소’로 직전 완료 표시(취소로 한 번 되돌리기)
           · 기존 localStorage 숫자/시트 ev.maint 완료 기록도 같은 방식으로 호환
   · v36: ☀️ 날씨 탭 ‘오늘의 코멘트’ 타일을 2열 × 2줄 → 4열 × 1줄 컴팩트 타일로 압축 — 자리 차지를 절반으로
           (큰 아이콘 위 → 항목명 → 한 줄 결론 배지 → 초소형 근거 1~2줄 중앙 정렬, 배지 nowrap, 근거는 17%·12% · 보통·보통 · 캐스퍼 39% · 체감 -3°/최저 -3°로 축약,
           원문 전체는 title 툴팁) · 색상 구분(행동 필요 진한 컬러/불필요·자유·패스 회색) 유지 · 결론 라벨 챙기세요→챙김 · 패스 가능→패스
   · v37: 연금/주식 탭 ‘뉴스’ 카드 → ‘간밤의 일’ 카드 — 기사 제목·외부 링크(↗) 나열 제거,
           아침_브리핑 JSON `market.comment`(문자열 | {summary,points} | {asOf,summary,kr,us,account})를 직접 풀어 쓴 코멘트 박스로 표시
           (한눈에 요약 → 🇰🇷 낮 국장 소박스 → 🇺🇸 새벽 미장 소박스 → 💼 내 연금·주식 계좌엔, 줄간격 1.65~1.68 · 말줄임/line-clamp 없음),
           상단 📅 증시·배당 일정은 그대로 · comment 없는 구 날짜 행은 일정만 표시
   · v38: 📦 기타 탭 맨 위에 🏛️ 신규 정부 정책 카드 추가(다른 탭은 변경 없음) — 아침_브리핑 JSON `policy[]`
           (또는 etc.policy) 항목을 카테고리 배지·날짜·상태 배지(추진안/확정)·제목·적용 시기로 컴팩트하게 표시,
           카드를 탭하면 기존 브리핑 중앙 팝업으로 detail·적용 시기·내게 미치는 영향(impact)·출처 링크(url, 있을 때만) 확인 ·
           policy가 없거나 비면 카드 자체를 숨김 · 탭 설명 '정책·택배·기타 알림'
   · v39: 알림 수명주기 — 브리핑 기준일(date) 기준으로 날짜 있는 알림·뉴스·정책 카드를 3단계로 나눔
          ① 자동 삭제(hide): 종료일(endDate·expiresAt·deadline·until·제목의 ~M/D·M/D까지)이 기준일보다 지났거나 항목 날짜가 7일 이상 전(diffDays >= 7)
          ② 지난 알림(past): 하루 이상 지났거나(1 <= diffDays <= 6) 사용자가 탭해서 읽은 항목 → 구획 하단 '지난 알림 (N)' 접힘(기본 닫힘·탭하면 펼침)
          ③ 오늘(today): 기준일 당일·날짜 없음·앞으로 올 일정(diffDays <= 0) → 기본 영역 + 안 읽은 항목만 NEW 배지
          적용: 📦 기타(🏛️ 신규 정부 정책·돈되는알림·보안알림·택배/우편 내 알림·기타알림) · 🏘️ 계룡 3구획(대실 소식·계룡 소식·부동산) ·
                💳 가계부 일정·금융 알림 요약 · 📈 연금/주식 간밤의 일 일정 · 고정 구조(날씨·자동차·지수·보유종목·배당·예산·택배 진행 현황)는 그대로
          예외: '대실지구 4단지 매물·실거래' 상시 시세 카드(persistent)는 만료·7일 삭제·접힘 대상에서 빼고 늘 기본 영역(읽으면 NEW 배지만 뗌)
          읽음 저장: localStorage briefing_alert_read_v1 (키=종류|고유키) · 계룡 카드는 기존 briefing_gyeryong_read_v1 도 함께 확인
          팝업이 열려 있는 동안은 카드를 그대로 두고, 닫을 때 읽음 처리 → 오늘 항목이면 '지난 알림'으로 옮기며 그 구획을 펼쳐 보여 줌 */
var VERSION = 'v39-r2-2027-01-02';
var PREFIX = 'briefing-';
var CACHE = PREFIX + VERSION;
var LEGACY = [];
var SHELL = ['index.html', 'market-1d.json', 'car-eff.json', 'manifest.json', 'icon-192.png', 'icon-512.png', '../gagebu/casper.png?v=47', '../gagebu/sorento.png?v=48'];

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
  if (url.origin !== self.location.origin) return;   /* 외부(Apps Script)는 그대로 통과 */

  var isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
  var isData = /\/market-1d\.json$/.test(url.pathname) || /\/market-1y\.json$/.test(url.pathname) || /\/car-eff\.json$/.test(url.pathname);
  if (isHTML || isData) {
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
            if (hit) return hit;
            if (isData) return new Response('{"ok":false,"indices":[],"months":{}}', { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
            return caches.match('index.html') || caches.match('/briefing/index.html');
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
