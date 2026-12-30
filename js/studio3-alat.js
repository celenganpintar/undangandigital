/* studio3-alat.js — alat edit langsung di Studio 3D (v2.8.0): gagang ukuran & putar di kanvas, panel tiap unsur, animasi masuk / saat tampil / keluar
   per adegan, isi bawaan yang bisa dipilih, urutan lapis, dan bilah alat cepat untuk HP. Dipakai bersama studio3.js. */

/* ---------- unsur terpilih: hiasan (id) atau isi bawaan ('k:nama') */
function elB3() { var z = St3, k = z.h.slice(0, 2) === 'k:' && z.h.slice(2); return k && z.S ? z.S.elBlok(z.b.id, k) : null; }
function siapBlok3() { var z = St3, k = z.h.slice(2), e = elB3(); if (!z.b.blok || typeof z.b.blok !== 'object') z.b.blok = {}; if (!z.b.blok[k] || typeof z.b.blok[k] !== 'object') z.b.blok[k] = {}; if (e) e.__h = z.b.blok[k]; return z.b.blok[k]; }
/* isi adegan akhir bisa ikut membesar bersama kamera; seretan dan bingkai pilihan dihitung dengan skala itu */
function skalaIsi3() { var e = elB3(), i = e && e.closest('.isi'); return i && parseFloat(i.style.scale) || 1; }
function blok3() { var z = St3; return z.h && z.h.slice(0, 2) === 'k:' && elB3() ? siapBlok3() : null; }
function elPilih3() { var z = St3; return !z.h || z.h === 'isi' ? null : elB3() || elH3(z.h); }
function kunci3(e) { return e.dataset.h || 'k:' + e.dataset.k; }
function gaya3() { var z = St3, h = hs3(), q = !h && blok3(); if (h) z.S.gayaHiasan(elH3(h.id), h); else if (q) z.S.gayaBlok(elB3(), q); }
function ukurTulis3(o) { var h = hs3(); return h ? (h.aset === 'teks' ? String(Math.round((h.ts && h.ts.uk || 7) * 10) / 10).replace('.', ',') : Math.round(h.lebar) + '%') : Math.round((+o.s || 1) * 100) + '%'; }

/* ---------- ukuran. f = keadaan awal supaya tarikan panjang tidak menumpuk pembulatan */
function foto3() { var z = St3, h = hs3(), e = elPilih3(), q = !h && blok3(); return h ? { h: h, x: h.x, y: h.y, dasar:h.dasar, r:h.rot, l: h.lebar, H: e.offsetHeight / (lebarHP3()/100), uk: h.aset === 'teks' ? h.ts && h.ts.uk || 7 : 0 } : { q: q, s: +q.s || 1 }; }
/* cara: 'kotak' = kotak dan huruf bersama (gagang sudut), kosong = tulisan hanya hurufnya */
function besar3(f, r, cara) {
  var h = f.h; if (!h) { f.q.s = Math.round(Math.max(.2, Math.min(5, f.s * r)) * 1000) / 1000; return gaya3(); }
  var e = elH3(h.id), t = h.aset === 'teks', a = h.dasar ? -1 : 1; if (t) { r = Math.max(1.5 / f.uk, Math.min(60 / f.uk, r)); h.ts = h.ts || {}; }
  if (t && cara !== 'kotak') { h.ts.uk = Math.round(f.uk * r * 100) / 100; gaya3(); h.y = bulat(f.y - (e.offsetHeight / (lebarHP3()/100) - f.H) / 2 * a); return gaya3(); }
  var l = Math.max(1, Math.min(200, f.l * r)); r = l / f.l; h.lebar = bulat(l); if (t) h.ts.uk = Math.round(f.uk * r * 100) / 100; gaya3(); h.x = bulat(f.x - (l - f.l) / 2); h.y = bulat(f.y - (e.offsetHeight / (lebarHP3()/100) - f.H) / 2 * a); gaya3();
}

/* ---------- bingkai & gagang di atas kanvas */
function gagang3() { return '<div class="s3g4" hidden><i class="s3gk"></i>' + ['kia', 'kaa', 'kib', 'kab','l','r','t','u'].map(function (g) { return '<button type="button" tabindex="-1" class="s3gt ' + (g.length===1 ? "tepi "+g : "") + '" data-g="' + g + '" aria-label="Tarik untuk mengubah ukuran"></button>'; }).join('') + '<button type="button" tabindex="-1" class="s3gt sisi" data-g="sisi" aria-label="Tarik untuk mengubah lebar kotak tulisan"></button><button type="button" tabindex="-1" class="s3gt put" data-g="putar" aria-label="Tarik untuk memutar">' + ik('segar') + '</button></div>'; }
/* pusat, ukuran, dan putaran unsur terpilih dalam piksel area pratinjau */
function kotak3() {
  var z = St3, e = elPilih3(), h, q, r, f, k, s; if (!e || !z.S || z.main || z.v === 'tum') return null; h = hs3(); if (h && (h.sembunyi || e.style.visibility === 'hidden')) return null; q = !h && blok3(); r = e.getBoundingClientRect(); if (!r.width) return null; f = z.fr.getBoundingClientRect(); k = $('.s3k', z.el).getBoundingClientRect();
  s = (h ? z.S.tiga.skala(h, z.b.kam, z.kini || kini3()).s : (+q.s || 1) * skalaIsi3()) * z.skala; return { x: f.left - k.left + (r.left + r.width / 2) * z.skala, y: f.top - k.top + (r.top + r.height / 2) * z.skala, w: e.offsetWidth * s, h: e.offsetHeight * s, r: +(h ? h.rot : q.r) || 0, W: k.width, H: k.height, L: k.left, T: k.top, kunci: h && h.kunci, teks: h && h.aset === 'teks' };
}
function bingkai3() {
  var z = St3, g = z && $('.s3g4', z.el), K; if (!g) return; bingkaiBanyak3(); K = kotak3(); g.hidden = !K; if (!K) return; var a = K.r * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), b = $('.s3gk', g).style, taruh = function (nm, x, y) { var e = $('[data-g=' + nm + ']', g), X = K.x + x * c - y * n, Y = K.y + x * n + y * c; e.style.left = Math.max(15, Math.min(K.W - 15, X)) + 'px'; e.style.top = Math.max(15, Math.min(K.H - 15, Y)) + 'px'; }, w = K.w / 2 + 3, h = K.h / 2 + 3;
  b.width = w * 2 + 'px'; b.height = h * 2 + 'px'; b.left = K.x - w + 'px'; b.top = K.y - h + 'px'; b.rotate = K.r + 'deg'; g.classList.toggle('kunci', !!K.kunci); g.classList.toggle('teks', !!K.teks); g.classList.toggle('mini', w * 2 < 46 || h * 2 < 30);
  taruh('kia', -w, -h); taruh('kaa', w, -h); taruh('kib', -w, h); taruh('kab', w, h); g.classList.toggle('bebas',!!hs3() && !K.teks && !hs3().kunciRasio);
  taruh('l',-w,0); taruh('r',w,0); taruh('t',0,-h); taruh('u',0,h); taruh('sisi', w, 0); taruh('putar', 0, h + 30 > K.H - K.y - 12 ? -h - 28 : h + 28);
}
function pasangGagang3(z) {
  var g = $('.s3g4', z.el), T = null; g.addEventListener('pointerdown', function (e) {
    var t = e.target.closest('[data-g]'), K = t && kotak3(); if (!K || e.button || K.kunci) return; e.preventDefault(); e.stopPropagation(); try { t.setPointerCapture(e.pointerId); } catch (x) { } var X = e.clientX - K.L - K.x, Y = e.clientY - K.T - K.y; catat3(); T = { x:X,y:Y,id: e.pointerId, c: t.dataset.g, K: K, f: foto3(), d: Math.max(12, Math.hypot(X, Y)), a: Math.atan2(Y, X), r: K.r };
  });
  g.addEventListener('pointermove', function (e) {
    if (!T || e.pointerId !== T.id || !elPilih3()) return; var K = T.K, X = e.clientX - K.L - K.x, Y = e.clientY - K.T - K.y, h = hs3(), v, a;
    if (T.c === 'putar') { v = T.r + (Math.atan2(Y, X) - T.a) * 180 / Math.PI; v = ((v + 540) % 360) - 180; [-90, 0, 90, 180, -180].forEach(function (s) { if (Math.abs(v - s) < 4) v = s; }); v = Math.round(v); if (h) h.rot = v; else blok3().r = v; gaya3(); bisik3(v + '°', true); }
    else if (/^[lrtu]$/.test(T.c) && h && K.w) {
      var sk=T.f.l/K.w;
      tarikSisi(T.f,T.c,(X-T.x)*sk,(Y-T.y)*sk,false);
      gaya3();
    }
    else if (T.c === 'sisi' && h) { a = K.r * Math.PI / 180; v = Math.max(8, Math.min(200, T.f.l * Math.max(.05, (X * Math.cos(a) + Y * Math.sin(a)) / (K.w / 2)))); h.lebar = bulat(v); h.x = bulat(T.f.x - (v - T.f.l) / 2); gaya3(); bisik3('Lebar kotak ' + Math.round(v) + '%', true); }
    else { besar3(T.f, Math.hypot(X, Y) / T.d, 'kotak'); bisik3('Ukuran ' + ukurTulis3(h || blok3()), true); } tatap3();
  });
  var habis = function (e) { if (!T || e.pointerId !== T.id) return; T = null; z.kk = ''; gambar3(); }; g.addEventListener('pointerup', habis); g.addEventListener('pointercancel', habis);
}

