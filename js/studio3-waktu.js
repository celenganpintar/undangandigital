/* studio3-waktu.js — v2.9.0: garis waktu adegan, garis bantu, pilih banyak, paket animasi, dan isi tulisan bawaan di Studio 3D. */

/* ---------- riwayat menyimpan halaman dan data acara bersama-sama */
function beku3() { return JSON.stringify([St3.b, St3.acara]); }
function cair3(s) { var z = St3, v = JSON.parse(s); z.b = v[0]; Object.keys(z.acara).forEach(function (k) { delete z.acara[k]; }); Object.assign(z.acara, v[1]); }

/* ---------- pilih banyak. z.h = 'banyak' dan z.L = daftar id */
function banyak3() { var z = St3; return z.h === 'banyak' && z.L ? z.b.hiasan.filter(function (h) { return z.L.indexOf(h.id) > -1; }) : []; }
function pilihBanyak3(L) { var z = St3; henti3s(); L = L.filter(function (id, i) { return L.indexOf(id) === i && z.b.hiasan.some(function (h) { return h.id === id; }); }); z.L = L; z.h = L.length > 1 ? 'banyak' : L[0] || ''; if (z.v === 'kam') z.m = 'el'; tatap3(); gambar3(); }
function tambahPilih3(id) { var z = St3, L = z.h === 'banyak' ? z.L.slice() : hs3() ? [z.h] : [], i = L.indexOf(id); if (!id || id.slice(0, 2) === 'k:') return bisik3('Isi bawaan dipilih satu per satu', true); if (i > -1) L.splice(i, 1); else L.push(id); pilihBanyak3(L); }
/* letak yang terlihat di layar pratinjau (px HP 390) */
function rupaLayar3(h) { var r = elH3(h.id).getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }
function geserLayar3(h, dx, dy) { var z = St3, s = z.S.tiga.skala(h, z.b.kam, kini3()).s; if (!s || h.kunci) return; h.x = bulat(Math.max(-890, Math.min(890, h.x + dx / s / (lebarHP3()/100)))); h.y = bulat(Math.max(-100, Math.min(900, h.y + dy / s / (lebarHP3()/100) * (h.dasar ? -1 : 1)))); z.S.gayaHiasan(elH3(h.id), h); }
function rata3(k) {
  var z = St3, L = banyak3(), h = hs3(), sendiri = !L.length; if (sendiri && h) L = [h]; if (!L.length) return; henti3s(); catat3(); var R = L.map(rupaLayar3), K = sendiri ? { l: 0, t: 0, r: lebarHP3(), b: tinggiHP3() } : { l: Math.min.apply(0, R.map(function (r) { return r.l; })), t: Math.min.apply(0, R.map(function (r) { return r.t; })), r: Math.max.apply(0, R.map(function (r) { return r.l + r.w; })), b: Math.max.apply(0, R.map(function (r) { return r.t + r.h; })) };
  if (k === 'sebarX' || k === 'sebarY') { var x = k === 'sebarX', p = x ? 'l' : 't', q = x ? 'w' : 'h', U = L.map(function (h, i) { return { h: h, r: R[i] }; }).sort(function (a, b) { return a.r[p] + a.r[q] / 2 - b.r[p] - b.r[q] / 2; }), a = U[0].r[p] + U[0].r[q] / 2, e = U[U.length - 1], n = (e.r[p] + e.r[q] / 2 - a) / (U.length - 1); U.forEach(function (u, i) { var d = a + n * i - u.r[p] - u.r[q] / 2; geserLayar3(u.h, x ? d : 0, x ? 0 : d); }); }
  else L.forEach(function (h, i) { var r = R[i], dx = 0, dy = 0; if (k === 'kiri') dx = K.l - r.l; if (k === 'tengah') dx = (K.l + K.r) / 2 - r.l - r.w / 2; if (k === 'kanan') dx = K.r - r.l - r.w; if (k === 'atas') dy = K.t - r.t; if (k === 'pusat') dy = (K.t + K.b) / 2 - r.t - r.h / 2; if (k === 'bawah') dy = K.b - r.t - r.h; geserLayar3(h, dx, dy); });
  tatap3(); gambar3();
}
function tombolRata3(n) { return '<div class="rta" role="group" aria-label="Ratakan">' + RATA.concat(n > 2 ? [['sebarX', 'Jarak mendatar sama', 'geser4'], ['sebarY', 'Jarak tegak sama', 'spasi']] : []).map(function (x) { return '<button type="button" data-s="rata" data-k="' + x[0] + '" aria-label="' + x[1] + '" title="' + x[1] + '">' + ik(x[2] || 'r-' + x[0]) + '</button>'; }).join('') + '</div>'; }
function panelBanyak3() { var n = St3.L.length; return '<div class="s3b"><h3>' + n + ' dipilih</h3><button type="button" class="tb k" data-s="lepas">Selesai</button></div><div class="baris s3ik">' + tbI3('dup', 'salin', 'Duplikat') + tbI3('perkecil', 'minus', 'Kecilkan') + tbI3('perbesar', 'tambah', 'Besarkan') + tbI3('buang', 'hapus', 'Hapus') + '</div><h3>Ratakan</h3>' + tombolRata3(n) + '<h3>Animasi</h3><button type="button" class="tb k u" data-s="paket">' + ik('efek') + 'Paket animasi untuk yang dipilih</button><button type="button" class="tb k" data-s="giliran">' + ik('daftar') + 'Muncul bergiliran</button><p class="redup">Seret salah satu untuk memindahkan semuanya. Ketuk objek lain untuk menambah atau melepas pilihan.</p>'; }

