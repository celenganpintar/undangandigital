/* sw.js — hanya menyimpan berkas tampilan dashboard. Data dari server dan halaman undangan tidak pernah disimpan di sini. Naikkan VERSI setiap rilis. */
var VERSI = 'ud-2.11.0-hf1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('ud-') === 0 && x !== VERSI; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !/\/(css|js|vendor|ikon)\/[^?]+\.(css|js|woff2|svg|png|webp)$/.test(u.pathname) || /\/js\/config\.js$/.test(u.pathname)) return;
  e.respondWith(caches.open(VERSI).then(function (c) { return c.match(e.request).then(function (h) { var b = fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()).catch(function () {}); return r; }); if (h) { b.catch(function () { }); return h; } return b; }); }));
});