/* ---------- memilih lewat ketukan: bagian PNG yang tembus pandang dilewati, jadi gambar di belakangnya bisa diketuk */
function siapAlfa3() {
  var z = St3; if (!z || !z.doc) return; z.alfa = z.alfa || {}; Array.from(z.doc.querySelectorAll('.hs img')).forEach(function (i) {
    var muat = function () { var u = i.currentSrc || i.src; if (!u || z.alfa[u]) return; var a = z.alfa[u] = {}, g = new Image(); if (/^https?:/.test(u)) g.crossOrigin = 'anonymous'; g.onload = function () { try { var n = 96, m = Math.max(1, Math.round(n * g.naturalHeight / Math.max(1, g.naturalWidth))), c = document.createElement('canvas'), x; m = Math.min(400, m); c.width = n; c.height = m; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0, n, m); a.d = x.getImageData(0, 0, n, m).data; a.w = n; a.h = m; } catch (e) { } }; g.src = u; };
    if (i.complete && i.naturalWidth) muat(); else i.addEventListener('load', muat, { once: true });
  });
}
/* 1 = pasti kena, 0 = tembus pandang, -1 = tidak diketahui */
function isiTitik3(a, X, Y) {
  var z = St3, h = a.__h, i = a.querySelector('.hs-u>img'), A = i && z.alfa && z.alfa[i.currentSrc || i.src]; if (!i) return -1; if (!A || !A.d) return -1; var r = a.getBoundingClientRect(), s = z.S.tiga.skala(h, z.b.kam, z.kini || kini3()).s || 1, w = -(+h.rot || 0) * Math.PI / 180, x = X - r.left - r.width / 2, y = Y - r.top - r.height / 2, u = (x * Math.cos(w) - y * Math.sin(w)) / s / a.offsetWidth * (h.balik ? -1 : 1) + .5, v = (x * Math.sin(w) + y * Math.cos(w)) / s / a.offsetHeight + .5, n = 0;
  for (var p = -2; p <= 2; p++) for (var q = -2; q <= 2; q++) { var c = Math.round(u * A.w) + p, d = Math.round(v * A.h) + q; if (c >= 0 && d >= 0 && c < A.w && d < A.h && A.d[(d * A.w + c) * 4 + 3] > 24) n++; } return n ? 1 : 0;
}
function kena3(X, Y) {
  var z = St3, L = [], T = Array.from(z.doc.elementsFromPoint(X, Y)); T.forEach(function (e) { var a = e.closest('.hs') || z.v !== 'tum' && e.closest('.isi [data-k]'); if (a && !L.some(function (y) { return y.e === a; }) && (a.dataset.k || +getComputedStyle(a).opacity > .1)) L.push({ e: a, n: L.length }); }); if (z.v === 'tum') return L.map(function (y) { return y.e; });
  L.forEach(function (y) { var a = y.e, luas; y.l = luas = a.offsetWidth * a.offsetHeight; if (a.dataset.k) y.k = 1; else if (a.querySelector('.hs-u>svg')) y.k = T.some(function (t) { return t.ownerSVGElement && a.contains(t); }) ? 1 : 0; else if (a.querySelector('.hs-u>img')) { y.k = isiTitik3(a, X, Y); if (y.k < 0) y.k = luas < lebarHP3() * tinggiHP3() * .5 ? 1 : 0; } else y.k = 1; });
  return L.sort(function (a, b) { return b.k - a.k || (a.k ? a.n - b.n : a.l - b.l); }).map(function (y) { return y.e; });
}