/* ---------- garis bantu: menempel ke tepi dan tengah layar serta objek lain. Tahan Alt untuk bebas */
function mulaiSeret3() {
  var z = St3, L = z.h === 'banyak' ? banyak3() : hs3() ? [hs3()] : [], q = !L.length && blok3(), E0 = L.map(function (h) { return elH3(h.id); }).concat(q ? [elB3()] : []); if (!E0.length) return null; if (L.length === 1 && L[0].kunci) { bisik3('Elemen ini dikunci', true); return null; } catat3();
  var R = E0.map(function (e) { return e.getBoundingClientRect(); }), K = { l: Math.min.apply(0, R.map(function (r) { return r.left; })), t: Math.min.apply(0, R.map(function (r) { return r.top; })), r: Math.max.apply(0, R.map(function (r) { return r.right; })), b: Math.max.apply(0, R.map(function (r) { return r.bottom; })) }, aman = lebarHP3() * .06, X = [0, aman, (lebarHP3()/2), lebarHP3() - aman, lebarHP3()], Y = [0, aman, (tinggiHP3()/2), tinggiHP3() - aman, tinggiHP3()], p = kini3();
  Array.from(z.doc.querySelectorAll('.hs,.isi [data-k]')).forEach(function (e) { if (E0.indexOf(e) > -1 || E0.some(function (y) { return y.contains(e) || e.contains(y); })) return; if (z.w.getComputedStyle(e).visibility === 'hidden' || e.__h && e.dataset.h && !diAdegan3(e.__h, p)) return; var r = e.getBoundingClientRect(); if (r.width < 4 || r.width > 380 && r.height > 600 || r.right < 0 || r.left > lebarHP3()) return; X.push(r.left, r.left + r.width / 2, r.right); Y.push(r.top, r.top + r.height / 2, r.bottom); });
  return { L: L.map(function (h) { return { h: h, x: h.x, y: h.y, s: z.S.tiga.skala(h, z.b.kam, p).s }; }), q: q && { o: q, x: +q.x || 0, y: +q.y || 0 }, K: K, X: X, Y: Y };
}
function seret3(S, dx, dy, bebas) {
  var z = St3, tol = 6 / Math.max(.4, z.skala), cari = function (L, a, b, d) { var m = null, j = tol; [a, (a + b) / 2, b].forEach(function (v) { L.forEach(function (g) { var s = Math.abs(v + d - g); if (s < j) { j = s; m = { g: g, d: g - v }; } }); }); return m; }, lepasG = bebas || z.tempel === 0, mx = lepasG ? null : cari(S.X, S.K.l, S.K.r, dx), my = lepasG ? null : cari(S.Y, S.K.t, S.K.b, dy); if (mx) dx = mx.d; if (my) dy = my.d; garis3(mx && mx.g, my && my.g);
  S.L.forEach(function (o) { if (!o.s || o.h.kunci) return; o.h.x = bulat(Math.max(-890, Math.min(890, o.x + dx / o.s / (lebarHP3()/100)))); o.h.y = bulat(Math.max(-100, Math.min(900, o.y + dy / o.s / (lebarHP3()/100) * (o.h.dasar ? -1 : 1)))); z.S.gayaHiasan(elH3(o.h.id), o.h); }); if (S.q) { S.q.o.x = bulat(Math.max(-400, Math.min(400, S.q.x + dx / skalaIsi3() / (lebarHP3()/100)))); S.q.o.y = bulat(Math.max(-900, Math.min(900, S.q.y + dy / skalaIsi3() / (lebarHP3()/100)))); z.S.gayaBlok(elB3(), S.q.o); } tatap3();
}
function garis3(x, y) { var z = St3, k = $('.s3k', z.el), f = z.fr.getBoundingClientRect(), r = k.getBoundingClientRect(), L = [['x', x], ['y', y]]; $$('.s3gb', k).forEach(function (e) { e.remove(); }); L.forEach(function (g) { if (typeof g[1] !== 'number') return; var i = document.createElement('i'); i.className = 's3gb ' + g[0]; i.style[g[0] === 'x' ? 'left' : 'top'] = (g[0] === 'x' ? f.left - r.left : f.top - r.top) + g[1] * z.skala + 'px'; k.appendChild(i); }); }
/* kotak pilih dengan mouse, dan bingkai tiap objek yang ikut terpilih */
function kotakPilih3(a, b) { var z = St3, k = $('.s3k', z.el), m = $('.s3mq', k), f = z.fr.getBoundingClientRect(), r = k.getBoundingClientRect(); if (!a) { if (m) m.remove(); return; } if (!m) { m = document.createElement('i'); m.className = 's3mq'; k.appendChild(m); } m.style.cssText = 'left:' + (f.left - r.left + Math.min(a[0], b[0]) * z.skala) + 'px;top:' + (f.top - r.top + Math.min(a[1], b[1]) * z.skala) + 'px;width:' + Math.abs(a[0] - b[0]) * z.skala + 'px;height:' + Math.abs(a[1] - b[1]) * z.skala + 'px'; }
function dalamKotak3(a, b) { var l = Math.min(a[0], b[0]), t = Math.min(a[1], b[1]), r = Math.max(a[0], b[0]), d = Math.max(a[1], b[1]); return isiAdegan3(kini3()).filter(function (h) { if (h.kunci) return false; var q = rupaLayar3(h), x = q.l + q.w / 2, y = q.t + q.h / 2; return x > l && x < r && y > t && y < d; }).map(function (h) { return h.id; }); }
function bingkaiBanyak3() { var z = St3, k = $('.s3k', z.el), f, r; $$('.s3bb', k).forEach(function (e) { e.remove(); }); if (z.main || z.v === 'tum' || z.h !== 'banyak') return; f = z.fr.getBoundingClientRect(); r = k.getBoundingClientRect(); banyak3().forEach(function (h) { var q = rupaLayar3(h), i = document.createElement('i'); i.className = 's3bb'; i.style.cssText = 'left:' + (f.left - r.left + q.l * z.skala) + 'px;top:' + (f.top - r.top + q.t * z.skala) + 'px;width:' + q.w * z.skala + 'px;height:' + q.h * z.skala + 'px'; k.appendChild(i); }); }

