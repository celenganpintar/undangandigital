/* konversi.js (v2.15.0) — mengubah Template AI HTML/ZIP (kontrak v1) menjadi desain editor utama, tanpa menyentuh template aslinya.
   Tulisan, gambar, kotak, latar, dan animasi masuk menjadi unsur yang bisa diedit; RSVP, ucapan, hitung mundur, galeri, cerita,
   susunan acara, lokasi, dan amplop menjadi bagian bawaan sehingga tetap terisi otomatis. Desain tidak pernah dijadikan satu gambar.
   Yang tidak bisa dibawa (dilaporkan ke pengguna): efek JavaScript/3D dan animasi CSS buatan sendiri. */
var KonversiAI = (function () {
  'use strict';
  var TINGGI = 1200;
  function angka(v, a, b) { return Math.round(Math.max(a, Math.min(b, v)) * 10) / 10; }
  function pc(px) { return px / 390 * 100; }
  var MASUK = { pudar: 'pudar', naik: 'naik', turun: 'turun', kiri: 'geser-kiri', kanan: 'geser-kanan', membesar: 'membesar', blur: 'blur' };
  var KOMPONEN = { rsvp: 'rsvp', ucapan: 'ucapan', countdown: 'hitung', galeri: 'galeri', cerita: 'cerita', susunan: 'susunan', acara: 'lokasi', rekening: 'amplop' };

  /* hasil urai → desain. Fungsi murni supaya bisa diuji tanpa browser. */
  function susun(U, jenis) {
    var sahFont = function (n) { return n && ((U.font || []).indexOf(n) > -1 || (typeof Font !== 'undefined' && Font._b(n) !== null)) ? n : ''; };
    var d = Templat.kosong(jenis), B = [], catatan = [], warnaT = {}, fontT = {}, besar = null, ada = {}, terbuang = 0;
    d.acara = { zona: 'WITA' }; d.musik = { aset: '', mulai: 0, volume: .6 };
    function baru(tipe) { var b = Templat.bagianBaru(tipe, jenis, null, 0); b.hiasan = []; b.latar = { jenis: 'tema' }; B.push(b); return b; }
    function latar(b, l) {
      if (!l) return; if (l.aset) b.latar = { jenis: 'gambar', aset: l.aset, gelap: 0, ganti: 1 };
      else if (l.w2) b.latar = { jenis: 'gradasi', w1: l.w1, w2: l.w2, sudut: l.sudut || 180 };
      else if (l.w1) b.latar = { jenis: 'warna', w1: l.w1 };
    }
    function hias(it, y, k) {
      var h = Templat.hiasanBaru(''); h.x = angka(pc(it.x), -90, 190); h.y = angka(pc(y), -90, 880); h.lebar = angka(pc(it.w), 1, 200); h.depan = 1; h.z = 0; h.masuk = it.anim && MASUK[it.anim] ? { p: MASUK[it.anim], d: 1, j: angka((it.jeda || 0) / 1000, 0, 10) } : {}; h.op = it.op === undefined ? 100 : angka(it.op * 100, 0, 100);
      if (it.rot) h.rot = angka(it.rot, -180, 180); if (it.id) h.slot = String(it.id).slice(0, 40); if (it.paralaks) h.z = angka(it.paralaks * 40, -100, 100);
      if (it.k === 'teks') {
        var uk = angka(pc(it.uk) * (k || 1), 1.5, 60); h.aset = 'teks'; h.tk = String(it.t).slice(0, 1000); h.x = angka(pc(it.x) - 1, -90, 190); h.lebar = angka(pc(it.w) + 3, 4, 100);
        h.ts = { uk: uk, f: sahFont(it.font), w: it.warna || '', tebal: it.tebal ? 1 : 0, miring: it.miring ? 1 : 0, rata: it.rata, jarak: angka((it.jarak || 0) / it.uk, -.1, .8), baris: angka(it.baris || 1.25, .8, 3) };
      } else if (it.k === 'kotak') {
        h.aset = 'btk:kotak'; h.bt = { t: angka(it.h / it.w * 100, 2, 2000), sudut: angka((it.radius || 0) / it.w * 100, 0, 50), w: it.warna || '', kosong: it.warna ? 0 : 1, g: it.tepi || 0, gw: it.warnaTepi || '' };
      } else if (it.k === 'gambar') {
        if (it.potong || /^acara:/.test(it.ref)) { h.aset = 'btk:kotak'; h.bt = { t: angka(it.h / it.w * 100, 2, 2000), sudut: angka((it.radius || 0) / it.w * 100, 0, 50), foto: it.ref, g: it.tepi || 0, gw: it.warnaTepi || '' }; }
        else h.aset = it.ref;
      }
      return h;
    }
    function hitung(it) { if (it.k !== 'teks') return; var n = it.t.length; if (it.warna) warnaT[it.warna] = (warnaT[it.warna] || 0) + n; if (sahFont(it.font)) fontT[it.font] = (fontT[it.font] || 0) + n; if (!besar || it.uk > besar.uk) besar = it; }

    var S = U.sampul;
    if (S) {
      var sb = baru('sampul'); sb.varian = 'bebas'; var L = S.isi.filter(function (i) { return !(i.k === 'teks' && /\{\{\s*tamu\b|kepada/i.test(i.t)) && !(i.k === 'kotak' && i.tombol); });
      var bawah = L.reduce(function (m, i) { return i.k === 'kotak' && i.h > 600 ? m : Math.max(m, i.y + i.h); }, 0), f = bawah > 540 ? 540 / bawah : 1;
      sb.isi = { atas: '', judul: '', tanggal: '', sapa: S.sapa || 'Kepada Yth.', tombol: S.tombol || 'Buka Undangan', catatan: '' }; latar(sb, S.latar);
      L.slice(0, 80).forEach(function (i) { hitung(i); sb.hiasan.push(hias(i, i.y * f)); }); terbuang += Math.max(0, L.length - 80);
    }
    (U.bagian || []).forEach(function (seg) {
      var komp = seg.isi.filter(function (i) { return i.k === 'komponen'; }), isi = seg.isi.filter(function (i) { return i.k !== 'komponen'; }), judul = null;
      var kepala = komp.length && isi.length && isi.length <= 2 && isi.every(function (i) { return i.k === 'teks'; });
      if (kepala) { judul = isi; isi = []; }
      var mulai = 0, tinggi = Math.max(seg.h, 1);
      /* bagian yang sangat tinggi dipecah supaya tetap nyaman diedit dan tidak melewati batas kanvas */
      while (isi.length && mulai < tinggi) {
        var ujung = Math.min(tinggi, mulai + TINGGI), bagi = isi.filter(function (i) { return i.y >= mulai - (mulai ? 0 : 1e4) && (i.y < ujung || ujung === tinggi); });
        if (bagi.length > 70) { ujung = bagi[70].y > mulai + 80 ? bagi[70].y : ujung; bagi = bagi.filter(function (i, n) { return n < 70; }); }
        if (bagi.length) {
          var h = ujung - mulai, v = h <= 440 ? 'setengah' : h <= 860 ? 'satu' : 'panjang', H = v === 'setengah' ? 422 : v === 'satu' ? 844 : 1266, geser = h < H && h > H * .6 ? (H - h) / 2 : 0;
          var b = baru('bebas'); b.varian = v; latar(b, seg.latar); bagi.forEach(function (i) { hitung(i); b.hiasan.push(hias(i, i.y - mulai + geser)); });
        }
        if (ujung <= mulai) break; mulai = ujung;
      }
      komp.forEach(function (k) {
        var tipe = KOMPONEN[k.nama]; if (!tipe) { if (k.nama === 'qr') catatan.push('Kode QR tamu memakai tampilan bawaan'); return; } if (ada[tipe]) return; ada[tipe] = 1;
        var b = baru(tipe); latar(b, seg.latar); if (judul) { b.isi.judul = judul[0].t; if (b.isi.teks !== undefined && judul[1]) b.isi.teks = judul[1].t; judul = null; }
      });
    });
    if (!B.length) throw new Error('Isi template tidak bisa dibaca.');
    d.bagian = B.slice(0, 40);
    var top = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; })[0]; };
    if (U.latar) d.tema.warna.latar = U.latar; if (top(warnaT)) d.tema.warna.teks = top(warnaT); if (besar && besar.warna) d.tema.warna.utama = besar.warna; if (U.aksen) d.tema.warna.aksen = U.aksen;
    if (besar && sahFont(besar.font)) d.tema.font.judul = besar.font; if (top(fontT)) d.tema.font.isi = top(fontT);
    if (U.efek) catatan.push('Efek 3D/JavaScript dari template tidak ikut; pakai Studio 3D sebagai gantinya');
    if (U.css) catatan.push('Animasi CSS buatan sendiri diganti animasi masuk editor');
    if (terbuang || B.length > 40) catatan.push('Sebagian unsur melebihi batas editor dan dilewati');
    return { desain: d, catatan: 'Template sudah bisa diedit penuh. Periksa letaknya' + (catatan.length ? '. ' + catatan.join('. ') : '') + '.' };
  }

  /* menggambar Template AI di bingkai sandbox tersembunyi, lalu meminta susunan unsurnya */
  function dari(ai, jenis) {
    var wadah = document.createElement('div'); wadah.setAttribute('aria-hidden', 'true'); wadah.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;height:844px;overflow:hidden'; document.body.appendChild(wadah);
    var S = UndanganAI.tampil(wadah, { v: 1, ai: ai, varian: 'foto', tujuan: 'GABUNGAN', acara: {}, daftar: [], data: {}, ubahan: {} }, { edit: true, urai: true, contoh: true, elemen: [] }).mulai(), buang = function () { try { S.akhir(); } catch (e) { } wadah.remove(); };
    return S.siap.then(function () { return new Promise(function (ok) { setTimeout(ok, 900); }); }).then(function () { return S.urai(); }).then(function (u) { buang(); u.font = ai.font || []; return unggahSvg(u).then(function () { return susun(u, jenis); }); }, function (e) { buang(); throw e; });
  }
  /* gambar SVG yang tertulis langsung di HTML diunggah dulu (dibersihkan oleh Unggah.siapkan) */
  function unggahSvg(u) {
    var L = [], sudah = {}; (u.sampul ? u.sampul.isi : []).concat.apply(u.sampul ? u.sampul.isi : [], (u.bagian || []).map(function (s) { return s.isi; })).forEach(function (i) { if (i.svg) L.push(i); });
    return L.slice(0, 20).reduce(function (p, it) { return p.then(function () { if (sudah[it.svg]) { it.ref = sudah[it.svg]; return; } return Unggah.siapkan(new File([it.svg], 'hiasan.svg', { type: 'image/svg+xml' }), 'BINGKAI').then(function (h) { return Unggah.kirim(h, 'BINGKAI'); }).then(function (a) { it.ref = sudah[it.svg] = a.ref; }).catch(function () { }); }); }, Promise.resolve()).then(function () { var buang = function (s) { s.isi = s.isi.filter(function (i) { return !i.svg || i.ref; }); }; if (u.sampul) buang(u.sampul); (u.bagian || []).forEach(buang); });
  }
  return { susun: susun, dari: dari };
})();

