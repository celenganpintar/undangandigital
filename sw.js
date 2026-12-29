/* sw.js — hanya menyimpan berkas tampilan dashboard. Data dari server dan halaman undangan tidak pernah disimpan di sini. Naikkan VERSI setiap rilis. */
var VERSI = 'ud-2.13.0';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('ud-') === 0 && x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !/\/(css|js|vendor|ikon)\/[^?]+\.(css|js|woff2|svg|png|webp)$/.test(u.pathname) || /\/js\/config\.js$/.test(u.pathname)) return;
  /* Cache browser bisa menggantung saat penyimpanan HP penuh. Setelah 1,2 detik berkas diambil langsung dari internet. */
  var cache = caches.open(VERSI), ada = cache.then(function (c) { return c.match(e.request); }).catch(function () { return null; });
  e.respondWith(Promise.race([ada, new Promise(function (ok) { setTimeout(ok, 1200, null); })]).then(function (h) {
    var b = fetch(e.request).then(function (r) { if (r.ok) { var s = r.clone(); cache.then(function (c) { return c.put(e.request, s); }).catch(function () { }); } return r; });
    if (h) { b.catch(function () { }); return h; } return b.catch(function (x) { return ada.then(function (y) { if (y) return y; throw x; }); });
  }));
});