/* ---------- garis waktu adegan yang sedang dibuka */
function semuBlok3(o) { return Object.assign({}, o, { di: St3.S.tiga.isiDi(St3.b) }); }
function barisWaktu3() {
  var z = St3, p = kini3(), J = z.S && z.S.tiga.jadwal(z.b), i = z.i, a0, D, L; if (!J) return null; a0 = J.J[i].b; L = z.b.hiasan.filter(function (h) { return !h.sembunyi && diAdegan3(h, p); }).sort(function (a, b) { return b.z - a.z; }).map(function (h) { return { id: h.id, o: h, B: z.S.tiga.babak(J, h), n: namaHias(h.aset, h) }; });
  var B = z.b.blok && typeof z.b.blok === 'object' ? z.b.blok : {}; Object.keys(B).forEach(function (k) { var o = B[k]; if (o && (o.m3 && o.m3.p || o.k3 && o.k3.p || o.g3 && o.g3.p) && z.S.elBlok(z.b.id, k)) { var s = semuBlok3(o); if (!s.di || !s.di.length || s.di.indexOf(p.id) > -1) L.push({ id: 'k:' + k, o: o, B: z.S.tiga.babak(J, s), n: namaBlok(k) }); } });
  L = L.filter(function (x) { return x.B; }); D = L.reduce(function (m, x) { return Math.max(m, (x.B.g ? x.B.b + x.B.gd : x.B.b) - a0, x.B.k ? x.B.c + x.B.kd - a0 : 0); }, +p.t || .5); return { L: L, D: Math.max(2, Math.ceil((D + .4) * 2) / 2), a0: a0, t: +p.t || 0 };
}
function garisWaktu3() {
  var z = St3, w = $('.s3gw', z.el), y = w && $('.s3gi', w) ? $('.s3gi', w).scrollTop : 0, W, s; if (!w) return; z.el.classList.toggle('gwk', !!z.gw); w.hidden = !z.gw; if (!z.gw || z.v === 'tum') { w.hidden = true; return; } W = barisWaktu3(); if (!W) return; var P = function (t) { return (t / W.D * 100).toFixed(2) + '%'; };
  var btg = function (k, a, d, l, t) { a -= W.a0; if (a + d <= 0) return ''; var x = Math.max(0, a); return '<button type="button" class="s3gx ' + k + '" data-w="' + k + '" style="left:' + P(x) + ';width:' + P(Math.min(W.D, a + d) - x) + '" title="' + t + '"><span>' + l + '</span>' + (k === 'n' ? '' : '<i data-u="1"></i>') + '</button>'; };
  s = '<div class="s3gr"><b>Adegan ' + (z.i + 1) + '</b><div>' + Array.from({ length: Math.floor(W.D) + 1 }, function (_, i) { return '<i style="left:' + P(i) + '">' + i + '</i>'; }).join('') + '</div></div><div class="s3gi">' + (W.L.length ? '' : '<p>Belum ada objek di adegan ini.</p>') + W.L.map(function (x) { var B = x.B, o = x.o; return '<div class="s3gl' + (z.h === x.id ? ' on' : '') + '" data-id="' + x.id + '"><button type="button" data-s="unsur" data-id="' + x.id + '" class="potong">' + esc(x.n) + '</button><div>' + (B.m ? btg('m', B.a, B.b - B.a, 'Masuk', 'Tarik untuk mengubah waktu masuk') : btg('n', B.a, .25, '', 'Tarik untuk menunda muncul')) + (B.g ? btg('g', B.b, B.gd, 'Gerak', 'Tarik tepi kanan untuk mengubah lama') : '') + (B.k ? btg('k', B.c, B.kd, 'Keluar', 'Tarik untuk mengubah waktu keluar') : '') + (B.b < W.a0 - .01 && !B.k && !(B.g && B.b + B.gd > W.a0) ? '<small>Sudah tampil sejak adegan sebelumnya</small>' : '') + '</div></div>'; }).join('') + '</div><button type="button" class="s3ge" data-w="t" style="--p:' + (W.t / W.D).toFixed(4) + '" title="Tarik untuk mengubah lama adegan" aria-label="Akhir adegan, ' + tulis3(W.t, ' detik') + '"><span>' + tulis3(W.t, ' dtk') + '</span></button><i class="s3ph" hidden></i>';
  w.innerHTML = s; w.__D = W; $('.s3gi', w).scrollTop = y;
}
function jam3(t) { var z = St3, w = z && $('.s3gw', z.el), h = w && $('.s3ph', w), W = w && w.__D; if (!h || w.hidden || !W) return; var u = t - W.a0; h.hidden = u < 0 || u > W.D || z.mi !== z.i; h.style.setProperty('--p', (u / W.D).toFixed(4)); }
function pasangWaktu3(z) {
  var w = $('.s3gw', z.el), T = null; w.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('[data-w]'), l, id, o; if (!t || e.button || !z.S) return; e.preventDefault(); henti3s(); l = t.closest('.s3gl'); id = l && l.dataset.id; o = !l ? kini3() : id.slice(0, 2) === 'k:' ? z.b.blok[id.slice(2)] : z.b.hiasan.filter(function (h) { return h.id === id; })[0]; if (!o) return; var W = w.__D, x = W.L.filter(function (y) { return y.id === id; })[0], lb = $('.s3gr>div', w).clientWidth; try { t.setPointerCapture(e.pointerId); } catch (y) { }
    catat3(); T = { p: e.pointerId, t: t, k: t.dataset.w, u: !!e.target.closest('[data-u]'), id: id, o: o, x: e.clientX, f: W.D / lb, W: W, B: x && x.B, tn: +o.tn || 0, md: +(o.m3 || {}).d || 1, gd: +(o.g3 || {}).d || 2, kd: +(o.k3 || {}).d || 1, c: x ? x.B.c : 0, d: +o.t || 0, l0: t.offsetLeft, w0: t.offsetWidth };
  });
  w.addEventListener('pointermove', function (e) {
    if (!T || e.pointerId !== T.p) return; var d = (e.clientX - T.x) * T.f, o = T.o, r = function (v, a, b) { return Math.round(Math.max(a, Math.min(b, v)) * 10) / 10; }, g = false, v; if (!T.jln && Math.abs(e.clientX - T.x) < 3) return; T.jln = 1;
    if (T.k === 't') { v = o.t = r(T.d + d, 0, 12); T.t.style.setProperty('--p', v / T.W.D); $('span', T.t).textContent = tulis3(v, ' dtk'); return; }
    if (T.k === 'm' && T.u) { v = o.m3.d = r(T.md + d, .2, 6); g = v - T.md; } else if (T.k === 'm' || T.k === 'n') { v = r(T.tn + d, 0, 10); if (v) o.tn = v; else delete o.tn; T.t.style.left = (T.l0 + (v - T.tn) / T.f) + 'px'; } else if (T.k === 'g') { v = o.g3.d = r(T.gd + d, .3, 15); g = v - T.gd; } else if (T.u) { v = o.k3.d = r(T.kd + d, .2, 6); g = v - T.kd; } else { v = o.k3.t = r(T.c + d - T.B.a, Math.max(.1, T.B.b - T.B.a), 20); T.t.style.left = (T.l0 + (v - (T.c - T.B.a)) / T.f) + 'px'; }
    if (g !== false) T.t.style.width = T.w0 + g / T.f + 'px'; $('span', T.t).textContent = tulis3(v, ' dtk'); T.t.classList.add('seret');
  });
  var lepas = function (e) { if (!T || e.pointerId !== T.p) return; var t = T; T = null; z.kk = ''; if (!t.jln) { z.undo.pop(); if (t.id) pilih3(t.id); return; } if (t.id) { cukup3(t.id.slice(0, 2) === 'k:' ? semuBlok3(t.o) : t.o); z.h = t.id; if (z.v === 'kam') z.m = 'el'; } tatap3(); gambar3(); }; w.addEventListener('pointerup', lepas); w.addEventListener('pointercancel', lepas);
}