/* ---------- adegan & ruang */
function ruangi3(h, p) { if (St3.b.kam.pos.length > 1) h.di = [p.id]; if (p.L) h.L = p.L; else delete h.L; }
function atas3(p) { var L = isiAdegan3(p); return L.length ? Math.max(5, Math.min(100, L.reduce(function (m, h) { return Math.max(m, h.z); }, -100) + 5)) : 5; }
/* saat adegan kedua dibuat, gambar yang sudah ada menjadi milik adegan pertama supaya tidak ikut ke mana-mana */
function diam3() { var z = St3, P = z.b.kam.pos; if (P.length === 1) z.b.hiasan.forEach(function (h) { if (!h.lekat && (!Array.isArray(h.di) || !h.di.length)) h.di = [P[0].id]; }); }
/* animasi masuk versi lama dihitung dari saat halaman terbuka; di sini diterjemahkan menjadi animasi per adegan */
function pindahMasuk3(b) {
  var J = b.urut && b.urut.on ? Gerak.jadwal(b) : {}, P = b.kam.pos; b.hiasan.forEach(function (h) {
    var m = h.masuk, d = Array.isArray(h.di) ? h.di : []; if (!m || !m.p || m.w === 'gulir' || h.m3) return; if (!d.length || d.indexOf(P[0].id) > -1) { h.m3 = { p: { 'tx-tulis': 'sapu', 'tx-kata': 'kata', 'tx-baris': 'kata', 'tx-huruf': 'huruf', tersingkap: 'sapu', balik: 'membesar' }[m.p] || m.p, d: +m.d || 1 }; if (m.k) h.m3.k = +m.k; var j = J['h:' + h.id]; j = Math.round(Math.max(+h.tn || 0, j === undefined ? +m.j || 0 : j) * 10) / 10; if (j) h.tn = j; } h.masuk = {};
  });
}
/* jarak antar tumpukan berubah untuk semua gambar; dengan "jaga tampilan" letaknya di layar tetap */
function kuat3(v) {
  var z = St3, k = z.b.kam, P = k.pos, C = z.S.tiga.cari(z.b.id), py = Math.min(tinggiHP3(), C.clientHeight) / 2, A = z.jaga ? z.b.hiasan.filter(function (h) { return !h.lekat; }).map(function (h) { var e = elH3(h.id), r = rumah3(h), p = P.filter(function (y) { return y.id === r; })[0] || kini3(); return { h: h, p: p, a: z.S.tiga.skala(h, k, p), x: e.offsetLeft + e.offsetWidth / 2 - (lebarHP3()/2), y: e.offsetTop + e.offsetHeight / 2 - py, H: e.offsetHeight }; }) : []; k.kuat = v;
  A.forEach(function (o) { var b = z.S.tiga.skala(o.h, k, o.p); if (o.a.d < 120 || b.d < 120) return; samakan3(o.h, o.a, b, o.p, o.p, o.x, o.y, o.H); z.S.gayaHiasan(elH3(o.h.id), o.h); }); tatap3();
}
function urutLapis3(arah) {
  var z = St3, h = hs3(), p = kini3(), L, i, j; if (!h) return; L = z.b.hiasan.filter(function (y) { return diAdegan3(y, p) && !!y.lekat === !!h.lekat && (h.lekat || (+y.L || 0) === (+h.L || 0)); }).map(function (y, n) { return { h: y, n: n }; }).sort(function (a, b) { return a.h.z - b.h.z || a.n - b.n; }).map(function (y) { return y.h; }); i = L.indexOf(h); j = i + arah; if (j < 0 || j >= L.length) return bisik3(arah > 0 ? 'Sudah paling depan' : 'Sudah paling belakang', true);
  catat3(); L.splice(i, 1); L.splice(j, 0, h); var Z = L.map(function (y) { return y.z; }), n; Z.sort(function (a, b) { return a - b; }); for (n = 1; n < Z.length; n++) if (Z[n] <= Z[n - 1]) Z[n] = Z[n - 1] + 5; if (Z[Z.length - 1] > 100) { Z[Z.length - 1] = 100; for (n = Z.length - 2; n >= 0; n--) if (Z[n] >= Z[n + 1]) Z[n] = Z[n + 1] - 5; }
  L.forEach(function (y, n) { var v = Math.max(-100, Z[n]); if (v !== y.z) tetap3(y, p, p, v); }); var id = z.h; ulang3(); z.h = id; gambar3(); bisik3(arah > 0 ? 'Maju satu lapis' : 'Mundur satu lapis', true);
}
/* menambah adegan sampai ada 10 kali tembus. Halaman kosong langsung diberi contoh */
function lorong3() {
  var z = St3, k = z.b.kam, P = k.pos; henti3s(); if (!z.b.hiasan.length) return contohLorong3(); if (P.length >= 11) return toast('Sudah ada ' + (P.length - 1) + ' lapis zoom.'); catat3(); satu3(); mulaiFilm3(); diam3(); while (P.length < 11) { var i = k.akhir && P.length > 1 ? P.length - 1 : P.length, l = Object.assign({}, P[i - 1]); P.splice(i, 0, Object.assign(pos3(0, 0, 1, 1.8, .8), { g: 'maju' })); letakKam3(i); susul3(i + 1, l); }
  z.i = 1; z.h = ''; ulang3(); gambar3(); pindah3(); toast('10 lapis siap. Pilih nomor adegan di bawah, lalu isi gambarnya satu per satu.');
}
function contohLorong3() {
  var z = St3, b = z.b, k = b.kam, A = z.x.d.acara, nama = A.panggilan_pria !== undefined || A.panggilan_wanita !== undefined || z.x.jenis && z.x.jenis.id === 'pernikahan', T = function (t, y, u, tn, p) { return ['teks', 6, y, 88, 30, { tk: t, uk: u, tn: tn || 0, m3: { p: p || 'naik', d: 1 } }]; };
  var I = [[['gerbang', -2, -2, 104, 60], ['buket', -24, 146, 62, 70], ['buket', 62, 146, 62, 70, { balik: 1 }]], [['bingkai-lengkung', 4, 18, 92, 0], T('Dengan penuh syukur', 76, 6.4)], [['eukaliptus', -20, 20, 74, 20, { rot: 35 }], ['eukaliptus', 46, 20, 74, 20, { rot: -35, balik: 1 }], ['merpati', 37, 60, 26, 30, { ulang: { p: 'melayang', d: 5 } }]], [['bingkai-daun', 8, 44, 84, 0], T(nama ? '{{panggilan_pria}}' : 'Anda', 80, 11)], [['sudut-mawar', -10, -8, 66, 10], ['sudut-mawar', 44, 118, 66, 10, { rot: 180 }], ['kupu', 42, 74, 18, 30, { ulang: { p: 'melayang', d: 4 } }]], [['bingkai-oval', 8, 26, 84, 0], T(nama ? '{{panggilan_wanita}}' : 'diundang', 80, 11)], [['pakis', -24, 80, 72, 20, { rot: 30 }], ['pakis', 52, 80, 72, 20, { rot: -30, balik: 1 }], ['mawar', 32, 66, 36, 30, { m3: { p: 'pantul', d: 1.2 } }]], [['pengantin-pria', 14, 70, 35, 0, { m3: { p: 'geser-kiri', d: 1 } }], ['pengantin-wanita', 46, 70, 43, 5, { m3: { p: 'geser-kanan', d: 1 } }]], [['lentera', 6, 16, 24, 10, { ulang: { p: 'ayun', d: 5 } }], ['lentera', 70, 26, 22, 10, { ulang: { p: 'ayun', d: 6 } }], ['bintang', 40, 50, 20, 20], T('mengundang Anda', 90, 7.5, 0, 'huruf')], [['bingkai-deko', 6, 18, 88, 0], ['peoni', 32, 70, 36, 20, { m3: { p: 'membesar', d: 1 }, k3: { p: 'putar', d: .8 } }]]];
  catat3(); satu3(); ['di', 'isi', 'ul', 'lanjut'].forEach(function (n) { delete k[n]; }); k.akhir = 1; k.kuat = 1; k.ay = 10; k.pos = I.concat([[]]).map(function (_, i) { var p = pos3(0, 0, 1, i ? 1.8 : 0, 1); if (i) { p.g = 'maju'; p.L = i * 800; } return p; }); b.hiasan = [];
  I.forEach(function (R, i) { R.forEach(function (c) { var teks = c[0] === 'teks', o = c[5] || {}, h = Templat.hiasanBaru(teks ? 'teks' : 'orn:' + c[0]); h.x = c[1]; h.y = c[2]; h.lebar = c[3]; h.masuk = {}; setZ3(h, c[4]); h.di = [k.pos[i].id]; if (i) h.L = i * 800; if (teks) { h.tk = o.tk; h.ts = Object.assign({}, h.ts, { uk: o.uk }); if (o.tn) h.tn = o.tn; } ['rot', 'balik', 'ulang', 'm3', 'k3'].forEach(function (n) { if (o[n]) h[n] = o[n]; }); b.hiasan.push(h); }); }); b.hiasan.forEach(cukup3);
  z.di0 = null; z.h = ''; z.i = 0; z.v = 'kam'; z.m = 'el'; ulang3(); gambar3(); Tindak3.putar();
}

