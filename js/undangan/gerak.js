/* gerak.js — hitungan murni untuk keyframe, jalur gerak, gerakan berulang, dan animasi keluar.
   Tidak menyentuh halaman sama sekali. Satuan: x,y = % lebar undangan, s = skala, r = derajat, o = kejelasan 0–1, b = buram px. */
var Gerak = (function () {
  'use strict';
  function angka(v, a, b, d) { if (v === null || v === '' || typeof v === 'object' || typeof v === 'boolean') return d; v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
  var LAJU = {
    halus: function (e) { return e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; }, rata: function (e) { return e; }, pelan: function (e) { return 1 - Math.pow(1 - e, 3); }, cepat: function (e) { return e * e * e; },
    pantul: function (e) { var n = 7.5625, d = 2.75; return e < 1 / d ? n * e * e : e < 2 / d ? n * (e -= 1.5 / d) * e + .75 : e < 2.5 / d ? n * (e -= 2.25 / d) * e + .9375 : n * (e -= 2.625 / d) * e + .984375; }, lenting: function (e) { return e === 0 || e === 1 ? e : Math.pow(2, -9 * e) * Math.sin((e * 10 - .75) * 2.0944) + 1; }
  };
  function laju(n, e) { return (Object.prototype.hasOwnProperty.call(LAJU, n) ? LAJU[n] : LAJU.halus)(e); }
  /* posisi waktu di dalam putaran. q: 1 = bagian baru masuk dari bawah layar, 0 = di tengah, -1 = sudah lewat */
  function fase(c, dt, q) { var d = angka(c.d, .2, 60, 4); if (c.l === 'gulir') return (1 - q) / 2 * d; dt -= angka(c.j, 0, 60, 0); if (dt <= 0) return 0; if (c.l === 'ulang') return dt % d; if (c.l === 'bolak') { var m = dt % (2 * d); return m > d ? 2 * d - m : m; } return Math.min(d, dt); }
  function rapi(f) { return { t: angka(f.t, 0, 60, 0), x: angka(f.x, -400, 400, 0), y: angka(f.y, -900, 900, 0), s: angka(f.s, .05, 8, 1), r: angka(f.r, -3600, 3600, 0), o: angka(f.o, 0, 1, 1), e: f.e }; }
  function titik(c) { return c && Array.isArray(c.t) ? c.t.filter(function (f) { return f && typeof f === 'object'; }) : []; }
  function nilaiKf(c, t) {
    var a = titik(c).map(rapi).sort(function (x, y) { return x.t - y.t; }), n = a.length; if (!n) return { x: 0, y: 0, s: 1, r: 0, o: 1 }; if (t <= a[0].t) return a[0]; if (t >= a[n - 1].t) return a[n - 1];
    for (var i = 1; i < n; i++) if (t <= a[i].t) { var p = a[i - 1], z = a[i], e = laju(z.e, (t - p.t) / Math.max(.001, z.t - p.t)), m = function (k) { return p[k] + (z[k] - p[k]) * e; }; return { x: m('x'), y: m('y'), s: Math.max(.02, m('s')), r: m('r'), o: Math.max(0, Math.min(1, m('o'))) }; }
  }
  /* jalur: titik gambar pengguna → lengkung halus → tabel jarak, supaya kecepatannya rata di sepanjang jalur */
  var simpan = window.WeakMap ? new WeakMap() : null;
  function tabel(c) {
    if (!c || !Array.isArray(c.t)) return null; var ada = simpan && simpan.get(c.t); if (ada && ada.n === c.t.length) return ada;
    var P = c.t.filter(function (p) { return Array.isArray(p); }).slice(0, 80).map(function (p) { return [angka(p[0], -400, 400, 0), angka(p[1], -900, 900, 0)]; }); if (P.length < 2) return null;
    var tutup = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < .5 && P.length > 3, L = [], n = P.length, G = function (i) { return tutup ? P[((i % (n - 1)) + n - 1) % (n - 1)] : P[Math.max(0, Math.min(n - 1, i))]; }, pj = 0;
    for (var i = 0; i < n - 1; i++) for (var k = 0; k < 10; k++) { var u = k / 10, a = G(i - 1), b = G(i), d = G(i + 1), f = G(i + 2), h = function (j) { return .5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - f[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + f[j]) * u * u * u); }; L.push([h(0), h(1), 0]); }
    L.push([P[n - 1][0], P[n - 1][1], 0]); for (i = 1; i < L.length; i++) { pj += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); L[i][2] = pj; } var o = { L: L, pj: pj, tutup: tutup, n: c.t.length }; if (simpan) simpan.set(c.t, o); return o;
  }
  function nilaiJalur(c, e) {
    var T = tabel(c); if (!T || !T.pj) return { x: 0, y: 0, r: 0 }; if (c.balik) e = 1 - e; var k = angka(c.u, .1, 5, 1), s = Math.max(0, Math.min(1, e)) * T.pj, a = 0, b = T.L.length - 1; while (b - a > 1) { var m = (a + b) >> 1; if (T.L[m][2] <= s) a = m; else b = m; }
    var p = T.L[a], z = T.L[b], f = z[2] > p[2] ? (s - p[2]) / (z[2] - p[2]) : 0, r = 0; if (c.ikut) { r = Math.atan2(z[1] - p[1], z[0] - p[0]) * 180 / Math.PI; if (c.balik) r += 180; }
    return { x: (p[0] + (z[0] - p[0]) * f) * k, y: (p[1] + (z[1] - p[1]) * f) * k, r: r };
  }
  /* gerakan berulang untuk teks bawaan (hiasan memakai versi CSS yang sudah ada) */
  function ulang(u, t) {
    var w = t / angka(u.d, 1, 60, 6) * Math.PI * 2, o = { x: 0, y: 0, s: 1, r: 0 };
    if (u.p === 'ayun') o.r = Math.sin(w) * 2.2; else if (u.p === 'melayang') { o.y = Math.sin(w) * -1.8; o.x = Math.sin(w * .5) * .8; } else if (u.p === 'putar') o.r = w * 180 / Math.PI % 360; else if (u.p === 'denyut') o.s = 1 + Math.sin(w - Math.PI / 2) * .035 + .035; return o;
  }
  /* animasi keluar: e 0 = utuh, 1 = hilang */
  function keluar(p, e, k) {
    e = Math.max(0, Math.min(1, e)); var z = e * e * (3 - 2 * e), o = { x: 0, y: 0, s: 1, r: 0, o: 1 - z, b: 0 }; k = angka(k, .2, 2, 1);
    if (p === 'naik') o.y = -22 * k * z; else if (p === 'turun') o.y = 22 * k * z; else if (p === 'kiri') o.x = -45 * k * z; else if (p === 'kanan') o.x = 45 * k * z; else if (p === 'mengecil') o.s = 1 - .75 * z; else if (p === 'membesar') o.s = 1 + .9 * k * z; else if (p === 'putar') { o.r = 80 * k * z; o.s = 1 - .6 * z; } else if (p === 'blur') o.b = 16 * k * z; return o;
  }
  var KELUAR = [['', 'Tidak keluar'], ['pudar', 'Memudar'], ['naik', 'Naik'], ['turun', 'Turun'], ['kiri', 'Ke kiri'], ['kanan', 'Ke kanan'], ['mengecil', 'Mengecil'], ['membesar', 'Membesar'], ['putar', 'Berputar'], ['blur', 'Menjadi buram']];
  /* animasi masuk yang mengikuti guliran = kebalikan animasi keluar */
  var BALIK = { naik: 'turun', turun: 'naik', 'geser-kiri': 'kiri', 'geser-kanan': 'kanan', membesar: 'mengecil', mengecil: 'membesar', putar: 'putar', blur: 'blur' };
  function masukGulir(m, maju) { var a = angka(m.ga, 0, 95, 0) / 100, b = Math.max(a + .05, angka(m.gb, 5, 100, 100) / 100); return keluar(BALIK[m.p] || 'pudar', 1 - Math.max(0, Math.min(1, (maju - a) / (b - a))), m.k); }
  /* urutan masuk satu bagian. m: 'bersama' = mulai berbarengan dengan sebelumnya, 'setelah' = menunggu sebelumnya selesai; g = jeda detik */
  function urutan(b) {
    var u = b.urut && typeof b.urut === 'object' ? b.urut : {}, ada = {}, hs = (b.hiasan || []).filter(function (h) { return h && !h.sembunyi; }), l = (Array.isArray(u.l) ? u.l : []).filter(function (x) { if (!x || typeof x.u !== 'string' || ada[x.u]) return false; var ok = /^k:/.test(x.u) || hs.some(function (h) { return 'h:' + h.id === x.u; }); if (ok) ada[x.u] = 1; return ok; });
    return l.concat(hs.filter(function (h) { return !ada['h:' + h.id]; }).map(function (h) { return { u: 'h:' + h.id, m: 'setelah', g: angka(u.g, 0, 10, .2) }; }));
  }
  /* garis waktu halaman (wk): tiap unsur mulai pada masuk.j, dihitung dari saat halaman terlihat */
  function jadwal(b) { var o = {}, mulai = 0, habis = 0; if (b.urut && b.urut.wk) { (b.hiasan || []).forEach(function (h) { var m = h && h.masuk; if (m && m.p && m.w !== 'gulir' && !h.sembunyi) o['h:' + h.id] = angka(m.j, 0, 60, 0); }); var B = b.blok && typeof b.blok === 'object' ? b.blok : {}; Object.keys(B).forEach(function (k) { var m = B[k] && B[k].masuk; if (m && m.p && m.w !== 'gulir') o['k:' + k] = angka(m.j, 0, 60, 0); }); return o; } urutan(b).forEach(function (x, i) { var g = angka(x.g, -10, 30, 0), k = x.u.slice(2), h = x.u[0] === 'h' ? b.hiasan.filter(function (y) { return y.id === k; })[0] : (b.blok || {})[k], m = (h && h.masuk) || {}, d = angka(m.d, .2, 6, 1), s = Math.max(0, i === 0 ? g : x.m === 'bersama' ? mulai + g : habis + g); if (m.w === 'gulir') return; o[x.u] = s; habis = x.m === 'bersama' && i ? Math.max(habis, s + d) : s + d; mulai = s; }); return o; }
  function ada(h) { return !!h && ((h.masuk && h.masuk.w === 'gulir' && h.masuk.p) || titik(h.kf).length > 1 || !!tabel(h.jl) || (h.keluar && h.keluar.p && KELUAR.some(function (x) { return x[0] === h.keluar.p; }))); }
  /* menyederhanakan coretan tangan (Ramer–Douglas–Peucker) */
  function sederhana(P, tol) { if (P.length < 3) return P; var a = P[0], b = P[P.length - 1], m = 0, i = 0, pj = Math.hypot(b[0] - a[0], b[1] - a[1]); for (var k = 1; k < P.length - 1; k++) { var p = P[k], d = pj < .01 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / pj; if (d > m) { m = d; i = k; } } return m > tol ? sederhana(P.slice(0, i + 1), tol).slice(0, -1).concat(sederhana(P.slice(i), tol)) : [a, b]; }
  function bentuk(n) { var P = [], i; if (n === 'lingkaran') for (i = 0; i <= 12; i++) P.push([Math.sin(i / 6 * Math.PI) * 18, 18 - Math.cos(i / 6 * Math.PI) * 18]); else if (n === 'delapan') for (i = 0; i <= 20; i++) P.push([Math.sin(i / 10 * Math.PI) * 26, Math.sin(i / 5 * Math.PI) * 13]); else if (n === 'gelombang') for (i = 0; i <= 16; i++) P.push([i * 6, Math.sin(i / 4 * Math.PI) * 9]); else if (n === 'lengkung') P = [[0, 0], [20, -22], [45, -32], [70, -24], [90, 0]]; else if (n === 'jatuh') for (i = 0; i <= 10; i++) P.push([Math.sin(i / 2.5 * Math.PI) * 13, i * 17]); return P.map(function (p) { return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]; }); }
  return { angka: angka, laju: laju, fase: fase, titik: titik, rapi: rapi, nilaiKf: nilaiKf, tabel: tabel, nilaiJalur: nilaiJalur, ulang: ulang, keluar: keluar, masukGulir: masukGulir, urutan: urutan, jadwal: jadwal, KELUAR: KELUAR, ada: ada, sederhana: sederhana, bentuk: bentuk };
})();
