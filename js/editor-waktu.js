/* editor-waktu.js — garis waktu satu halaman (masuk, gerak di dalam, keluar) dan memperbesar kanvas.
   Waktu masuk disimpan di masuk.j tiap unsur; b.urut = {on:1, wk:1} membuat semuanya dihitung dari saat halaman terlihat. */

/* ---------- memperbesar kanvas: ukuran halaman di dalam tidak berubah, jadi tata letak tidak bergeser */
function zoomKe(z, cx, cy) {
  if (!E || !E.fr) return; var k = $('#kv'), r = E.fr.getBoundingClientRect(), R = k.getBoundingClientRect(), s0 = E.skala, y0 = E.w ? E.w.scrollY : 0; if (cx === undefined) { cx = R.left + R.width / 2; cy = R.top + Math.min(R.height, r.height) / 2; } var px = (cx - r.left) / s0, py = (cy - r.top) / s0;
  E.zoom = Math.max(E.zmin || .4, Math.min(5, z)); if (Math.abs(E.zoom - 1) < .03) E.zoom = 1; ukurKanvas(); var q = E.fr.getBoundingClientRect(); k.scrollLeft += q.left + px * E.skala - cx; var dy = q.top + py * E.skala - cy, t0 = k.scrollTop; k.scrollTop += dy; var sisa = dy - (k.scrollTop - t0); if (E.w && Math.abs(sisa) > 1) E.w.scrollTo(0, y0 + sisa / E.skala);
}
Aksi.zmPas = function () { E.zoom = 1; ukurKanvas(); $('#kv').scrollTo(0, 0); }; Aksi.zmTambah = function () { zoomKe((E.zoom || 1) * 1.25); }; Aksi.zmKurang = function () { zoomKe((E.zoom || 1) / 1.25); };
/* menggulir saat diperbesar: kanvas dulu, sisanya isi undangan */
function gulirKanvas(dx, dy) { var k = $('#kv'), a = k.scrollTop; k.scrollLeft += dx; k.scrollTop += dy; var s = dy - (k.scrollTop - a); if (Math.abs(s) > .5) E.w.scrollBy(0, s / E.skala); }
function pasangZoom(d, x) {
  var titik = function (e) { var r = x.fr.getBoundingClientRect(); return [r.left + e.clientX * x.skala, r.top + e.clientY * x.skala]; };
  var roda = function (e, dalam) { if (E !== x) return; if (e.ctrlKey || e.metaKey) { e.preventDefault(); var p = dalam ? titik(e) : [e.clientX, e.clientY]; return zoomKe((x.zoom || 1) * Math.exp(-Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * .006), p[0], p[1]); } if (dalam && (x.zoom || 1) > 1) { e.preventDefault(); var k = e.deltaMode ? 24 : 1; gulirKanvas((e.shiftKey ? e.deltaY : e.deltaX) * k, (e.shiftKey ? 0 : e.deltaY) * k); } };
  d.addEventListener('wheel', function (e) { roda(e, true); }, { passive: false }); $('#kv').addEventListener('wheel', function (e) { roda(e, false); }, { passive: false });
  /* cubit dua jari di luar unsur terpilih = zoom; satu jari saat diperbesar = menggeser kanvas */
  var c = null, di = function (t) { return titik(t); };
  d.addEventListener('touchstart', function (e) { if (E !== x) return; c = null; if (x.sn || modeJalur() || e.target.closest && e.target.closest('.hs.pilih,.bk,.bks,.bky,.mrq')) return; var t = e.touches; if (t.length === 2) { var a = di(t[0]), b = di(t[1]); c = { j: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), z: x.zoom || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; } else if (t.length === 1 && (x.zoom || 1) > 1) c = { g: di(t[0]) }; }, { passive: true });
  d.addEventListener('touchmove', function (e) { if (E !== x || !c) return; var t = e.touches; if (c.j && t.length === 2) { if (e.cancelable) e.preventDefault(); var a = di(t[0]), b = di(t[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; gulirKanvas(c.m[0] - m[0], c.m[1] - m[1]); c.m = m; zoomKe(c.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / c.j, m[0], m[1]); x.baruTahan = Date.now(); } else if (c.g && t.length === 1) { if (e.cancelable) e.preventDefault(); var q = di(t[0]); gulirKanvas(c.g[0] - q[0], c.g[1] - q[1]); c.g = q; } }, { passive: false });
  d.addEventListener('touchend', function (e) { if (!e.touches.length) c = null; else if (c && c.j) c = { }; }, { passive: true });
}
function kunciZoom(e) { if (!(e.ctrlKey || e.metaKey) || e.altKey || !/^[-+=0_]$/.test(e.key)) return false; e.preventDefault(); if (e.key === '0') Aksi.zmPas(); else if (/[-_]/.test(e.key)) Aksi.zmKurang(); else Aksi.zmTambah(); return true; }

/* ---------- isi garis waktu */
function sahMasuk2(p) { return !!p && Undangan2().MASUK.concat(MASUK_TEKS).some(function (x) { return x[0] === p; }); }
function labelAnim(L, p) { var x = L.filter(function (y) { return y[0] === p; })[0]; return x ? x[1] : ''; }
function blokHalaman(b) { var S = elBag(b.id); return S ? Array.from(S.querySelectorAll('[data-k]')).filter(function (e) { return !((b.blok || {})[e.dataset.k] || {}).sembunyi && e.offsetWidth; }) : []; }
function barisWaktu(b) {
  var A = Gerak.angka, on = !!(b.urut && b.urut.on), J = on ? Gerak.jadwal(b) : {}, an = Object.assign({}, E.d.tema.anim, b.anim), L = [];
  var satu = function (ky, nm, gb, o, blok) {
    var m = o.masuk || {}, ada = sahMasuk2(m.p), r = { ky: ky, nm: nm, gb: gb, o: o, blok: blok }, k = o.keluar || {}, u = o.ulang || {};
    if (m.w === 'gulir' && ada && !blok) r.gulir = 1; else if (ada || J[ky] !== undefined) r.m = { p: ada ? m.p : 'pudar', a: J[ky] !== undefined ? J[ky] : A(m.j, 0, 60, 0), d: A(m.d, .2, 6, 1) }; else if (blok && (an.teks === undefined || an.teks || an.foto)) r.m = { p: '', a: 0, d: A(an.d, .3, 4, 1), ikut: 1 };
    if (u.p) r.u = u; if (k.p && labelAnim(Gerak.KELUAR, k.p)) r.k = k.w === 'waktu' ? { p: k.p, a: A(k.t, 0, 120, 6), d: A(k.d, .2, 6, 1) } : { p: k.p, gulir: 1 };
    r.g = [['kf', 'Garis waktu'], ['jl', 'Jalur']].filter(function (x) { var c = o[x[0]]; return c && Array.isArray(c.t) && c.t.length > 1; }).map(function (x) { var c = o[x[0]]; return { n: x[1], a: A(c.j, 0, 60, 0), d: A(c.d, .2, 60, 4), l: c.l }; }); L.push(r);
  };
  b.hiasan.forEach(function (h) { if (!h.sembunyi) satu('h:' + h.id, namaHias(h.aset, h), gbrHias(h.aset, h.warna), h, false); });
  blokHalaman(b).forEach(function (e) { var k = e.dataset.k, t = e.textContent.replace(/\u200B/g, '').replace(/\s+/g, ' ').trim().slice(0, 26); satu('k:' + k, teksBlok(k) && t ? '“' + t + '”' : namaBlok(k), ik(teksBlok(k) ? 'huruf' : 'kotak'), (b.blok || {})[k] || {}, true); });
  return L.map(function (x, i) { x.i = i; return x; }).sort(function (x, y) { return (x.m ? x.m.a : -1) - (y.m ? y.m.a : -1) || x.i - y.i; });
}
/* animasi otomatis sebuah isi bawaan menurut setelan halaman; dipakai saat waktunya mulai diatur sendiri */
function asalMasuk(b, k) { var e = E.S && E.S.elBlok(b.id, k), a = e && (e.matches('[data-an]') ? e : e.querySelector('[data-an]') || e.closest('[data-an]')), an = Object.assign({}, E.d.tema.anim, b.anim), j = a && a.dataset.an, p = j === 'foto' ? an.foto || 'naik' : j === 'teks' ? { kata: 'tx-kata', huruf: 'tx-huruf', baris: 'tx-baris', tulis: 'tx-tulis' }[an.teks] || 'naik' : 'naik'; return sahMasuk2(p) ? p : 'pudar'; }
function pastiMasuk(b, ky, o) { o.masuk = o.masuk || {}; if (sahMasuk2(o.masuk.p)) return; o.masuk.p = ky[0] === 'k' ? asalMasuk(b, ky.slice(2)) : 'pudar'; if (ky[0] === 'k' && o.masuk.d === undefined) o.masuk.d = Gerak.angka(Object.assign({}, E.d.tema.anim, b.anim).d, .3, 4, 1); }
/* baris dipindah: waktu mulai yang ada dibagikan ulang menurut urutan baru; yang bersamaan disusulkan 0,3 detik */
function urutkanWaktu(ids) { var b = bg(), L = barisWaktu(b).filter(function (x) { return x.m; }), T = L.map(function (x) { return x.m.a; }), t = -1; catat(); pakaiWaktu(b); L.sort(function (x, y) { return ids.indexOf(x.ky) - ids.indexOf(y.ky); }).forEach(function (x, i) { var o = objekKy(b, x.ky); pastiMasuk(b, x.ky, o); t = i ? Math.max(T[i], t + .3) : T[0]; o.masuk.j = bulat(Math.min(60, t)); }); berubah(); gambarKanan(); gambarWaktu(); }
function lamaWaktu(L) { var n = 3; L.forEach(function (x) { if (x.m) n = Math.max(n, x.m.a + x.m.d); if (x.k && !x.k.gulir) n = Math.max(n, x.k.a + x.k.d); x.g.forEach(function (g) { n = Math.max(n, g.a + g.d * (g.l === 'bolak' ? 2 : 1)); }); }); return Math.min(120, Math.ceil(n + .5)); }
/* waktu semua unsur dihitung dari satu saat yang sama; urutan lama diterjemahkan tanpa mengubah hasilnya */
function pakaiWaktu(b) {
  var u = b.urut || {}; if (u.on && u.wk) return; if (u.on) { var J = Gerak.jadwal(b); Object.keys(J).forEach(function (ky) { var k = ky.slice(2), o; if (ky[0] === 'h') o = b.hiasan.filter(function (h) { return h.id === k; })[0]; else { b.blok = b.blok || {}; o = b.blok[k] = bungkusBlok(b.blok[k] || {}); } if (!o) return; o.masuk = o.masuk || {}; if (!sahMasuk2(o.masuk.p)) o.masuk.p = 'pudar'; o.masuk.j = bulat(J[ky]); }); }
  b.urut = { on: 1, wk: 1 }; if (u.ulang) b.urut.ulang = u.ulang; var S = elBag(b.id); if (S) S.querySelectorAll('[data-k]').forEach(function (e) { if ((b.blok || {})[e.dataset.k]) e.__h = b.blok[e.dataset.k]; });
}
function unsurKy(ky) { if (ky[0] === 'h') pilihHiasan(ky.slice(2), E.b); else pilihBlok(ky.slice(2), E.b); return ky[0] === 'h' ? hs() : buatBlok(); }
function kyKini() { return banyak() ? kunciKini() : E.h ? ['h:' + E.h] : blokKini() ? ['k:' + blokKini()] : []; }

/* ---------- memutar: seluruh halaman, atau hanya unsur pilihan */
function putarWaktu(hanya, diam) {
  if (!E || !E.S) return; akhiriSunting(); hentiWaktu(true); var b = bg(), L = barisWaktu(b), P = hanya && hanya.length ? L.filter(function (x) { return hanya.indexOf(x.ky) > -1; }) : L, geser = 0; if (hanya && hanya.length) { if (!P.length) return; geser = Math.min.apply(null, P.map(function (x) { var a = [x.m && !x.m.ikut ? x.m.a : 1e9].concat(x.k && !x.k.gulir && !x.m ? [Math.max(0, x.k.a - 1.5)] : [], x.g.map(function (g) { return g.a; }), x.u || x.gulir || x.m && x.m.ikut || x.k && x.k.gulir ? [x.m && !x.m.ikut ? x.m.a : 0] : []); return Math.min.apply(null, a); })); if (geser > 1e8) geser = 0; }
  var ujung = lamaWaktu(P), gl = P.some(function (x) { return x.k && x.k.gulir; }), lama = Math.min(60, Math.max(ujung - geser, 0) + (gl ? 2.5 : P.some(function (x) { return x.u; }) ? 3 : .3)), kam = b.kam && b.kam.on;
  if (P.length === 1 && !P[0].m && !P[0].u && !P[0].k && !P[0].g.length && !P[0].gulir) { if (!diam) toast('Unsur ini belum punya animasi.'); return; }
  E.S.putar(E.b, { hanya: hanya && hanya.length ? hanya : null, mundur: geser, lama: kam && !hanya ? 0 : lama, akhir: ujung });
  var x = E, t0 = performance.now(), p = x.pw = { id: 0, lama: lama }; var maju = function (t) { if (E !== x || x.pw !== p) return; var d = (t - t0) / 1000; garisKini(d + geser); if (d >= lama) return hentiWaktu(true); p.id = requestAnimationFrame(maju); }; p.id = requestAnimationFrame(maju); tombolWaktu();
}
function hentiWaktu(selesai) { if (!E || !E.pw) return; cancelAnimationFrame(E.pw.id); E.pw = null; garisKini(null); tombolWaktu(); if (!selesai) { E.S.henti3(); gambarBagian(); } }
function garisKini(d) { var g = $('.gw-j'), o = $('.gw-dt'), T = E.gwT || 1; if (g) { g.hidden = d === null || d > T; if (d !== null) g.style.left = Math.min(100, d / T * 100) + '%'; } if (o) o.textContent = (d === null ? 0 : Math.min(d, T)).toFixed(1) + ' / ' + T + ' dtk'; }
function tombolWaktu() { var a = $('[data-a=gwPutar]'), n = terpilihWaktu().length, p = $('[data-a=gwTes]'); if (a) a.innerHTML = E.pw ? ik('tutup') + 'Berhenti' : ik('main') + 'Putar semua'; if (p) { p.disabled = !n; p.innerHTML = ik('main') + 'Tes terpilih' + (n > 1 ? ' (' + n + ')' : ''); } }
function terpilihWaktu() { var L = (E.gwP || []).filter(function (k) { return $('.gw-b[data-ky="' + k + '"]'); }); return L.length ? L : kyKini(); }
Aksi.gwPutar = function () { if (!E || !E.S) return; if (E.pw) return hentiWaktu(); keKanvas(elBag(), false, true); putarWaktu(); }; Aksi.gwTes = function () { putarWaktu(terpilihWaktu()); };
Aksi.edPutar = function () { if (!E || !E.S) return; keKanvas(elBag(), false); putarWaktu(); };
Aksi.edCoba = function () { if (!E || !E.S) return; var k = kyKini(); if (!k.length) return Aksi.edPutar(); keKanvas(elHs() || elBlok(), true); putarWaktu(k); };

/* ---------- panel di bawah kanvas */
Aksi.gwBuka = function () { if (E.gw) return Aksi.gwTutup(); E.gw = true; E.gwP = []; Aksi.edLipat(); E.ed.classList.add('gwb'); var d = document.createElement('section'); d.className = 'gw'; d.setAttribute('aria-label', 'Garis waktu halaman'); $('.kw').appendChild(d); gambarWaktu(); tandaiGw(); setTimeout(function () { if (E && E.gw) keKanvas(elHs() || elBlok() || elBag(), !!kyKini().length); }, 260); };
Aksi.gwTutup = function () { hentiWaktu(); E.gw = false; Pop.tutup(); E.ed.classList.remove('gwb'); var d = $('.gw'); if (d) d.remove(); tandaiGw(); };
function tandaiGw() { var b = $('.zm [data-a=gwBuka]'); if (b) { b.classList.toggle('on', !!E.gw); b.setAttribute('aria-pressed', !!E.gw); } }
var segarAlat = tunda(function () { if (E) tandaiAlat(); }, 120);
var segarWaktu = tunda(function () { if (E && E.gw && !E.gwG) gambarWaktu(); }, 60);
function gambarWaktu() {
  var w = $('.gw'), b = bg(); if (!w || !b) return; var L = barisWaktu(b), T = E.gwT = lamaWaktu(L), y = $('.gw-i', w) ? $('.gw-i', w).scrollTop : 0, pil = kyKini(), u = Undangan2(), P = function (v) { return (v / T * 100).toFixed(3) + '%'; }, i = E.d.bagian.indexOf(b), lg = T <= 8 ? 1 : T <= 20 ? 2 : T <= 50 ? 5 : 10, sk = '', n = L.length; if (E.gwB !== b.id) { E.gwP = []; E.gwB = b.id; y = 0; } for (var t = 0; t <= T; t += lg) sk += '<i style="left:' + P(t) + '">' + t + '</i>';
  var bl = function (x, j, a, d, k, tx, ket) { return '<button type="button" class="gb ' + k + '" data-gw="' + j + '" data-ky="' + x.ky + '" style="left:' + P(a) + ';width:' + P(Math.max(.05, d)) + '" aria-label="' + esc(ket + ': ' + x.nm) + '" title="' + esc(tx) + '"><span>' + esc(tx) + '</span>' + (/^[mk]$/.test(j) ? '<i data-tepi></i>' : '') + '</button>'; };
  w.innerHTML = '<header><button type="button" class="tb k i t" data-a="gwHal" data-d="-1" aria-label="Halaman sebelumnya"' + (i ? '' : ' disabled') + '>' + ik('kiri') + '</button><b class="potong">' + esc(Templat.DEF[b.tipe].label) + '</b><button type="button" class="tb k i t" data-a="gwHal" data-d="1" aria-label="Halaman berikutnya"' + (i < E.d.bagian.length - 1 ? '' : ' disabled') + '>' + ik('kanan') + '</button><button type="button" class="tb k u" data-a="gwPutar"></button><button type="button" class="tb k" data-a="gwTes"></button><output class="gw-dt"></output><button type="button" class="tb k" data-a="gwSusun">' + ik('daftar') + 'Susun</button><button type="button" class="tb k i t" data-a="gwTutup" aria-label="Tutup garis waktu">' + ik('tutup') + '</button></header>' +
    '<div class="gw-i">' + (n ? '<div class="gw-s"><label class="gw-c"><input type="checkbox" data-gwx> Pilih semua</label><div>' + sk + '</div></div>' + L.map(function (x) {
      var on = pil.indexOf(x.ky) > -1, c = E.gwP.indexOf(x.ky) > -1, a0 = x.m ? x.m.a + x.m.d : 0, z = x.k && !x.k.gulir ? Math.max(a0, x.k.a) : T, s = '';
      if (x.m) s += bl(x, 'm', x.m.a, x.m.d, 'm' + (x.m.ikut ? ' ikut' : ''), x.m.ikut ? 'Otomatis' : labelAnim(u.MASUK.concat(MASUK_TEKS), x.m.p), 'Animasi masuk'); else if (!x.gulir) s += '<button type="button" class="gb pl" data-gw="m+" data-ky="' + x.ky + '" style="left:0">+ Masuk</button>';
      if (x.gulir) s += '<button type="button" class="gb m gl" data-gw="m" data-ky="' + x.ky + '" style="left:0">Masuk saat digulir</button>';
      if (z - a0 > .15) s += x.u ? bl(x, 'u', a0, z - a0, 'u', labelAnim(u.ULANG, x.u.p) + ' terus', 'Gerakan di dalam') : '<button type="button" class="gb pl tg" data-gw="u+" data-ky="' + x.ky + '" style="left:' + P(x.m ? a0 : T * .3) + '">+ Gerak</button>';
      x.g.forEach(function (g) { s += '<button type="button" class="gb j" data-gw="j" data-ky="' + x.ky + '" style="left:' + P(g.a) + ';width:' + P(Math.min(T - g.a, g.d * (g.l === 'bolak' ? 2 : 1))) + '" title="' + g.n + '" aria-label="' + g.n + '"></button>'; });
      s += x.k ? (x.k.gulir ? '<button type="button" class="gb k gl kn" data-gw="k" data-ky="' + x.ky + '">Keluar saat digulir</button>' : bl(x, 'k', x.k.a, x.k.d, 'k', labelAnim(Gerak.KELUAR, x.k.p), 'Animasi keluar')) : '<button type="button" class="gb pl kn" data-gw="k+" data-ky="' + x.ky + '">+ Keluar</button>';
      return '<div class="gw-b' + (on ? ' on' : '') + '" data-ky="' + x.ky + '"><div class="gw-n">' + (x.m ? '<span class="pg" data-gwp title="Tarik untuk mengubah urutan masuk">' + ik('geser') + '</span>' : '<span class="pg"></span>') + '<input type="checkbox" data-gwc="' + x.ky + '"' + (c ? ' checked' : '') + ' aria-label="Pilih ' + esc(x.nm) + '"><button type="button" data-a="gwPilih" data-ky="' + x.ky + '"><span class="orn1">' + x.gb + '</span><span class="potong">' + esc(x.nm) + '</span></button></div><div class="gw-t">' + s + '</div></div>'; }).join('') + '<div class="gw-g"><span class="gw-j" hidden></span></div>' : '<p class="redup" style="padding:18px">Halaman ini belum punya unsur.</p>') + '</div>';
  $('.gw-i', w).scrollTop = y; isiMedia(w); tombolWaktu(); tandaiPilih(); if (!E.pw) garisKini(null); if (Pop.el && Pop.n === 'gw') isiPopWaktu();
}
Aksi.gwHal = function (b) { var i = E.d.bagian.indexOf(bg()) + +b.dataset.d, x = E.d.bagian[i]; if (!x) return; hentiWaktu(); pilihBagian(x.id); keKanvas(elBag(), false, true); gambarWaktu(); };
Aksi.gwPilih = function (b) { unsurKy(b.dataset.ky); keKanvas(elHs() || elBlok(), true); gambarWaktu(); };
document.addEventListener('change', function (e) { var k = e.target.dataset && e.target.dataset.gwc; if (!k || !E) return; E.gwP = E.gwP.filter(function (x) { return x !== k; }); if (e.target.checked) E.gwP.push(k); tombolWaktu(); tandaiPilih(); });
/* centang "Pilih semua" di atas daftar; batang milik baris yang dicentang digeser bersama */
document.addEventListener('change', function (e) { if (!E || !e.target.dataset || e.target.dataset.gwx === undefined) return; var on = e.target.checked; E.gwP = []; $$('.gw [data-gwc]').forEach(function (c) { c.checked = on; if (on) E.gwP.push(c.dataset.gwc); }); tombolWaktu(); tandaiPilih(); });
function tandaiPilih() { var a = $('.gw [data-gwx]'); if (!a) return; var C = $$('.gw [data-gwc]'), n = 0; C.forEach(function (c) { if (c.checked) n++; c.closest('.gw-b').classList.toggle('cen', c.checked); }); a.checked = n > 0 && n === C.length; a.indeterminate = n > 0 && n < C.length; }

/* ---------- menyusun otomatis */
Aksi.gwSusun = function (b) { Pop.buka(b, 'susun', '<b>Susun waktu masuk</b><div class="tma" style="border:0;margin:0;padding:0">' + [['sama', 'Bersamaan'], ['susul', 'Susul-menyusul'], ['satu', 'Satu per satu']].map(function (x) { return '<button type="button" data-a="gwAtur" data-k="' + x[0] + '">' + ik(x[0] === 'sama' ? 'lapis' : 'daftar') + x[1] + '</button>'; }).join('') + '</div><label class="cek"><input type="checkbox" data-gwm' + ((bg().urut || {}).on ? ' checked' : '') + '> Hitung dari saat halaman terlihat</label>'); };
Aksi.gwAtur = function (b) { var g = bg(), k = b.dataset.k, L = barisWaktu(g).filter(function (x) { return x.m; }), t = 0; Pop.tutup(); if (!L.length) return toast('Belum ada animasi masuk di halaman ini.'); catat(); pakaiWaktu(g); L.forEach(function (x, i) { var o = objekKy(g, x.ky); pastiMasuk(g, x.ky, o); o.masuk.j = k === 'sama' ? 0 : bulat(Math.min(60, t)); t += k === 'susul' ? .3 : x.m.d; }); berubah(); gambarKanan(); gambarWaktu(); putarWaktu(); };
function objekKy(b, ky) { var k = ky.slice(2), o; if (ky[0] === 'h') return b.hiasan.filter(function (h) { return h.id === k; })[0]; b.blok = b.blok || {}; o = b.blok[k] = bungkusBlok(b.blok[k] || {}); var e = E.S.elBlok(b.id, k); if (e) e.__h = o; return o; }
document.addEventListener('change', function (e) { if (!E || !e.target.dataset || e.target.dataset.gwm === undefined) return; var b = bg(); catat(); if (e.target.checked) pakaiWaktu(b); else { pakaiWaktu(b); b.urut.on = 0; } berubah(); gambarKanan(); });

/* ---------- menarik baris = mengubah urutan masuk */
document.addEventListener('pointerdown', function (e) {
  var p = e.target.closest && e.target.closest('[data-gwp]'); if (!p || !E || e.button) return; e.preventDefault(); var k = p.closest('.gw-b'), l = k.parentNode, x = E, ids = function () { return Array.from(l.querySelectorAll('.gw-b')).map(function (y) { return y.dataset.ky; }); }, a0 = ids().join(); hentiWaktu(true); x.gwG = true; k.classList.add('angkat'); E.fr.style.pointerEvents = 'none';
  var g = function (m) { var t = null; Array.from(l.querySelectorAll('.gw-b')).forEach(function (y) { if (y === k || t) return; var r = y.getBoundingClientRect(); if (m.clientY < r.top + r.height / 2) t = y; }); t = t || l.querySelector('.gw-g'); if (k.nextElementSibling !== t) l.insertBefore(k, t); var s = l.getBoundingClientRect(); if (m.clientY > s.bottom - 24) l.scrollTop += 7; if (m.clientY < s.top + 40) l.scrollTop -= 7; };
  var s = function () { removeEventListener('pointermove', g); removeEventListener('pointerup', s); removeEventListener('pointercancel', s); x.fr.style.pointerEvents = ''; x.gwG = false; if (E !== x || !l.isConnected) return; k.classList.remove('angkat'); var a = ids(); if (a.join() !== a0) urutkanWaktu(a); }; addEventListener('pointermove', g); addEventListener('pointerup', s); addEventListener('pointercancel', s);
});

/* ---------- menarik batang: badan = waktu mulai, tepi kanan = lama; ketuk = pilih jenis animasi */
var GW = null;
document.addEventListener('pointerdown', function (e) {
  var a = e.target.closest && e.target.closest('.gb[data-gw]'); if (!a || !E || e.button) return; var j = a.dataset.gw, x = barisWaktu(bg()).filter(function (y) { return y.ky === a.dataset.ky; })[0]; if (!x || !/^[mk]$/.test(j) || !x[j] || x[j].gulir) return;
  GW = { a: a, x: x, j: j, tepi: 'tepi' in e.target.dataset, x0: e.clientX, w: a.parentNode.clientWidth, T: E.gwT, s: x[j].a, d: x[j].d, id: e.pointerId }; var rb = rombonganGw(x); if (rb && a.offsetWidth < 64) GW.tepi = false; if (!GW.tepi) GW.R = rb; E.gwG = true; try { a.setPointerCapture(e.pointerId); } catch (z) { }
});
document.addEventListener('pointermove', function (e) {
  if (!GW || GW.id !== e.pointerId) return; var dx = e.clientX - GW.x0; if (!GW.gerak && Math.abs(dx) < 4) return; GW.gerak = true; if (GW.R) return geserRombongan(dx); var v = dx / GW.w * GW.T, q = function (n) { return Math.round(n * 10) / 10; }, min = GW.j === 'k' && GW.x.m ? GW.x.m.a + GW.x.m.d : 0; if (GW.tepi) GW.d1 = Math.max(.2, Math.min(6, q(GW.d + v))); else GW.s1 = Math.max(q(min), Math.min(GW.j === 'm' ? 60 : 120, q(GW.s + v)));
  var s = GW.s1 === undefined ? GW.s : GW.s1, d = GW.d1 || GW.d; GW.a.style.left = s / GW.T * 100 + '%'; GW.a.style.width = d / GW.T * 100 + '%'; GW.a.classList.add('seret'); GW.a.dataset.w = GW.tepi ? 'lama ' + d.toFixed(1) + ' dtk' : 'mulai ' + s.toFixed(1) + ' dtk';
});
/* beberapa baris sekaligus: semua waktunya (masuk, gerak, keluar) maju atau mundur dengan jarak yang sama */
function rombonganGw(x) {
  var K = terpilihWaktu(); if (K.length < 2 || K.indexOf(x.ky) < 0) return null; var L = barisWaktu(bg()).filter(function (y) { return K.indexOf(y.ky) > -1 && (y.m || y.k && !y.k.gulir || y.g.length); }); if (L.length < 2) return null; var a = 1e9, z = 1e9;
  L.forEach(function (y) { if (y.m) { a = Math.min(a, y.m.a); z = Math.min(z, 60 - y.m.a); } if (y.k && !y.k.gulir) { a = Math.min(a, y.k.a); z = Math.min(z, 120 - y.k.a); } y.g.forEach(function (g) { a = Math.min(a, g.a); z = Math.min(z, 60 - g.a); }); });
  return { L: L, min: -a, max: Math.max(0, z), v: 0, B: L.reduce(function (n, y) { return n.concat($$('.gw-b[data-ky="' + y.ky + '"] .gb').filter(function (b) { return /^[mkuj]$/.test(b.dataset.gw) && !b.classList.contains('gl'); })); }, []).map(function (b) { return [b, parseFloat(b.style.left) || 0]; }) };
}
function geserRombongan(dx) { var R = GW.R; R.v = Math.max(R.min, Math.min(R.max, Math.round(dx / GW.w * GW.T * 10) / 10)); R.B.forEach(function (b) { b[0].style.left = b[1] + R.v / GW.T * 100 + '%'; }); GW.a.classList.add('seret'); GW.a.dataset.w = R.L.length + ' baris ' + (R.v < 0 ? '−' : '+') + Math.abs(R.v).toFixed(1) + ' dtk'; }
function simpanRombongan(g) {
  var v = g.R.v, b = bg(); if (!v) return gambarWaktu(); catat(); pakaiWaktu(b);
  g.R.L.forEach(function (y) { var o = objekKy(b, y.ky); if (!o) return; if (y.m) { pastiMasuk(b, y.ky, o); o.masuk.j = bulat(Math.max(0, y.m.a + v)); } if (y.k && !y.k.gulir) o.keluar.t = bulat(Math.max(0, y.k.a + v)); ['kf', 'jl'].forEach(function (n) { var c = o[n]; if (c && Array.isArray(c.t) && c.t.length > 1) c.j = bulat(Math.max(0, Gerak.angka(c.j, 0, 60, 0) + v)); }); });
  berubah(); gambarKanan(); gambarWaktu();
}
function lepasGw(e) {
  if (!GW || GW.id !== e.pointerId) return; var g = GW; GW = null; if (!E) return; E.gwG = false; if (!g.gerak) return; E.gwK = Date.now(); if (e.type === 'pointercancel') return gambarWaktu(); if (g.R) return simpanRombongan(g); catat(); var b = bg(), o; pakaiWaktu(b); o = unsurKy(g.x.ky);
  if (g.j === 'm') { pastiMasuk(b, g.x.ky, o); if (g.s1 !== undefined) o.masuk.j = g.s1; if (g.d1) o.masuk.d = g.d1; var ak = Gerak.angka(o.masuk.j, 0, 60, 0) + Gerak.angka(o.masuk.d, .2, 6, 1); if (o.keluar && o.keluar.p && o.keluar.w === 'waktu' && Gerak.angka(o.keluar.t, 0, 120, 6) < ak) o.keluar.t = bulat(ak); } else { if (g.s1 !== undefined) o.keluar.t = g.s1; if (g.d1) o.keluar.d = g.d1; }
  berubah(); gambarKanan(); gambarWaktu();
}
document.addEventListener('pointerup', lepasGw); document.addEventListener('pointercancel', lepasGw);
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('.gb[data-gw]'); if (!a || !E) return; if (E.gwK && Date.now() - E.gwK < 250) return; var j = a.dataset.gw, ky = a.dataset.ky, r = a.getBoundingClientRect(), b = bg(), x, o; if (j === 'j') { unsurKy(ky); E.kanan = 'jalur'; tandaiKanvas(); gambarKanan(); if (innerWidth <= 900) Aksi.gwTutup(); return bukaPanel('kn'); }
  if (!b || !barisWaktu(b).some(function (y) { return y.ky === ky; })) return gambarWaktu();      // unsur sudah dihapus atau halaman baru saja berganti
  if (/\+$/.test(j) || (b.urut || {}).on && !b.urut.wk) catat(); if ((b.urut || {}).on) pakaiWaktu(b); x = barisWaktu(b).filter(function (y) { return y.ky === ky; })[0]; o = unsurKy(ky);
  if (j === 'm+') { o.masuk = Object.assign({}, o.masuk, { p: 'naik', d: 1, j: 0 }); delete o.masuk.w; } else if (j === 'u+') o.ulang = gerakAwal(o.ulang, 'ayun', ky[0] === 'h'); else if (j === 'k+') o.keluar = Object.assign({}, o.keluar, { p: 'pudar', w: 'waktu', t: bulat(Math.max(E.gwT, (x.m ? x.m.a + x.m.d : 0) + 2)), d: 1 });
  if (/\+$/.test(j)) { gambarBagian(); berubah(); gambarKanan(); setTimeout(function () { if (E) putarWaktu([ky], true); }, 60); } gambarWaktu(); E.gwJ = j[0]; Pop.buka({ getBoundingClientRect: function () { return r; }, focus: function () { } }, 'gw', '<div></div>'); if (Pop.el) { isiPopWaktu(); var p = Pop.el, h = p.offsetHeight, t = r.top - h - 8; p.style.top = Math.max(8, t < 8 ? Math.min(innerHeight - h - 8, r.bottom + 6) : t) + 'px'; }
});
/* gerakan baru langsung cukup terlihat; undangan lama tidak diubah */
function gerakAwal(u, p, hias) { var o = Object.assign({}, u, { p: p }); if (!(u && u.p)) { if (o.d === undefined || o.d === 5 || o.d === 6) o.d = p === 'putar' ? 10 : 4; if (hias && o.k === undefined && p !== 'putar') o.k = p === 'ayun' ? 3 : 1.5; } return o; }
function isiPopWaktu() {
  var p = Pop.el, j = E.gwJ, o = E.h ? hs() : blokKini() ? nilaiBlok() : null; if (!p || !o) return Pop.tutup(); var a = E.h ? 'H' : 'T', u = Undangan2(), y = $('.cps', p) ? p.scrollTop : 0, s, bersama = (bg().urut || {}).on, m = o.masuk || {};
  if (j === 'm') s = '<b>Animasi masuk</b>' + K.pil('Gerakan', a + '.masuk.p', (a === 'T' ? [['', 'Otomatis']] : [['', 'Tanpa']]).concat(u.MASUK.filter(function (x) { return x[0]; }), a === 'T' ? teksBlok(blokKini()) ? MASUK_TEKS : [] : o.aset === 'teks' ? MASUK_TEKS : []), '') + (m.p ? (m.w === 'gulir' ? '<p class="kcl redup">Mengikuti guliran tamu.</p>' : K.geser(bersama ? 'Mulai pada detik' : 'Muncul setelah', a + '.masuk.j', 0, 20, .1, 0, bersama ? '' : 'detik') + K.geser('Lama', a + '.masuk.d', .2, 6, .1, 1, 'detik')) + K.geser('Kekuatan', a + '.masuk.k', .2, 2, .1, 1) : a === 'T' ? K.geser('Mulai pada detik', 'T.masuk.j', 0, 20, .1, 0) + K.geser('Lama', 'T.masuk.d', .2, 6, .1, 1, 'detik') : '');
  else if (j === 'u') s = '<b>Gerakan di dalam</b>' + K.pil('Gerakan', a + '.ulang.p', u.ULANG, '') + ((o.ulang || {}).p ? K.geser('Lama satu putaran', a + '.ulang.d', 1, 60, .5, 6, 'detik') + (a === 'H' && o.ulang.p !== 'putar' ? K.geser('Kekuatan', 'H.ulang.k', .1, 10, .1, 1, 'kali') : '') : '');
  else s = '<b>Animasi keluar</b>' + K.pil('Gerakan', a + '.keluar.p', Gerak.KELUAR, '') + ((o.keluar || {}).p ? K.pil('Kapan', a + '.keluar.w', [['waktu', 'Pada detik'], ['', 'Saat digulir pergi']], '') + (o.keluar.w === 'waktu' ? K.geser('Keluar pada detik', a + '.keluar.t', 0, 60, .1, 6) : '') + K.geser('Lama', a + '.keluar.d', .2, 6, .1, 1, 'detik') : '');
  p.innerHTML = s + '<button type="button" class="tb k u" data-a="edCoba">' + ik('main') + 'Coba</button>'; p.scrollTop = y;
}