/* ---------- panel unsur: Atur · Animasi · Tampil */
function jaga3() { return cek3('Jaga ukuran dan letak di layar saat jarak diubah', 'jaga', St3.jaga); }
function tbI3(s, i, l, on, k) { return '<button type="button" class="tb i t' + (on ? ' on' : '') + (s === 'buang' ? ' bahaya' : '') + '" data-s="' + s + '"' + (k ? ' data-k="' + k + '"' : '') + ' aria-label="' + l + '" title="' + l + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + '>' + ik(i) + '</button>'; }
function warna3(l, v) { v = /^#[0-9a-f]{6}$/i.test(v || '') ? v : ''; return '<label class="s3wn"><span>' + l + '</span><input type="color" data-n="warna" value="' + (v || St3.x.d.tema.warna.utama || '#333333') + '"></label>'; }
function gayaTulis3(c) { return '<div class="baris s3tl"><button type="button" class="tb k" data-s="font">' + ik('huruf') + '<span class="potong">' + esc(namaFont(c.f) || 'Font tema') + '</span></button>' + tbI3('gaya', 'tebal', 'Tebal', !!c.tebal, 'tebal') + tbI3('gaya', 'miring', 'Miring', !!c.miring, 'miring') + tbI3('gaya', 't-' + (c.rata || 'center'), 'Ganti perataan', undefined, 'rata') + warna3('Warna', c.w) + '</div>'; }
function panelUnsur3() {
  if (St3.h === 'banyak' && banyak3().length > 1) return panelBanyak3(); var z = St3, h = hs3(), isi = z.h === 'isi', q = !h && !isi && blok3(), P = z.b.kam.pos; if (!h && !isi && !q) { z.h = ''; return z.m === 'el' ? panelAdegan3() : panelKamera3(); }
  var s = '<div class="s3b"><h3 class="potong">' + (isi ? namaIsi3() : esc(q ? namaBlok(z.h.slice(2)) : namaHias(h.aset, h))) + '</h3>' + (h ? '<button type="button" class="nmi" data-s="nama" aria-label="Ubah nama" title="Ubah nama">' + ik('edit') + '</button><i style="flex:1"></i>' : '') + '<button type="button" class="tb k" data-s="lepas">Selesai</button></div>';
  if (isi) return s + '<p class="redup">Ketuk tulisan atau tombolnya di pratinjau untuk mengetik, menggeser, membesarkan, dan memberi animasi.</p>' + panelTampil3(true);
  if (q && z.sub === 'anim') return s + subBlok3() + panelAnim3(q, true); if (q) return s + subBlok3() + panelIsiBlok3() + '<div class="baris s3ik">' + tbI3('sembunyi', q.sembunyi ? 'mati' : 'mata', q.sembunyi ? 'Tampilkan' : 'Sembunyikan', !!q.sembunyi) + tbI3('pulih', 'segar', 'Kembalikan seperti semula') + '</div>' + gayaTulis3(q) + angka3('Ukuran', 'bs', 20, 500, 1, Math.round((+q.s || 1) * 100), '%') + angka3('Putar', 'rot', -180, 180, 1, +q.r || 0, '°') + '<button type="button" class="tb k" data-s="unsur" data-id="isi">Atur kapan muncul</button>';
  var sub = z.sub || 'atur'; s += '<div class="baris s3ik">' + tbI3('dup', 'salin', 'Duplikat') + tbI3('balik', 'balik', 'Balik kiri kanan', !!h.balik) + tbI3('maju3', 'depan', 'Maju satu lapis') + tbI3('mundur3', 'belakang', 'Mundur satu lapis') + tbI3('kunci', h.kunci ? 'kunci' : 'kunci2', 'Kunci', !!h.kunci) + tbI3('sembunyi', h.sembunyi ? 'mati' : 'mata', 'Sembunyikan', !!h.sembunyi) + tbI3('buang', 'hapus', 'Hapus') + '</div>' + (sub === 'atur' ? tombolRata3(1) : '') + '<div class="sub-t" role="tablist">' + [['atur', 'Atur'], ['anim', 'Animasi'], ['tampil', 'Adegan']].map(function (t) { return '<button type="button" role="tab" data-s="sub" data-k="' + t[0] + '" class="' + (sub === t[0] ? 'on' : '') + '" aria-selected="' + (sub === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
  if (sub === 'anim') return s + panelAnim3(h); if (sub === 'tampil') return s + panelTampil3(false); var t = h.aset === 'teks', c = h.ts || {};
  return s + (t ? '' : tombolPeran(h)) + (t ? '<div class="is"><label>Tulisan</label>' + isianKetik('tk3', { area: 2, label: 'Tulisan' }) + '</div>' + isianData3(h.tk) + gayaTulis3(c) + angka3('Ukuran huruf', 'uk', 1.5, 40, .1, c.uk || 7) + angka3('Lebar kotak', 'lebar', 5, 200, 1, Math.round(h.lebar), '%') : cek3('Kunci rasio saat ditarik','kunciRasio',h.kunciRasio) + angka3('Ukuran', 'lebar', 1, 200, 1, Math.max(1, Math.round(h.lebar)), '%')) + angka3('Putar', 'rot', -180, 180, 1, +h.rot || 0, '°') + angka3('Opasitas', 'op', 0, 100, 5, h.op === undefined ? 100 : h.op, '%') +
    (h.lekat ? '' : angka3('Jarak depan belakang', 'z', -100, 100, 5, h.z, 'z') + jaga3()) + '<div class="baris">' + (t || h.lekat ? '' : '<button type="button" class="tb k u" data-s="tembus">' + ik('kubus') + 'Masuk lewat gambar ini</button>') + (h.lekat ? '' : '<button type="button" class="tb k" data-s="arah">' + ik('video') + 'Kamera ke sini</button>') + (t ? '' : '<button type="button" class="tb k" data-s="ganti">' + ik('gambar') + (BingkaiFoto.ada(h) ? (h.bt || {}).foto ? 'Ganti foto' : 'Isi foto' : 'Ganti') + '</button>') + (BingkaiFoto.ada(h) && (h.bt || {}).foto ? '<button type="button" class="tb k u" data-s="aturFoto">' + ik('foto') + 'Atur foto di dalam kotak</button>' : '') + '</div>' + (BingkaiFoto.ada(h) ? cek3('Bingkai tak terlihat (hanya fotonya)', 'bt.tak', (h.bt || {}).tak) + cek3('Tanpa warna isi', 'bt.kosong', (h.bt || {}).kosong) + angka3('Tinggi kotak', 'bt.t', 10, 400, 1, Math.round(BingkaiFoto.tinggi(h)), '%') + angka3('Garis tepi', 'bt.g', 0, 24, .5, (h.bt || {}).g || 0) : '');
}
function z3kunci() { return St3.h.slice(2).split('_').pop(); }
function subBlok3() { var z = St3, a = z.sub === 'anim'; return '<div class="sub-t" role="tablist">' + [['atur', 'Atur'], ['anim', 'Animasi']].map(function (t) { var on = a === (t[0] === 'anim'); return '<button type="button" role="tab" data-s="sub" data-k="' + t[0] + '" class="' + (on ? 'on' : '') + '" aria-selected="' + on + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
function peran3(h) { var p = (h.peran || {}).p || '', D = defPeran(p); return '<h3>Saat tombol Buka ditekan</h3>' + pil3('peran', z3daftar(peranSampul()), p) + (p && D ? angka3('Mulai setelah', 'peran.j', 0, 6, .1, h.peran.j === undefined ? D[2] : +h.peran.j, ' dtk') + angka3('Lama bergerak', 'peran.d', .2, 4, .1, h.peran.d === undefined ? D[3] : +h.peran.d, ' dtk') : '') + '<p class="redup">Lihat hasilnya lewat “Coba membuka” di editor setelah menekan Selesai.</p>'; }
function ulangPanel3(o) { var u = o.ulang || {}; return '<h3>Gerak terus-menerus</h3>' + pil3('ulangi', z3daftar(z3U().ULANG), u.p || '') + (u.p ? angka3('Lama satu putaran', 'ulang.d', 1, 30, .5, +u.d || 6, ' dtk') + (hs3() && u.p !== 'putar' ? angka3('Kekuatan', 'ulang.k', .2, 5, .1, u.k === undefined || u.k === '' ? 1 : +u.k, '×') : '') : ''); }
function z3U() { return St3.w.Undangan; }
function z3daftar(L) { return L.map(function (x) { return [x[0], x[1]]; }); }
function panelAnim3(h) {
  var blok = h !== hs3(), U3 = z3U(), m = h.m3 || {}, k = h.k3 || {}, g = h.g3 || {}, p = adeganAwal3(blok ? semuBlok3(h) : h), lama = h.keluar && h.keluar.p && !k.p;
  return '<button type="button" class="tb u" data-s="coba">' + ik('main') + 'Coba animasi</button><h3>Masuk</h3>' + pil3('m3', z3daftar(U3.MASUK3.concat(h.aset === 'teks' ? U3.TEKS3 : [])), m.p || '') + (m.p ? angka3('Lama masuk', 'm3.d', .2, 6, .1, +m.d || 1, ' dtk') : '') + angka3('Muncul setelah', 'tn', 0, 10, .1, h.tn || 0, ' dtk') +
    ulangPanel3(h) + '<h3>Bergerak setelah masuk</h3>' + pil3('g3', z3daftar(U3.GERAK3), g.p || '') + (g.p ? angka3('Jauhnya', 'g3.k', 1, 150, 1, +g.k || 20, '%') + angka3('Lama bergerak', 'g3.d', .3, 15, .1, +g.d || 2, ' dtk') : '') +
    (blok && /^(tb|frm|lbr)/.test(z3kunci()) ? '<p class="redup">Tombol dan formulir tidak bisa diberi animasi keluar, supaya tamu selalu bisa menekannya.</p>' : '<h3>Keluar</h3>' + pil3('k3', z3daftar(U3.KELUAR), k.p || '') + (k.p ? angka3('Lama keluar', 'k3.d', .2, 6, .1, +k.d || 1, ' dtk') + pil3('k3t', [['', 'Di akhir adegan'], ['1', 'Atur waktunya']], k.t ? '1' : '') + (k.t ? angka3('Keluar setelah', 'k3.t', .5, 20, .1, +k.t, ' dtk') : '') : '')) + (lama ? '<p class="catatan kuning">Animasi keluar dari editor lama masih aktif. Pilih salah satu di atas untuk menggantinya.</p>' : '') +
    '<p class="redup">Waktu dihitung sejak kamera tiba di adegan ' + (p + 1) + '. Lama adegan memanjang sendiri bila kurang.</p>' + (!blok && St3.b.tipe === 'sampul' ? peran3(h) : '');
}
function adeganAwal3(h) { var P = St3.b.kam.pos, d = Array.isArray(h.di) ? h.di : []; if (!d.length) return 0; for (var i = 0; i < P.length; i++) if (d.indexOf(P[i].id) > -1) return i; return 0; }
function panelTampil3(isi) {
  var z = St3, h = hs3(), o = isi ? z.b.kam : h, P = z.b.kam.pos, di = Array.isArray(o.di) ? o.di : [], u = P.map(function (p) { return p.id; }), n = P.length, pakai = di.length ? u.map(function (x) { return di.indexOf(x) > -1; }) : [], sama = function (f) { return di.length > 0 && u.every(function (x, i) { return f(i) === pakai[i]; }); }, s = '';
  if (isi && z.b.tipe === 'sampul') return n > 1 ? pil3('akhir', [['', 'Selalu tampil'], ['1', 'Muncul di adegan akhir']], o.akhir ? '1' : '') : '<p class="redup">Tambah adegan dulu supaya tombol Buka bisa muncul di akhir.</p>';
  if (n > 1) s += '<h3>Tampil di adegan</h3>' + (isi ? '' : pil3('rentang', [['semua', 'Semua'], ['ini', 'Ini saja']].concat(z.i ? [['sampai', 'Awal sampai ini']] : [], z.i < n - 1 ? [['mulai', 'Ini sampai akhir']] : []), !di.length ? 'semua' : sama(function (i) { return i === z.i; }) ? 'ini' : sama(function (i) { return i <= z.i; }) ? 'sampai' : sama(function (i) { return i >= z.i; }) ? 'mulai' : '')) + '<div class="cps">' + (isi ? '<button type="button" data-s="di" data-i="" class="' + (di.length || o.akhir ? '' : 'on') + '">Semua</button>' : '') + P.map(function (p, i) { var on = !(isi && o.akhir) && di.indexOf(p.id) > -1; return '<button type="button" data-s="di" data-i="' + p.id + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + (i + 1) + '</button>'; }).join('') + (isi ? '<button type="button" data-s="akhir" data-k="1" class="' + (o.akhir ? 'on' : '') + '">Di adegan akhir</button>' : '') + '</div>';
  else if (!isi) s += '<p class="redup">Baru ada satu adegan. Tekan + Adegan di bawah untuk menambah.</p>';
  if (!isi) s += cek3('Tetap di layar (tidak ikut gerakan kamera)', 'lekat', h.lekat); if (isi && !o.akhir) s += '<div class="s3s"><button type="button" data-s="isi" data-k="" class="' + (o.isi === 'ikut' ? '' : 'on') + '">Diam di layar</button><button type="button" data-s="isi" data-k="ikut" class="' + (o.isi === 'ikut' ? 'on' : '') + '">Ikut kamera</button></div>'; return s;
}
/* nilai dari penggeser dan isian panel unsur. true = sudah ditangani */
function isiAlat3(n, v, t) {
  var z = St3, h = hs3(), q = !h && blok3(), o = h || q, m = /^(m3|k3|g3|ulang|peran)\.([dktj])$/.exec(n), e; if (!o) return false; e = elPilih3();
  if (m) { o[m[1]] = o[m[1]] || {}; o[m[1]][m[2]] = v; if (m[1] === 'ulang') { if (e.__u) { e.__u.style.setProperty('--ud', (+o.ulang.d || 6) + 's'); z.S.gayaPoros(e); } } else cukup3(h || semuBlok3(q)); return true; }
  if (/^bt\.(tak|kosong|t|g)$/.test(n) && BingkaiFoto.ada(h)) { h.bt = h.bt || {}; e = n.slice(3); if (t.type === 'checkbox') h.bt[e] = v ? 1 : 0; else h.bt[e] = v; if (e === 't') delete h.rentang; z.S.gayaHiasan(elH3(h.id), h); tatap3(); return true; }
  if (n === 'kunciRasio' && h) { h.kunciRasio=v?1:0; bingkai3(); return true; }
  if (n === 'lekat') { var p = kini3(), S = z.S.tiga.cari(z.b.id), a = z.S.tiga.skala(h, z.b.kam, p), b; if (v) h.lekat = 1; else { delete h.lekat; if (p.L) h.L = p.L; else delete h.L; } b = z.S.tiga.skala(h, z.b.kam, p); if (a.d >= 120 && b.d >= 120) samakan3(h, a, b, p, p, e.offsetLeft + e.offsetWidth / 2 - (lebarHP3()/2), e.offsetTop + e.offsetHeight / 2 - Math.min(tinggiHP3(), S.clientHeight) / 2, e.offsetHeight); ulang3(); gambar3(); return true; }
  if (n === 'warna') { if (h) { h.ts = h.ts || {}; h.ts.w = v; } else q.w = v; } else if (n === 'rot') { if (h) h.rot = v; else q.r = v; } else if (n === 'op') h.op = v; else if (n === 'uk') { if (!z.uf || z.uf.h !== h || z.uf.t < Date.now() - 900) z.uf = Object.assign(foto3(), { t: 0 }); z.uf.t = Date.now(); besar3(z.uf, v / z.uf.uk); tatap3(); return true; } else if (n === 'bs') q.s = v / 100; else if (n === 'lebar') { if (h.aset === 'teks') { h.x = bulat(h.x - (v - h.lebar) / 2); h.lebar = v; } else besar3(foto3(), v / h.lebar); } else return false;
  gaya3(); tatap3(); return true;
}

/* ---------- bilah alat cepat di HP: pratinjau tetap besar, panel dibuka hanya bila perlu */
function bilah3() {
  var z = St3, w = $('.s3q', z.el), h = hs3(), q = !h && z.h && z.h !== 'isi' && blok3(), B = function (s, i, l, x) { return '<button type="button" data-s="' + s + '"' + (x || '') + '>' + ik(i) + '<span>' + l + '</span></button>'; };
  w.innerHTML = '<div>' + (z.h === 'banyak' ? B('perkecil', 'minus', 'Kecil') + B('perbesar', 'tambah', 'Besar') + B('dup', 'salin', 'Duplikat') + B('giliran', 'daftar', 'Bergiliran') + B('buang', 'hapus', 'Hapus') : z.v === 'tum' ? B('png', 'unggah', 'PNG') + B('elemen', 'bunga', 'Elemen') + B('rapi', 'daftar', 'Rapikan') : h || q ? B('perkecil', 'minus', 'Kecil') + B('perbesar', 'tambah', 'Besar') + (h && h.aset !== 'teks' ? B('ganti', 'segar', 'Ganti') : '') + (h || q ? B('sub', 'main', 'Animasi', ' data-k="anim"') + (h ? B('dup', 'salin', 'Duplikat') + B('maju3', 'depan', 'Maju') + B('mundur3', 'belakang', 'Mundur') : '') : '') + B('buang', q ? 'mata' : 'hapus', q ? 'Sembunyi' : 'Hapus') : z.m === 'kam' ? B('kecil', 'minus', 'Jauh') + B('besar', 'tambah', 'Dekat') + B('awal', 'segar', 'Utuh') + B('lorong', 'lapis', '10 lapis') : B('teks', 'huruf', 'Tulisan') + B('png', 'unggah', 'PNG') + B('elemen', 'bunga', 'Elemen') + B('kecil', 'minus', 'Jauh') + B('besar', 'tambah', 'Dekat') + B('awal', 'segar', 'Utuh') + B('paket', 'efek', 'Paket') + B('banyak', 'pilih', z.bk ? 'Selesai' : 'Pilih') + B('salinAdegan', 'salin', 'Salin') + B('dariSini', 'main', 'Dari sini')) + '</div><button type="button" class="s3lp" data-s="panel" aria-expanded="' + !z.lipat + '">' + ik(z.lipat ? 'atas2' : 'bawah2') + '<span>' + (z.lipat ? 'Atur' : 'Tutup') + '</span></button>';
}
function jalan3s(i, akhir) { var z = St3, J = z.S.tiga.jadwal(z.b); henti3s(); z.v = 'kam'; satu3(); z.main = true; z.mi = i; bingkai3(); tandai3(); z.S.tiga.putar(z.b.id, i ? Math.max(0, J.J[i].b - .5) : 0, function (t, n) { if (n !== z.mi) { z.mi = n; tandai3(); } jam3(t); if (akhir !== undefined && t > J.J[akhir].c + .15) setTimeout(function () { if (St3 === z && z.main) { henti3s(); } }, 0); }); }
function coba3() { var z = St3, h = hs3() || blok3() && semuBlok3(blok3()), P = z.b.kam.pos, a, d; if (!h || !z.S) return; a = adeganAwal3(h); d = Array.isArray(h.di) && h.di.length ? h.di : []; for (var i = a; i < P.length - 1 && d.indexOf(P[i + 1].id) > -1; i++); jalan3s(a, d.length ? i : a); }
/* animasi baru langsung diputar supaya hasilnya terlihat */
function pakaiAnim3(f) { var z = St3, h = hs3() || blok3(); if (!h) return; henti3s(); catat3(); f(h); cukup3(hs3() ? h : semuBlok3(h)); ulang3(); gambar3(); coba3(); }
Object.assign(Tindak3, {
  peran: function (t) { var z = St3, h = hs3(), v = t.dataset.k; if (!h) return; henti3s(); catat3(); if (v) { h.peran = { p: v }; z.buka = 1; } else delete h.peran; gambar3(); },
  nama: function () { var z = St3, h = hs3(); if (h) isiNama(h, function (n) { if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; henti3s(); catat3(); pasangNama(h, n); gambar3(); }); },
  sub: function (t) { var z = St3; z.sub = t.dataset.k; z.lipat = false; gambar3(); $('.s3a', z.el).scrollTop = 0; },
  panel: function () { var z = St3; z.lipat = !z.lipat; gambar3(); }, coba: coba3, lorong: function () { lorong3(); },
  dariSini: function () { Tindak3.putar({ dataset: { dari: St3.i } }); },
  m3: function (t) { var v = t.dataset.k; pakaiAnim3(function (h) { h.masuk = {}; if (v) h.m3 = Object.assign({ d: 1 }, h.m3, { p: v }); else delete h.m3; }); },
  k3: function (t) { var v = t.dataset.k; pakaiAnim3(function (h) { delete h.keluar; if (v) h.k3 = Object.assign({ d: 1 }, h.k3, { p: v }); else delete h.k3; }); },
  k3t: function (t) { var v = t.dataset.k; pakaiAnim3(function (h) { if (v) h.k3.t = 2; else delete h.k3.t; }); },
  g3: function (t) { var v = t.dataset.k; pakaiAnim3(function (h) { if (v) h.g3 = Object.assign({ k: 20, d: 2 }, h.g3, { p: v }); else delete h.g3; }); },
  ulangi: function (t) { var z = St3, v = t.dataset.k, h = hs3(), o = h || blok3(); if (!o) return; henti3s(); catat3(); if (v) o.ulang = gerakAwal(o.ulang || {}, v, !!h); else o.ulang = {}; ulang3(); gambar3(); if (!h && v) jalan3s(z.i, z.i); },
  perbesar: function () { zoom3(1.12); }, perkecil: function () { zoom3(1 / 1.12); }, maju3: function () { urutLapis3(1); }, mundur3: function () { urutLapis3(-1); },
  balik: function () { var h = hs3(); if (!h) return; henti3s(); catat3(); h.balik = h.balik ? 0 : 1; gaya3(); tatap3(); gambar3(); },
  kunci: function (t) { var z = St3, id = t.dataset.id || z.h, h = z.b.hiasan.filter(function (y) { return y.id === id; })[0]; if (!h) return; henti3s(); catat3(); h.kunci = h.kunci ? 0 : 1; tatap3(); gambar3(); },
  sembunyi: function (t) { var z = St3, id = t.dataset.id || z.h, h = z.b.hiasan.filter(function (y) { return y.id === id; })[0] || blok3(); if (!h) return; henti3s(); catat3(); if (z.b.hiasan.indexOf(h) > -1) pisah3s(h); h.sembunyi = h.sembunyi ? 0 : 1; ulang3(); gambar3(); },
  dup: function () { var z = St3, h = hs3(), n; if (z.h === 'banyak') { var B = banyak3(), N; if (z.b.hiasan.length + B.length > maksHias()) return toast('Maksimal ' + maksHias() + ' elemen per halaman.', 'salah'); henti3s(); catat3(); N = B.map(function (h) { var c = Templat.salin(h); c.id = 'h' + Templat.id(); c.kunci = 0; delete c.grup; if (kini3().sl) c.di = [kini3().id]; c.x = bulat(c.x + 4); c.y = bulat(c.y + (c.dasar ? -4 : 4)); z.b.hiasan.push(c); return c.id; }); ulang3(); return pilihBanyak3(N); } if (!h) return; if (z.b.hiasan.length >= maksHias()) return toast('Maksimal ' + maksHias() + ' elemen per halaman.', 'salah'); henti3s(); catat3(); n = Templat.salin(h); n.id = 'h' + Templat.id(); n.kunci = 0; delete n.grup; if (kini3().sl) n.di = [kini3().id]; n.x = bulat(n.x + 4); n.y = bulat(n.y + (n.dasar ? -4 : 4)); z.b.hiasan.push(n); z.h = n.id; ulang3(); gambar3(); },
  pulih: function () { var z = St3; if (!blok3()) return; henti3s(); catat3(); delete z.b.blok[z.h.slice(2)]; ulang3(); gambar3(); },
  gaya: function (t) { var h = hs3(), q = blok3(), c = h ? h.ts = h.ts || {} : q, k = t.dataset.k; if (!c) return; henti3s(); catat3(); if (k === 'rata') c.rata = { center: 'left', left: 'right', right: 'center' }[c.rata || 'center']; else c[k] = c[k] ? 0 : 1; gaya3(); tatap3(); gambar3(); },
  font: function () {
    var z = St3, id = z.h, L = { tulis: 'Tulisan tangan', judul: 'Judul', isi: 'Isi' }, c = function () { var h = hs3(); return h ? h.ts = h.ts || {} : blok3(); }, v = (c() || {}).f || '', tb = function (r, n) { return '<button type="button" data-fv="' + esc(r) + '" data-font="' + esc(r) + '" class="' + (r === v ? 'on' : '') + '">Raka & Nadia<small>' + esc(n) + '</small></button>'; }, html = function () { var a = aset(['FONT']); return '<div class="antara"><h3>Font Anda</h3><button type="button" class="tb k" data-uf>' + ik('unggah') + 'Unggah font</button></div>' + (a.length ? '<div class="fnt-l">' + a.map(function (x) { return tb(x.ref, x.nama); }).join('') + '</div>' : '') + Object.keys(L).map(function (k) { return '<h3>' + L[k] + '</h3><div class="fnt-l">' + Object.keys(Font.G[k]).map(function (n) { return tb(n, n); }).join('') + '</div>'; }).join(''); };
    Modal.buka({ judul: 'Pilih font', lebar: true, kaki: '<button type="button" class="tb" data-fv="">Ikut tema</button>', isi: '<div id="fl" class="tumpuk">' + html() + '</div>', pasang: function (f, m) { f.addEventListener('click', function (e) { if (e.target.closest('[data-uf]')) return unggahAset('FONT').then(function (h) { if (h.length && f.isConnected) { $('#fl', f).innerHTML = html(); isiMedia(f); } }); var x = e.target.closest('[data-fv]'), o; if (!x || St3 !== z || z.h !== id) return; henti3s(); catat3(); o = c(); if (x.dataset.fv) o.f = x.dataset.fv; else delete o.f; m.tutup(true); gaya3(); tatap3(); gambar3(); }); } });
  },
  salinAdegan: function () { sisip3(); }
});

/* ---------- menyisipkan adegan ----------
   Adegan sisipan (p.sl) memakai kamera yang sama persis dengan adegan sebelumnya dan memakai elemennya bersama-sama, jadi tidak ada yang bergeser
   dan jumlah elemen tidak berlipat. Begitu satu elemen diubah di adegan sisipan, elemen itu dipisah menjadi salinan khusus adegan ini:
   adegan lain tetap seperti semula. Animasi yang memakai detik tetap diberi jeda selama adegan sisipan, sehingga adegan sesudahnya tetap pas. */
function sisip3() {
  var z = St3, P = z.b.kam.pos, k = z.b.kam, p, n, i, ke, J, T; if (P.length >= MAKS3) return toast('Maksimal ' + MAKS3 + ' adegan.', 'salah');
  henti3s(); satu3(); catat3(); p = kini3(); i = z.i; mulaiFilm3(); J = z.S.tiga.jadwal(z.b).J;
  n = Object.assign({}, p, { id: 'p' + Templat.id(), g: 'diam', m: 1, sl: 1, d: 1.5, t: +p.t > .5 ? p.t : 1.5 });
  /* tombol Buka atau isi yang hanya muncul di adegan akhir harus tetap di sana */
  var akhir = k.akhir && P.length > 1 && i === P.length - 1; ke = akhir ? i : i + 1; if (!(k.akhir && ke === P.length)) delete n.a;
  if (akhir) { if (p.g) n.g = p.g; else delete n.g; n.d = p.d; T = J[i].a; } else T = J[i].c;
  if (akhir) { P.splice(ke, 0, n); p.g = 'diam'; p.m = 1; p.d = 1.5; T = J[i].b; } else P.splice(ke, 0, n);
  z.b.hiasan.forEach(function (h) { if (Array.isArray(h.di) && h.di.length && h.di.indexOf(p.id) > -1) h.di.push(n.id); });
  if (Array.isArray(k.di) && k.di.indexOf(p.id) > -1) k.di.push(n.id);
  geserWaktu3(T, 0, n.t + 1.5, akhir); z.i = ke; z.h = ''; z.L = null; z.v = 'kam'; ulang3(); gambar3(); tatap3();
  toast(akhir ? 'Adegan ' + (ke + 1) + ' disisipkan sebelum adegan akhir' : 'Adegan ' + (ke + 1) + ' dibuat sama seperti adegan ' + (i + 1));
}
var BUKAN_UNSUR3 = /^(png|elemen|teks|contoh|tambah|tambahKosong|salinAdegan|hapus|kiri|kanan|pindah|usai|akhir|awal|siap|rentang|di|isi|kunci|sembunyi|rapi|lorong|film|satu|tembus|arah|dup|giliran|adegan|sub)$/;
function pisahPilihan3() { var z = St3; if (!z.S || !z.h || !kini3().sl || BUKAN_UNSUR3.test(z.aksi || '')) return; (z.h === 'banyak' ? banyak3() : [hs3()]).forEach(function (h) { if (h) pisah3s(h); }); }
/* h menjadi milik adegan ini saja; salinan keadaan lamanya (dengan id lama) tetap dipakai adegan lain */
function pisah3s(h) {
  var z = St3, p = kini3(), P = z.b.kam.pos, u = P.map(function (o) { return o.id; }), di = Array.isArray(h.di) && h.di.length ? h.di : u, lama = h.id, c, e, akhir; if (!p.sl || di.indexOf(p.id) < 0 || di.length < 2) return false;
  if (z.b.hiasan.length >= maksHias()) { toast('Sudah ' + maksHias() + ' elemen di halaman ini, jadi perubahan ini berlaku juga di adegan lain.', 'salah'); return false; }
  e = elH3(lama); c = Templat.salin(h); c.di = di.filter(function (x) { return x !== p.id; }); akhir = Math.max.apply(null, c.di.map(function (x) { return u.indexOf(x); }));
  h.id = 'h' + Templat.id(); h.di = [p.id]; delete h.m3; delete h.tn; if (akhir < u.indexOf(p.id)) delete c.k3; else delete h.k3;
  z.b.hiasan.splice(z.b.hiasan.indexOf(h), 0, c); if (e) e.dataset.h = h.id; if (z.h === lama) z.h = h.id; if (z.L) z.L = z.L.map(function (x) { return x === lama ? h.id : x; }); z.basi = 1; bisik3('Hanya berubah di adegan ini', true); return true;
}
/* Rentang waktu mulai detik a berubah panjang dari d0 menjadi d1. Titik animasi sesudahnya digeser; selama rentang itu keadaannya ditahan. */
function geserWaktu3(a, d0, d1, akhir0) {
  var b = St3.b, beda = d1 - d0, B = b.blok && typeof b.blok === 'object' ? b.blok : {}, R = function (v) { return Math.round(v * 1000) / 1000; }; if (Math.abs(beda) < .001) return;
  /* waktu tunggu (tn) dan waktu keluar (k3.t) dihitung sejak unsur pertama kali muncul. Bila tibanya melewati rentang ini, ikut digeser. */
  var J3 = St3.S.tiga.jadwal(b).J, P3 = b.kam.pos, isi3d = b.kam.akhir && P3.length > 1 ? [P3[P3.length - 1].id] : Array.isArray(b.kam.di) ? b.kam.di : [];
  var tunda3 = function (h, di) { var i = di && di.length ? P3.reduce(function (m, p, q) { return m < 0 && di.indexOf(p.id) > -1 ? q : m; }, -1) : 0, m0, w; if (i < 0) return; m0 = J3[i].b; if (akhir0 ? m0 >= a - .001 : m0 > a + .001) return; w = +h.tn || 0; if (w && m0 + w > a + d0 - .001) { h.tn = R(Math.max(0, w + beda)); return; } if (h.k3 && h.k3.p && +h.k3.t && m0 + w + +h.k3.t > a + d0 - .001) h.k3.t = R(Math.max(0, +h.k3.t + beda)); };
  b.hiasan.forEach(function (h) { tunda3(h, h.di); }); Object.keys(B).forEach(function (q) { if (B[q] && typeof B[q] === 'object') tunda3(B[q], isi3d); });
  b.hiasan.concat(Object.keys(B).map(function (q) { return B[q]; })).forEach(function (h) {
    if (!h || typeof h !== 'object') return; var m = h.masuk, x = h.keluar, c = h.kf, j, t, T, n, awal, akhir;
    if (m && m.p && m.w !== 'gulir' && +m.j > a + d0 - .001) m.j = R(Math.max(0, +m.j + beda)); if (x && x.p && x.w === 'waktu' && +x.t > a + d0 - .001) x.t = R(Math.max(0, +x.t + beda));
    if (Gerak.titik(c).length < 2 || c.l) return; j = +c.j || 0; if (j >= a + d0) { c.j = R(Math.max(0, j + beda)); return; }
    t = a - j; T = Gerak.titik(c).map(Gerak.rapi).sort(function (y, w) { return y.t - w.t; }); akhir = Math.min(+c.d || 4, T[T.length - 1].t); if (akhir <= t + d0 + .001) return;
    if (!d0) {      /* sisipan baru: potong kurva di detik ini, lalu tahan */
      n = T.filter(function (y) { return y.t < t - .001; }); var iris = function (dari, ke, geser) { for (var q = 1; q <= 8; q++) { var w = dari + (ke - dari) * q / 8, v = Object.assign({}, Gerak.nilaiKf(c, w)); v.t = R(w + geser); v.e = 'rata'; n.push(v); } };
      var z = T.filter(function (y) { return y.t > t + .001; })[0], p0 = n[n.length - 1], lurus = z && z.e === 'rata'; awal = Object.assign({}, Gerak.nilaiKf(c, t), { t: R(t), e: 'rata' });
      if (p0 && z && !lurus && T.every(function (y) { return Math.abs(y.t - t) > .001; })) iris(p0.t, t, 0); else { var sama = T.filter(function (y) { return Math.abs(y.t - t) <= .001; })[0]; n.push(sama ? Object.assign({}, awal, { e: sama.e || 'halus' }) : awal); lurus = lurus || !!sama; }
      n.push(Object.assign({}, awal, { t: R(t + beda) })); if (z && !lurus && p0) iris(t, z.t, beda); else if (z) n.push(Object.assign({}, z, { t: R(z.t + beda) }));
      T.filter(function (y) { return z && y.t > z.t; }).forEach(function (y) { n.push(Object.assign({}, y, { t: R(y.t + beda) })); });
    } else n = T.map(function (y) { return y.t > t + d0 - .001 ? Object.assign({}, y, { t: R(Math.max(t, y.t + beda)) }) : y; });
    c.t = n.map(function (y) { var o = { t: Math.min(60, y.t), x: y.x, y: y.y, s: y.s, r: y.r, o: y.o }; if (y.e) o.e = y.e; return o; }); c.d = R(Math.min(60, (+c.d || 4) + beda));
  });
}