/* Dijalankan DI DALAM bingkai sandbox (diubah menjadi teks), jadi tidak boleh memakai apa pun dari luar. */
function URAI_AI(namaUrl) {
  var d = document, w = window, H = d.documentElement, sisa = 600;
  function hex(c) { var m = /rgba?\(\s*([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,\/ ]+([\d.]+))?/.exec(c || ''); if (!m || (m[4] !== undefined && +m[4] < .05)) return ''; return '#' + [1, 2, 3].map(function (i) { return ('0' + Math.round(+m[i]).toString(16)).slice(-2); }).join('').toUpperCase(); }
  function urlDari(bg) { var m = /url\(["']?([^"')]+)["']?\)/.exec(bg || ''); return m ? namaUrl(m[1]) : ''; }
  function latarDari(e) {
    for (var x = e; x && x !== H; x = x.parentElement) {
      var s = w.getComputedStyle(x), a = urlDari(s.backgroundImage); if (a) return { aset: a };
      var g = /gradient\((.*)\)/.exec(s.backgroundImage || ''); if (g) { var c = (g[1].match(/rgba?\([^)]*\)/g) || []).map(hex).filter(Boolean), sd = /(-?[\d.]+)deg/.exec(g[1]); if (c.length) return { w1: c[0], w2: c[c.length - 1], sudut: sd ? +sd[1] : 180 }; }
      var k = hex(s.backgroundColor); if (k) return { w1: k };
    }
    return null;
  }
  function tampak(e, s) { return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .02; }
  function sudut(t) { var m = /matrix\(([-\d.e]+),\s*([-\d.e]+)/.exec(t || ''); return m ? Math.round(Math.atan2(+m[2], +m[1]) * 180 / Math.PI) : 0; }
  function urai(akar) {
    var out = [], ra = akar.getBoundingClientRect(), L = ra.left, T = ra.top, daftar = {};
    function kotak(e) { var r = e.getBoundingClientRect(); return { x: r.left - L, y: r.top - T, w: r.width, h: r.height }; }
    function tambah(o, e, s) { if (sisa <= 0 || o.w < 2 || o.h < 1) return; sisa--; var p = e.closest('[data-anim]'), q = e.closest('[data-parallax]'), i = e.closest('[data-id]'); if (p) { o.anim = p.getAttribute('data-anim'); o.jeda = +p.getAttribute('data-delay') || 0; } if (q) o.paralaks = +q.getAttribute('data-parallax') || 0; if (i) o.id = i.getAttribute('data-id'); if (s) { o.rot = sudut(s.transform); var op = 1; for (var x = e; x && x !== akar.parentElement; x = x.parentElement) op *= +w.getComputedStyle(x).opacity; o.op = op; } out.push(o); }
    function tulis(e, s, teks, r) {
      teks = teks.replace(/\{\{[^{}]*\}\}/g, function (m) { return m.toLowerCase(); }).replace(/[ \t\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').trim(); if (!teks) return;
      var uk = parseFloat(s.fontSize) || 16, lh = parseFloat(s.lineHeight), f = (s.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
      tambah({ k: 'teks', t: teks, x: r.x, y: r.y, w: r.w, h: r.h, uk: uk, warna: hex(s.color), font: /^(serif|sans-serif|system-ui|inherit|cursive|monospace)$/i.test(f) ? '' : f, tebal: +s.fontWeight >= 600, miring: s.fontStyle === 'italic', rata: /center/.test(s.textAlign) ? 'center' : /right|end/.test(s.textAlign) ? 'right' : 'left', jarak: parseFloat(s.letterSpacing) || 0, baris: lh ? lh / uk : 1.25 }, e, s);
    }
    function jalan(e) {
      if (sisa <= 0 || /^(STYLE|SCRIPT|TEMPLATE|NOSCRIPT|BR)$/i.test(e.tagName)) return; var s = w.getComputedStyle(e); if (!tampak(e, s)) return;
      var komp = e.getAttribute('data-component') || e.getAttribute('data-dari'); if (komp) { if (!daftar[komp]) { daftar[komp] = 1; var r0 = kotak(e); out.push({ k: 'komponen', nama: komp, x: r0.x, y: r0.y, w: r0.w, h: r0.h }); } return; }
      var aksi = e.getAttribute('data-action'); if (aksi) return;
      var r = kotak(e), radius = parseFloat(s.borderTopLeftRadius) || 0, tepi = s.borderTopStyle !== 'none' ? parseFloat(s.borderTopWidth) || 0 : 0;
      if (/%/.test(s.borderTopLeftRadius)) radius = radius / 100 * r.w;
      if (e.tagName === 'IMG') { var ref = e.getAttribute('data-ud-ref') || namaUrl(e.currentSrc || e.src); if (ref) tambah({ k: 'gambar', ref: ref, x: r.x, y: r.y, w: r.w, h: r.h, potong: s.objectFit === 'cover' || radius > 0, radius: radius, tepi: tepi, warnaTepi: hex(s.borderTopColor) }, e, s); return; }
      if (e.tagName.toLowerCase() === 'svg') { var svg = new XMLSerializer().serializeToString(e).replace(/currentColor/g, s.color); if (svg.length < 60000 && r.w > 6) tambah({ k: 'gambar', svg: svg, x: r.x, y: r.y, w: r.w, h: r.h }, e, s); return; }
      if (e !== akar) {
        var bg = urlDari(s.backgroundImage), isi = hex(s.backgroundColor), induk = latarDari(e.parentElement);
        if (bg) tambah({ k: 'gambar', ref: bg, x: r.x, y: r.y, w: r.w, h: r.h, potong: true, radius: radius }, e, s);
        else if ((isi && !(induk && induk.w1 === isi && !radius)) || tepi) tambah({ k: 'kotak', x: r.x, y: r.y, w: r.w, h: r.h, warna: isi, radius: radius, tepi: tepi, warnaTepi: hex(s.borderTopColor), tombol: e.tagName === 'BUTTON' }, e, s);
      }
      var anak = Array.prototype.slice.call(e.children), sebaris = anak.every(function (a) { return /^(BR|SPAN|B|I|EM|STRONG|SMALL|SUP|SUB|U)$/.test(a.tagName) && /inline/.test(w.getComputedStyle(a).display) || a.tagName === 'BR'; });
      var adaTeks = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (sebaris && (adaTeks || anak.length)) { if (e.innerText && e.innerText.trim()) { var pl = parseFloat(s.paddingLeft) || 0, pr = parseFloat(s.paddingRight) || 0, pt = parseFloat(s.paddingTop) || 0; tulis(e, s, e.innerText, { x: r.x + pl, y: r.y + pt, w: r.w - pl - pr, h: r.h - pt }); } return; }
      Array.prototype.forEach.call(e.childNodes, function (n) { if (n.nodeType === 1) jalan(n); else if (n.nodeType === 3 && n.nodeValue.trim()) { var g = d.createRange(); g.selectNodeContents(n); var q = g.getBoundingClientRect(); tulis(e, s, n.nodeValue.replace(/\s+/g, ' '), { x: q.left - L, y: q.top - T, w: q.width, h: q.height }); } });
    }
    jalan(akar); return out;
  }
  function anakIsi(e) { return Array.prototype.slice.call(e.children).filter(function (c) { if (c.hasAttribute('data-cover') || /^(STYLE|SCRIPT|TEMPLATE|NOSCRIPT)$/i.test(c.tagName) || /(^| )(ud-|gs-)/.test(c.className && c.className.baseVal === undefined ? c.className : '')) return false; var s = w.getComputedStyle(c); return s.display !== 'none' && s.position !== 'fixed' && c.getBoundingClientRect().height > 1; }); }
  function segmen(e, hasil, dalam) {
    var a = anakIsi(e), r = e.getBoundingClientRect(), langsung = e.hasAttribute('data-component') || e.hasAttribute('data-dari');
    if (e === d.body || (!langsung && dalam < 4 && a.length > 1 && r.height > 900) || (!langsung && dalam < 4 && a.length === 1 && anakIsi(a[0]).length > 1)) a.forEach(function (c) { segmen(c, hasil, dalam + 1); }); else hasil.push(e);
  }
  var hasil = { bagian: [], sampul: null, latar: (latarDari(d.body) || latarDari(H) || {}).w1 || '', efek: !!d.querySelector('[data-effect]'), css: Array.prototype.some.call(d.querySelectorAll('style'), function (s) { return s.textContent.indexOf('@keyframes') > -1; }) };
  var c = d.querySelector('[data-cover]');
  H.classList.remove('ud-lihat-isi'); H.classList.add('ud-lihat-sampul'); w.scrollTo(0, 0);
  if (c) { var tb = c.querySelector('[data-action="open"]'), isiC = urai(c); hasil.sampul = { isi: isiC, latar: latarDari(c), tombol: tb ? tb.textContent.trim().slice(0, 30) : '' }; }
  H.classList.remove('ud-lihat-sampul'); H.classList.add('ud-lihat-isi'); d.body.classList.add('terbuka'); w.scrollTo(0, 0);
  var S = []; segmen(d.body, S, 0);
  S.forEach(function (e) { var r = e.getBoundingClientRect(); var isi = urai(e); if (isi.length) hasil.bagian.push({ h: r.height, latar: latarDari(e), isi: isi }); });
  return hasil;
}
