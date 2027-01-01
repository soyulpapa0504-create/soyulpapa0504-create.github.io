/* 예전 주소(/pension-mom-pension/)에 남은 서비스워커 정리용 — 앱은 /pension-mom/ 으로 통합됐다.
   이 파일을 받은 브라우저는 캐시를 지우고 스스로 등록을 해제한다. */
var VERSION = 'retired-2027-01-01';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf('mompension-') === 0) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.registration.unregister(); })
      .then(function () { return self.clients.matchAll(); })
      .then(function (cs) { cs.forEach(function (c) { try { c.navigate(c.url); } catch (err) {} }); })
      .catch(function () {})
  );
});
