/* editor-bantu.js — alat bantu menata seperti di aplikasi desain: garis bantu, ratakan, salin-tempel, salin gaya, spasi, dan menu Lainnya. */

/* ---------- panel kecil yang menempel ke tombol bilah */
var Pop = {
  buka: function (b, n, isi) { var sama = this.el && this.n === n; this.tutup(); if (sama) return; var d = document.createElement('div'), r = b.getBoundingClientRect(); d.className = 'pop pop-' + n; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', { rata: 'Ratakan', lapis: 'Depan belakang', susun: 'Susun waktu', gw: 'Animasi', spasi: 'Spasi', data: 'Isi dari data' }[n] || 'Pilih elemen'); d.innerHTML = isi; document.body.appendChild(d); var w = d.offsetWidth, h = d.offsetHeight; d.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; d.style.top = Math.max(8, r.bottom + h + 14 > innerHeight ? r.top - h - 8 : r.bottom + 6) + 'px'; this.el = d; this.n = n; this.b = b; },
  tutup: function () { if (this.el) { this.el.remove(); this.el = null; if (typeof sorotU === 'function') sorotU(''); } }
};
document.addEventListener('pointerdown', function (e) { if (Pop.el && !Pop.el.contains(e.target) && !(e.target.closest && e.target.closest('[data-a=blRata],[data-a=blSpasi]'))) Pop.tutup(); }, true);
document.addEventListener('keydown', function (e) { if (Pop.el && e.key === 'Escape') { e.stopPropagation(); Pop.tutup(); } }, true);
addEventListener('hashchange', function () { Pop.tutup(); }); addEventListener('resize', function () { Pop.tutup(); });

/* ---------- ratakan terhadap bagian */
var RATA = [['kiri', 'Kiri'], ['tengah', 'Tengah'], ['kanan', 'Kanan'], ['atas', 'Atas'], ['pusat', 'Tengah tegak'], ['bawah', 'Bawah']];
function tombolRata() { return '<div class="rta" role="group" aria-label="Ratakan">' + RATA.map(function (x) { return '<button type="button" data-a="edRata" data-k="' + x[0] + '" aria-label="Rata ' + x[1].toLowerCase() + '" title="' + x[1] + '">' + ik('r-' + x[0]) + '</button>'; }).join('') + '</div>'; }
Aksi.blRata = function (b) { Pop.buka(b, 'rata', tombolRata()); };
/* kotak yang terlihat di layar, relatif terhadap bagiannya. Tulisan diukur dari hurufnya. */
function kotakLayar(e, R) {
  var r = e.getBoundingClientRect(), g, l = r.left, t = r.top, a = r.right, b = r.bottom; if (!e.classList.contains('hs') && !e.classList.contains('bk') && !e.style.background && !e.querySelector('img,svg,button,input,textarea,.ft,video') && !/ft|amp|htg|dc/.test(e.className)) { g = e.ownerDocument.createRange(); g.selectNodeContents(e); var q = Array.from(g.getClientRects()).filter(function (x) { return x.width > 1; }); if (q.length) { l = t = 1e9; a = b = -1e9; q.forEach(function (x) { l = Math.min(l, x.left); t = Math.min(t, x.top); a = Math.max(a, x.right); b = Math.max(b, x.bottom); }); } }
  return { l: l - R.left, t: t - R.top, w: a - l, h: b - t };
}
Aksi.edRata = function (b) {
  if (banyak()) return rataBanyak(b.dataset.k);
  var u = unsur(), k = b.dataset.k, S = elBag(); if (!u || !u.e || !S) return; if (u.P === 'H' && u.o.kunci) return toast('Buka kuncinya dulu.'); E.S.henti3(); catat();
  var R = S.getBoundingClientRect(), W = u.e.closest('.und').clientWidth, r = kotakLayar(u.P === 'T' ? E.doc.querySelector('.bk') || u.e : u.e, R), dx = 0, dy = 0, o = u.P === 'H' ? hs() : buatBlok(), tulisan = u.P === 'H' ? o.aset === 'teks' : teksBlok(E.k.k), tepi = tulisan ? W * .06 : 0, datar = { kiri: 'left', tengah: 'center', kanan: 'right' }[k];
  if (k === 'kiri') dx = tepi - r.l; if (k === 'tengah') dx = W / 2 - r.l - r.w / 2; if (k === 'kanan') dx = W - tepi - r.l - r.w; if (k === 'atas') dy = tepi - r.t; if (k === 'pusat') dy = R.height / 2 - r.t - r.h / 2; if (k === 'bawah') dy = R.height - tepi - r.t - r.h;
  if (tulisan && datar) { if (u.P === 'H') (o.ts = o.ts || {}).rata = datar; else { o.rata = datar; dx = 0; o.x = 0; } }
  if (u.P === 'H') { o.y = bulat(tinggiDari(u.e, o, W, S.clientHeight) + dy / W * 100); o.dasar = 0; o.x = bulat(o.x + dx / W * 100); jangkar(u.e, o, W, S.clientHeight); E.S.gayaHiasan(u.e, o); }
  else { o.x = bulat((o.x || 0) + dx / W * 100); o.y = bulat((o.y || 0) + dy / W * 100); E.S.gayaBlok(u.e, o); if (tulisan && datar && datar !== 'center') { posisiBk(); r = kotakLayar(E.doc.querySelector('.bk'), R); o.x = bulat((datar === 'left' ? tepi - r.l : W - tepi - r.l - r.w) / W * 100); E.S.gayaBlok(u.e, o); } posisiBk(); }
  berubah(); gambarKanan();
};

/* ---------- garis bantu: menempel ke tepi/tengah bagian dan ke unsur lain. Tahan Alt untuk bebas. */
function siapJepret(e, kec) {
  var S = elBag(), R = S.getBoundingClientRect(), W = S.clientWidth, H = S.clientHeight, X = [[W / 2, 0, H, 1], [0, 0, H], [W, 0, H]], Y = [[H / 2, 0, W, 1], [0, 0, W], [H, 0, W]], n = 0;
  Array.from(S.querySelectorAll('.hs,[data-k]')).forEach(function (x) { if (x === e || (kec && kec.indexOf(x) > -1) || x.contains(e) || n > 60 || x.hidden || x.ownerDocument.defaultView.getComputedStyle(x).visibility === 'hidden' || (E.k && e.classList.contains('bk') && x.dataset.k === E.k.k)) return; var q = kotakLayar(x, R); if (q.w < 2 || q.h < 2) return; n++; [q.l, q.l + q.w / 2, q.l + q.w].forEach(function (v) { X.push([v, q.t, q.t + q.h]); }); [q.t, q.t + q.h / 2, q.t + q.h].forEach(function (v) { Y.push([v, q.l, q.l + q.w]); }); });
  return { r: kotakLayar(e, R), X: X, Y: Y, S: S };
}
function jepret(J, dx, dy, tol) {
  var r = J.r, cari = function (L, a, p, d) { var m = null, j = tol; L.forEach(function (g) { [a, a + p / 2, a + p].forEach(function (v, i) { if (g[3] && i !== 1) return; var s = Math.abs(v + d - g[0]) - (g[3] ? 1 : 0); if (s < j) { j = s; m = { g: g, d: g[0] - v }; } }); }); return m; }, mx = cari(J.X, r.l, r.w, dx), my = cari(J.Y, r.t, r.h, dy); if (mx) dx = mx.d; if (my) dy = my.d; hapusBantu();
  var garis = function (c, a) { var i = E.doc.createElement('i'); i.className = 'gbt ' + c; Object.keys(a).forEach(function (k) { i.style[k] = a[k] + 'px'; }); J.S.appendChild(i); }, t = r.t + dy, l = r.l + dx;
  if (mx) { var a = Math.min(mx.g[1], t), b = Math.max(mx.g[2], t + r.h); garis('gx', { left: mx.g[0], top: a, height: b - a }); } if (my) { var c = Math.min(my.g[1], l), d = Math.max(my.g[2], l + r.w); garis('gy', { top: my.g[0], left: c, width: d - c }); }
  return { dx: dx, dy: dy, x: !!mx, y: !!my };
}
function hapusBantu() { if (E && E.doc) Array.from(E.doc.querySelectorAll('.gbt')).forEach(function (x) { x.remove(); }); }

/* ---------- gaya tulisan & bentuk */
function teksBlok(k) { return !/^(wf|ft|sbk|amp|gal|frm|lbr|dc|htg|rek|ucp|ucl|grs|dlok|ak)/.test(String(k).split('_').pop()); }
function fontDari(s) { var n = String(s).split(',')[0].replace(/["']/g, '').trim(), a; if (n.indexOf('f_') === 0) { a = aset(['FONT']).filter(function (x) { var u = Media.urai(x.ref); return u && 'f_' + u.id === n; })[0]; return a ? a.ref : undefined; } return Font._b(n) === null ? undefined : n; }
function hexDari(s) { var m = String(s).match(/[\d.]+/g); return m && m.length > 2 && /^rgb/.test(s) ? '#' + m.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('').toUpperCase() : undefined; }
/* gaya yang benar-benar terlihat, termasuk yang ikut tema */
function gayaTulisan() {
  var h = hs(), e = h ? (elHs() || {}).__tx : elBlok(), o = h ? h.ts || {} : nilaiBlok(); if (!e) return null; var c = e.ownerDocument.defaultView.getComputedStyle(e), px = parseFloat(c.fontSize), g = { f: fontDari(c.fontFamily), w: hexDari(c.color), tebal: +c.fontWeight >= 600 ? 1 : 0, miring: c.fontStyle === 'italic' ? 1 : 0, rata: /center/.test(c.textAlign) ? 'center' : /right|end/.test(c.textAlign) ? 'right' : 'left', jarak: bulat((parseFloat(c.letterSpacing) || 0) / px), baris: bulat((parseFloat(c.lineHeight) || px * 1.25) / px) };
  ['lt', 'lo', 'sudut', 'pad', 'byg', 'gw', 'gt'].forEach(function (k) { g[k] = o[k]; }); if (diblok('H.ts.w')) { g.tebal = lihat('H.ts.tebal') ? 1 : 0; g.miring = lihat('H.ts.miring') ? 1 : 0; } if (e.__lk) g.baris = Gerak.angka(o.baris, .8, 3, 1.25); return { g: g, px: px * (h ? 1 : Gerak.angka(o.s, .2, 5, 1)), dasar: px, W: e.closest('.und').clientWidth };
}
function bisaGaya() { var h = hs(); return h ? h.aset === 'teks' || !!Bentuk.nama(h.aset) : !!blokKini() && teksBlok(blokKini()); }
Aksi.blGaya = function () { var h = hs(), b = h && Bentuk.nama(h.aset); E.rol = b ? { bt: Templat.salin(h.bt || {}), op: h.op, id: E.h } : Object.assign({ id: E.h || E.k.k }, gayaTulisan()); E.doc.body.classList.add('rol'); if (innerWidth <= 900) Aksi.edLipat(); gambarBilah(); };
function batalRol() { if (!E || !E.rol) return; E.rol = null; if (E.doc) E.doc.body.classList.remove('rol'); gambarBilah(); }
Aksi.blGayaBatal = batalRol;
/* dipanggil setelah unsur lain dipilih selama mode salin gaya */
function pakaiRol() {
  var q = E.rol, h = hs(), k = blokKini(); if (!q || q.id === (E.h || k)) return; var bt = h && Bentuk.nama(h.aset), cocok = q.bt ? bt : h ? h.aset === 'teks' : k && teksBlok(k); if (!cocok) { toast(q.bt ? 'Pilih bentuk lain.' : 'Pilih tulisan lain.'); return; } if (h && h.kunci) return toast('Buka kuncinya dulu.'); catat(); E.kk = '';
  if (q.bt) { h.bt = h.bt || {}; ['w', 'kosong', 'g', 'gw', 'byg'].forEach(function (f) { if (q.bt[f] === undefined) delete h.bt[f]; else h.bt[f] = q.bt[f]; }); h.op = q.op; E.S.gayaHiasan(elHs(), h); }
  else if (h) { h.ts = Object.assign({}, h.ts, q.g, { uk: bulat(Math.max(1.5, Math.min(60, q.px / q.W * 100))) }); E.S.gayaHiasan(elHs(), h); }
  else { var d = gayaTulisan().dasar, o = buatBlok(); Object.assign(o, q.g, { s: bulat(Math.max(.2, Math.min(5, q.px / d))) }); delete o.gw; delete o.gt; E.S.gayaBlok(elBlok(), o); posisiBk(); }
  batalRol(); berubah(); gambarKanan(); toast('Gaya ditempel', '', 'Urungkan', Aksi.edUndo);
}

/* ---------- salin & tempel */
var KLIP = null;
function bisaSalin() { return !!hs() || !!(blokKini() && teksBlok(blokKini())); }
function ambilSalinan() {
  var h = hs(); if (h) return Templat.salin(h); var k = blokKini(), e = elBlok(), f = isianBlok(bg(), k), g = gayaTulisan(), r = kotakLayar(E.doc.querySelector('.bk'), elBag().getBoundingClientRect()), n = Templat.hiasanBaru('teks');
  return Object.assign(n, { aset: 'teks', tk: (f && lihat('B.isi.' + f.k)) || e.textContent, ts: Object.assign({ uk: bulat(Math.max(1.5, Math.min(60, g.px / g.W * 100))) }, g.g), lebar: bulat(Math.min(100, Math.max(10, r.w / g.W * 100 + 1))), x: bulat(r.l / g.W * 100), y: bulat(r.t / g.W * 100), dasar: 0, depan: 1 });
}
Aksi.edSalin = function () { var L = banyak(); if (L) { L = salinanBanyak(L); if (!L.length) return toast('Isi bawaan disalin satu per satu.'); KLIP = { L: L, b: E.b, n: 0 }; return toast(L.length + ' elemen disalin'); } if (!bisaSalin()) return toast('Ini tidak bisa disalin.'); KLIP = { L: [ambilSalinan()], b: E.b, n: 0 }; gambarBilah(); toast('Disalin'); };
Aksi.edPotong = function () { if (banyak()) { Aksi.edSalin(); if (KLIP) KLIP.b = ''; return Aksi.bnHapus(); } var h = hs(); if (!h) return Aksi.edSalin(); if (h.kunci) return toast('Buka kuncinya dulu.'); KLIP = { L: [Templat.salin(h)], b: '', n: 0 }; Aksi.hsHapus(); };
Aksi.edTempel = function () {
  if (!KLIP) return; var b = bg(), S = elBag(), L = salinanBanyak(KLIP.L.map(function (h) { return { P: 'H', o: h }; })), g = 0; if (b.hiasan.length + L.length > maksHias()) return toast('Maksimal ' + maksHias() + ' hiasan per halaman.', 'salah'); catat(); if (KLIP.b === E.b) g = 4 * ++KLIP.n;
  L.forEach(function (h) { h.id = 'h' + Templat.id(); h.kunci = 0; h.sembunyi = 0; if (L.length === 1) delete h.grup; if (g) { h.x = bulat(h.x + g); h.y = bulat(h.y + (h.dasar ? -g : g)); } else if (S && !h.dasar && h.y / 100 * S.clientWidth > S.clientHeight - 40) h.y = bulat(S.clientHeight / S.clientWidth * 40); b.hiasan.push(h); });
  gambarBagian(); berubah(); if (L.length > 1) return pilihBanyak(L.map(function (h) { return 'h:' + h.id; })); E.h = L[0].id; E.k = null; E.kanan = tabHias(L[0].aset); tandaiKanvas(); gambarKiri(); gambarKanan(); keKanvas(elHs(), true, true); sisiUnsur();
};

/* ---------- spasi */
Aksi.blSpasi = function (b) { var P = E.h ? 'H.ts' : 'T', g = gayaTulisan(); if (g) Pop.buka(b, 'spasi', isianSpasi(P, g.g)); };
function isianSpasi(P, g) { return K.geser('Jarak huruf', P + '.jarak', -.1, .8, .01, g.jarak) + K.geser('Jarak baris', P + '.baris', .8, 3, .05, g.baris); }

/* ---------- baris alat tulisan: tebal, miring, perataan */
function alatTulisan(P) {
  var g = (gayaTulisan() || { g: {} }).g, T = function (i, l, f, v, on) { return '<button type="button" data-a="edAlat" data-p="' + P + '.' + f + '"' + (v ? ' data-v="' + v + '"' : '') + ' class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '" aria-label="' + l + '" title="' + l + '">' + ik(i) + '</button>'; };
  return '<div class="alt"><div class="sgm">' + T('tebal', 'Tebal', 'tebal', '', g.tebal) + T('miring', 'Miring', 'miring', '', g.miring) + '</div><div class="sgm">' + [['left', 'Rata kiri', 't-left'], ['center', 'Rata tengah', 't-center'], ['right', 'Rata kanan', 't-right']].map(function (x) { return T(x[2], x[1], 'rata', x[0], g.rata === x[0]); }).join('') + '</div></div>';
}
Aksi.edAlat = function (b) { var p = b.dataset.p, v = b.dataset.v; catat(); tulis(p, v || (b.classList.contains('on') ? 0 : 1)); terapkan(p, true); };
Aksi.blPerataan = function (b) { var L = ['left', 'center', 'right'], g = gayaTulisan(); if (!g) return; catat(); tulis(b.dataset.p, L[(L.indexOf(g.g.rata) + 1) % 3]); terapkan(b.dataset.p, true); };

/* ---------- menu Lainnya (juga klik kanan di kanvas) */
function daftarLain() {
  var h = hs(), S = function (i, t, f, x) { return Object.assign({ ik: i, t: t, f: f }, x); }, lk = h && h.kunci; return [bisaSalin() && S('salin', 'Salin', Aksi.edSalin), KLIP && S('tempel', 'Tempel', Aksi.edTempel), S('pilih', 'Pilih banyak', Aksi.bnMulai), kunciKini().length && S('depan', 'Maju ke depan', Aksi.hsDepan), kunciKini().length && S('belakang', 'Mundur ke belakang', Aksi.hsBelakang), h && S('edit', 'Ubah nama', function () { Aksi.hsNama({ dataset: { id: E.h } }); }), h && S('balik', 'Balik', Aksi.hsBalik), h && S(lk ? 'kunci2' : 'kunci', lk ? 'Buka kunci' : 'Kunci', function () { Aksi.hsKunci({ dataset: { id: E.h } }); }), unsur() && S('kotak', 'Elemen bertumpuk', Aksi.edTumpuk), S('lapis', 'Lapisan', Aksi.edLapisan), !h && blokKini() && S('undo', 'Seperti semula', Aksi.blAsal)].filter(Boolean);
}
Aksi.blLain = function (b) { Menu.buka(b, daftarLain()); };
function menuKanan(e) {
  if (innerWidth <= 900) return; var s = e.target.closest('.bag'), a = e.target.closest('.hs'), k = ''; if (!s) return; if (e.target.closest('.bks')) return Menu.buka({ getBoundingClientRect: function () { var q = E.fr.getBoundingClientRect(), y = q.top + e.clientY * E.skala; return { right: q.left + e.clientX * E.skala + 190, bottom: y, top: y }; }, focus: function () { } }, [{ ik: 'grup', t: satuGrup() ? 'Pisahkan' : 'Kelompokkan', f: Aksi.bnGrup }, { ik: 'salin', t: 'Salin', f: Aksi.edSalin }, { ik: 'tambah', t: 'Duplikat', f: Aksi.bnDuplikat }, { ik: 'kunci', t: 'Kunci', f: Aksi.bnKunci }, { ik: 'hapus', t: 'Hapus', bahaya: true, f: Aksi.bnHapus }]); if (!a && !e.target.closest('.bk')) k = blokDi(s, e.clientX, e.clientY);
  if (a) { if (a.dataset.h !== E.h) pilihHiasan(a.dataset.h, s.dataset.id); } else if (k) pilihBlok(k, s.dataset.id); else if (!e.target.closest('.bk')) pilihBagian(s.dataset.id); var L = daftarLain().filter(function (y) { return y.t !== 'Elemen bertumpuk'; }); if (hs()) L.push({ ik: 'hapus', t: 'Hapus', bahaya: true, f: Aksi.hsHapus }); daftarTumpuk(s, e.clientX, e.clientY, L);
}
