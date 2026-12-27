/* editor-perangkat.js — tampilan HP, tablet, dan laptop. HP adalah acuan; tablet & laptop mengikuti, kecuali yang digeser di sana.
   Yang bisa berbeda hanya letak, ukuran, putaran, dan tampil/sembunyi. Selisihnya disimpan di unsur itu sendiri: pr = {tab:{…}, lap:{…}}.
   Selama editor terbuka, unsur "dibungkus": membaca x/y/lebar… memberi nilai perangkat yang sedang diatur, menulisnya hanya mengubah perangkat itu.
   Saat disimpan (JSON), nilai HP kembali menjadi nilai utama. */
var ALAT = 'hp', UKURAN_LAYAR = { 360: [616, 'hp'], 390: [670, 'hp'], 430: [760, 'hp'], 768: [950, 'tab'], 1366: [650, 'lap'] }, NAMA_ALAT = { hp: 'HP', tab: 'Tablet', lap: 'Laptop' };
var LETAK_H = ['x', 'y', 'dasar', 'lebar', 'rentang', 'rot', 'sembunyi'], LETAK_B = ['x', 'y', 's', 'r', 'lb', 'sembunyi'], SEPASANG = { x: 1, y: 1, dasar: 1 };
function bungkusUnsur(o, kunci, induk) {
  if (!o || typeof o !== 'object' || o.__bk) return o; var asal = {}, wadah = induk || o; Object.defineProperty(o, '__bk', { value: asal });
  var lapis = function () { return ALAT !== 'hp' && wadah.pr && wadah.pr[ALAT] || null; };
  kunci.forEach(function (k) {
    if (o[k] !== undefined) asal[k] = o[k]; Object.defineProperty(o, k, { configurable: true, enumerable: true, get: function () { var L = lapis(); return L && L[k] !== undefined ? L[k] : asal[k]; }, set: function (v) {
      if (ALAT === 'hp') { asal[k] = v; return; } if (v === o[k] && lapis() && (lapis()[k] !== undefined || !SEPASANG[k])) return; if (v === o[k] && !lapis()) return; if (!wadah.pr || typeof wadah.pr !== 'object') wadah.pr = {}; var L = wadah.pr[ALAT] = wadah.pr[ALAT] || {};
      if (SEPASANG[k]) kunci.forEach(function (n) { if (SEPASANG[n] && L[n] === undefined) L[n] = asal[n] === undefined ? 0 : asal[n]; }); if (v === undefined) delete L[k]; else L[k] = v; } });
  });
  Object.defineProperty(o, 'toJSON', { value: function () { var q = {}; Object.keys(o).forEach(function (k) { var v = kunci.indexOf(k) > -1 ? asal[k] : o[k]; if (v === undefined) return; if (k === 'pr') { v = rapiPr(v); if (!v) return; } q[k] = v; }); return q; } }); return o;
}
function rapiPr(p) { var q = {}, n = 0; ['tab', 'lap'].forEach(function (a) { if (p && p[a] && typeof p[a] === 'object' && Object.keys(p[a]).length) { q[a] = p[a]; n++; } }); return n ? q : null; }
function bungkusHias(h) { if (h.aset === 'teks' && (!h.ts || typeof h.ts !== 'object')) h.ts = {}; bungkusUnsur(h, LETAK_H); if (h.aset === 'teks') bungkusUnsur(h.ts, ['uk'], h); return h; }
function bungkusBlok(o) { return bungkusUnsur(o, LETAK_B); }
function bungkusBagian(b) { if (!b) return; (b.hiasan || []).forEach(function (h) { if (h && typeof h === 'object') bungkusHias(h); }); if (b.blok && typeof b.blok === 'object') Object.keys(b.blok).forEach(function (k) { bungkusBlok(b.blok[k]); }); }
function bungkusDesain(d) { d.bagian.forEach(bungkusBagian); }
function unsurBeda(b, a) { var n = 0, h = function (o) { if (o && o.pr && o.pr[a] && Object.keys(o.pr[a]).length) n++; }; (b.hiasan || []).forEach(h); Object.keys(b.blok || {}).forEach(function (k) { h(b.blok[k]); }); return n; }

/* ---------- berpindah perangkat */
Aksi.edLebar = function (b) {
  var L = +b.dataset.l, a = UKURAN_LAYAR[L][1]; akhiriSunting(); hentiWaktu(); if (E.S) E.S.henti3(); var ganti = a !== ALAT; ALAT = a; E.lebar = L; E.zoom = 1; ukurKanvas(); $('#kv').scrollTo(0, 0); if (ganti) gambarSemua(); tandaiAlat();
  if (E.S) setTimeout(function () { if (E && E.lebar === L) keKanvas(elHs() || elBlok() || elBag(), !!kyKini().length); }, 80);
};
function tandaiAlat() {
  if (!E || !E.ed) return; var w = $('.dvc'); $$('[data-a=edLebar]').forEach(function (b) { var a = UKURAN_LAYAR[b.dataset.l][1]; b.classList.toggle('on', a === ALAT); b.classList.toggle('beda', a !== 'hp' && E.d.bagian.some(function (x) { return unsurBeda(x, a); })); }); if (!w) return; w.hidden = ALAT === 'hp'; if (ALAT === 'hp') return;
  var n = bg() ? unsurBeda(bg(), ALAT) : 0; w.innerHTML = '<span>Letak & ukuran di sini hanya untuk <b>' + NAMA_ALAT[ALAT] + '</b></span>' + (n ? '<button type="button" data-a="alSama">' + ik('undo') + 'Samakan halaman ini dengan HP</button>' : '');
}
Aksi.alSama = function () { var b = bg(), a = ALAT; catat(); (b.hiasan || []).forEach(function (h) { if (h.pr) delete h.pr[a]; }); Object.keys(b.blok || {}).forEach(function (k) { if (b.blok[k].pr) delete b.blok[k].pr[a]; }); gambarBagian(); gambarKanan(); berubah(); tandaiAlat(); };
Aksi.alUnsur = function () { var o = E.h ? hs() : nilaiBlok(); if (!o || !o.pr) return; catat(); delete o.pr[ALAT]; gambarBagian(); gambarKanan(); berubah(); tandaiAlat(); };
function tombolAlat() { var o = E.h ? hs() : nilaiBlok(); return ALAT !== 'hp' && o && o.pr && o.pr[ALAT] && Object.keys(o.pr[ALAT]).length ? '<button type="button" class="tb k" data-a="alUnsur">' + ik('undo') + 'Ikuti letak di HP lagi</button>' : ''; }