/* ---------- paket animasi. [nama, keterangan, gambar, tulisan, gerak terus, keluar] */
var PAKET3 = {
  elegan: ['Elegan', 'Memudar pelan, tulisan naik lembut', function () { return { p: 'pudar', d: 1.4 }; }, { p: 'naik', d: 1.1, k: .5 }, null, 'pudar'],
  romantis: ['Romantis', 'Masuk dari dua sisi dan melayang', function (h, x) { return { p: x < 45 ? 'geser-kiri' : x > 55 ? 'geser-kanan' : 'membesar', d: 1.4, k: .7 }; }, { p: 'sapu', d: 1.4 }, { p: 'melayang', d: 6, k: .8 }, 'pudar'],
  ceria: ['Ceria', 'Memantul, tulisan per huruf', function () { return { p: 'pantul', d: 1 }; }, { p: 'huruf', d: 1.2 }, { p: 'denyut', d: 3, k: 1 }, 'mengecil'],
  sinematik: ['Sinematik', 'Dari buram ke jelas, bergerak pelan', function () { return { p: 'blur', d: 1.6 }; }, { p: 'kata', d: 1.6 }, null, 'blur', { p: 'besar', k: 4, d: 5 }],
  megah: ['Megah', 'Membesar satu per satu', function () { return { p: 'membesar', d: 1.3, k: 1.6 }; }, { p: 'membesar', d: 1, k: 1.2 }, null, 'membesar'],
  tanpa: ['Tanpa animasi', 'Hapus semua animasi objek', null, null, null, '']
};
function pakaiPaket3(k, H, P) {
  var X = PAKET3[k], n = 0; H.forEach(function (q) {
    var p = q.p, i = P.indexOf(p), lanjut = P[i + 1], L = q.L.slice().sort(function (a, b) { return a.y - b.y; }), G = L.filter(function (h) { return h.aset !== 'teks'; }), T = L.filter(function (h) { return h.aset === 'teks'; }), jd = Math.min(.25, 2 / Math.max(1, G.length)), jt = Math.min(.6, 4 / Math.max(1, T.length)), awal = G.length ? .5 : 0;
    L.forEach(function (h) { var teks = h.aset === 'teks', penuh = !teks && h.lebar >= 95, j = teks ? T.indexOf(h) : G.indexOf(h); n++; ['m3', 'k3', 'g3', 'tn', 'keluar'].forEach(function (y) { delete h[y]; }); h.masuk = {}; h.ulang = {}; if (k === 'tanpa') return; h.m3 = penuh ? { p: 'pudar', d: 1 } : teks ? Object.assign({}, X[3]) : X[2](h, h.x + h.lebar / 2 - (+p.x || 0)); var t = Math.round((penuh ? 0 : teks ? awal + j * jt : j * jd) * 10) / 10; if (t) h.tn = t; if (X[4] && !teks && !penuh) h.ulang = Object.assign({}, X[4]); if (X[6] && !teks) h.g3 = Object.assign({}, X[6]);
      /* saat kamera menembus ke lapis berikutnya, gambar sudah melewati kamera dengan sendirinya */
      if (lanjut && lanjut.g !== 'maju' && (!Array.isArray(h.di) || h.di.length < 2)) h.k3 = { p: X[5], d: .7 }; cukup3(h); });
  }); return n;
}
function bukaPaket3() {
  var z = St3, B = banyak3(), P = z.b.kam.pos, semua = false; Modal.buka({ judul: 'Paket animasi', kaki: false, isi: '<p class="redup">' + (B.length ? 'Dipakai untuk ' + B.length + ' objek yang dipilih.' : 'Animasi objek diganti. Bisa diurungkan dan disesuaikan lagi satu per satu.') + '</p>' + (B.length || P.length < 2 ? '' : '<div class="sub-t"><button type="button" data-pk="ini" class="on">Adegan ini</button><button type="button" data-pk="semua">Semua adegan</button></div>') + '<div class="pkt">' + Object.keys(PAKET3).map(function (k) { return '<button type="button" data-pk3="' + k + '"><b>' + PAKET3[k][0] + '</b><small>' + PAKET3[k][1] + '</small></button>'; }).join('') + '</div>', pasang: function (f, m) { f.addEventListener('click', function (e) {
    var s = e.target.closest('[data-pk]'), t = e.target.closest('[data-pk3]'), H; if (s) { semua = s.dataset.pk === 'semua'; $$('[data-pk]', f).forEach(function (b) { b.classList.toggle('on', b === s); }); } if (!t || St3 !== z) return; m.tutup(true); henti3s(); catat3(); if (B.length) H = [{ p: kini3(), L: B }]; else H = (semua ? P : [kini3()]).map(function (p) { return { p: p, L: z.b.hiasan.filter(function (h) { return !h.sembunyi && diAdegan3(h, p) && (!semua || P[adeganAwal3(h)] === p); }) }; });
    var n = pakaiPaket3(t.dataset.pk3, H, P); ulang3(); gambar3(); if (!n) return toast('Belum ada objek di sini.'); if (t.dataset.pk3 === 'tanpa') return toast('Animasi dihapus'); if (semua) Tindak3.putar(); else jalan3s(z.i, z.i);
  }); } });
}

/* ---------- isi tulisan bawaan dan data acara */
function dataDi3(t) { var z = St3, k = {}, m, r = /\{\{\s*([a-z0-9_]+)/g; while ((m = r.exec(t || ''))) k[m[1]] = 1; return z.x.tpl || z.x.pn ? [] : (z.x.jenis.skema || []).filter(function (s) { return k[s.k] && s.tipe !== 'foto'; }); }
function isianData3(t) { var L = dataDi3(t), z = St3; return L.map(function (s) { var tp = { tanggal: 'date', jam: 'time' }[s.tipe] || 'text'; return '<label class="is"><span class="lb">' + esc(s.label) + '</span><input type="' + tp + '" data-n="acara.' + s.k + '" maxlength="300" value="' + esc(z.acara[s.k] || '') + '"></label>'; }).join('') + (L.length ? '<p class="redup">Data ini dipakai di seluruh undangan.</p>' : ''); }
function isiBlok3() { var z = St3, k = z.h.slice(2), f = isianBlok(z.b, k); return f || null; }
function panelIsiBlok3() { var z = St3, f = isiBlok3(), v; if (!f) return '<p class="redup">Isi bagian ini diganti di menu Data atau tab Isi pada editor.</p>'; v = String((z.b.isi || {})[f.k] || ''); return '<div class="is"><label>Tulisan</label>' + isianKetik('tkb3', { area: 2, label: 'Tulisan', ph: f.g || '' }) + '</div>' + isianData3(v); }
function pasangIsiBlok3() {
  var z = St3, e = $('.ktk[data-p="tkb3"]', z.el), f = e && isiBlok3(); if (!e || e.__k || !f) return; e.__k = new Ketik(e, { baris: true, maks: 3000, ambil: function () { return { tk: (z.b.isi || {})[f.k] }; }, selesai: function () { }, simpan: function (tk) { if (St3 !== z || !z.S) return; henti3s(); catat3('tkb'); z.b.isi = z.b.isi || {}; z.b.isi[f.k] = tk; segarIsi3(); } });
}
var segarIsi3 = tunda(function () { if (St3 && St3.S) ulang3(); }, 120);
function isiAcara3(k, v) { St3.acara[k] = v; segarIsi3(); $$('.s3a .ktk', St3.el).forEach(function (e) { if (e.__k) e.__k.lukis(); }); }

Object.assign(Tindak3, {
  waktu: function () { var z = St3; z.gw = !z.gw; if (z.gw && innerWidth <= 900) z.lipat = true; try { localStorage.setItem('ud_gw3', z.gw ? '1' : ''); } catch (e) { } gambar3(); }, paket: function () { bukaPaket3(); }, rata: function (t) { rata3(t.dataset.k); },
  banyak: function () { var z = St3; z.bk = !z.bk; if (!z.bk && z.h === 'banyak') { z.h = ''; z.L = null; tatap3(); } gambar3(); if (z.bk) bisik3('Ketuk objek yang ingin dipilih', true); },
  giliran: function () { var L = banyak3(); if (!L.length) return; henti3s(); catat3(); L.sort(function (a, b) { return a.y - b.y; }).forEach(function (h, i) { h.masuk = {}; if (!h.m3) h.m3 = { p: 'naik', d: 1 }; h.tn = Math.round(i * 4) / 10; if (!h.tn) delete h.tn; cukup3(h); }); ulang3(); gambar3(); jalan3s(St3.i, St3.i); }
});
