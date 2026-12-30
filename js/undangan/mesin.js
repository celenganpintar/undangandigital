/* mesin.js — mengubah data desain menjadi halaman undangan. Dipakai halaman tamu, pratinjau template, dan kanvas editor.
   Aturan: semua teks lewat textContent, semua warna/angka/tautan disaring, dan isi TIDAK PERNAH bergantung pada animasi untuk terlihat. */
var Undangan = (function () {
  'use strict';
  var U = CC.util;
  function el(t, k, isi) { var e = document.createElement(t); if (k) e.className = k; if (isi !== undefined && isi !== null) (Array.isArray(isi) ? isi : [isi]).forEach(function (x) { if (x === null || x === undefined || x === false) return; e.appendChild(typeof x === 'object' ? x : document.createTextNode(x)); }); return e; }
  function warna(v, d) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v : d; }
  function angka(v, a, b, d) { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
  function tautan(v) { v = String(v || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; }
  function terang(h) { var c = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000; }
  var IKON = {
    hati: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z', centang: 'M5 12l5 5 9-10', kirim: 'M4 12l16-8-6 16-3-6zM11 14l9-10', bintang: 'M12 4l2.400 5.200 5.600.600-4.200 3.800 1.200 5.600-5-2.900-5 2.900 1.200-5.600L4 9.800l5.600-.600z', bunga: 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM12 9.500c-3-6 3-6 0 0ZM14.500 12c6-3 6 3 0 0ZM12 14.500c3 6-3 6 0 0ZM9.500 12c-6 3-6-3 0 0', hadiah: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-6 0-5-6 0 0 5-6 6 0 0 0', telepon: 'M6 3h4l2 5-2.500 1.500a11 11 0 0 0 5 5L16 12l5 2v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z', pesan: 'M4 5h16v11H9l-5 4z',
    putar: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z', senyap: 'M9 9v9M9 5l12-2v11M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM3 3l18 18', peta: 'M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.800 12 21 12 21ZM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z', kalender: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', salin: 'M9 9h11v11H9zM5 15H4V4h11v1', surat: 'M3 6h18v12H3zM3 7l9 7 9-7', main: 'M8 5v14l11-7z', panah: 'M9 5l7 7-7 7', panahKiri: 'M15 5l-7 7 7 7', tutup: 'M6 6l12 12M18 6L6 18', bawah: 'M6 9l6 6 6-6', jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', ig: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17.300 6.700h.01'
  };
  function ikon(n) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ik'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IKON[n]); s.appendChild(p); return s; }
  function tombol(k, teks, ik, fn) { var b = el('button', k, [ik ? ikon(ik) : null, teks ? el('span', '', teks) : null]); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function tautanEl(k, teks, ik, href) { var a = el('a', k, [ik ? ikon(ik) : null, el('span', '', teks)]); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

  /* ---------- efek masuk (Motion). arah & jarak dikalikan kekuatan */
  var MASUK = {
    pudar: function () { return { opacity: [0, 1] }; }, naik: function (k) { return { opacity: [0, 1], y: [64 * k, 0] }; }, turun: function (k) { return { opacity: [0, 1], y: [-64 * k, 0] }; },
    'geser-kiri': function (k) { return { opacity: [0, 1], x: [-90 * k, 0] }; }, 'geser-kanan': function (k) { return { opacity: [0, 1], x: [90 * k, 0] }; }, membesar: function (k) { return { opacity: [0, 1], scale: [Math.max(.1, 1 - .35 * k), 1] }; }, mengecil: function (k) { return { opacity: [0, 1], scale: [1 + .3 * k, 1] }; },
    putar: function (k) { return { opacity: [0, 1], rotate: [-16 * k, 0], scale: [.86, 1] }; }, blur: function (k) { return { opacity: [0, 1], filter: ['blur(' + 14 * k + 'px)', 'blur(0px)'] }; }, tersingkap: function () { return { opacity: [1, 1], clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'] }; }, balik: function (k) { return { opacity: [0, 1], rotateY: [75 * Math.min(1.1, k), 0] }; }
  };
  var LABEL_MASUK = [['', 'Tanpa'], ['pudar', 'Memudar'], ['naik', 'Naik'], ['turun', 'Turun'], ['geser-kiri', 'Dari kiri'], ['geser-kanan', 'Dari kanan'], ['membesar', 'Membesar'], ['mengecil', 'Mengecil'], ['putar', 'Putar lembut'], ['blur', 'Blur ke jelas'], ['tersingkap', 'Tersingkap'], ['balik', 'Berbalik']];
  var LABEL_TEKS = [['', 'Tanpa'], ['pudar', 'Memudar'], ['baris', 'Per baris'], ['kata', 'Per kata'], ['huruf', 'Per huruf'], ['tulis', 'Seperti ditulis']];
  var LABEL_ULANG = [['', 'Diam'], ['ayun', 'Ayun'], ['melayang', 'Melayang'], ['putar', 'Berputar'], ['denyut', 'Berdenyut']];
  var LABEL_GULIR = [['', 'Tanpa'], ['naik', 'Paralaks naik'], ['turun', 'Paralaks turun'], ['samping', 'Geser samping'], ['putar', 'Berputar']];
  var LABEL_BUKA = [['amplop', 'Amplop terbuka'], ['tirai', 'Tirai terbelah'], ['pintu', 'Pintu terbuka'], ['segel', 'Segel pecah'], ['pudar', 'Memudar'], ['naik', 'Naik ke atas'], ['samping', 'Geser ke samping'], ['lingkaran', 'Lingkaran membesar'], ['zoom', 'Masuk mendekat'], ['buku', 'Seperti buku'], ['langsung', 'Langsung terbuka'], ['peran', 'Gambar terbuka sendiri']];
  /* peran gambar saat sampul dibuka: [kunci, nama, mulai (detik), lama] */
  var PERAN = [['', 'Tidak ikut'], ['pintu-kiri', 'Daun pintu kiri', .25, 1.5], ['pintu-kanan', 'Daun pintu kanan', .25, 1.5], ['tirai-kiri', 'Tirai kiri', .25, 1.7], ['tirai-kanan', 'Tirai kanan', .25, 1.7], ['geser-kiri', 'Bergeser ke kiri', .25, 1.2], ['geser-kanan', 'Bergeser ke kanan', .25, 1.2], ['segel', 'Segel lepas', .1, .7], ['tutup', 'Tutup amplop', .75, .9], ['kartu', 'Kartu keluar', 1.5, 1.1], ['atas', 'Naik ke atas', .5, 1.2], ['bawah', 'Turun ke bawah', .5, 1.2], ['angkat', 'Tutup terangkat', .8, 1], ['pita', 'Pita terlepas', .1, .8], ['jatuh', 'Terlepas dan jatuh', .1, .8], ['buku', 'Sampul buku membalik', .35, 1.6], ['rol-atas', 'Gulungan atas naik', .7, 1.5], ['rol-bawah', 'Gulungan bawah turun', .7, 1.5], ['gulungan', 'Kertas terbentang', .7, 1.5], ['muncul', 'Muncul setelah terbuka', 1.8, .7], ['mekar', 'Membesar lalu hilang', .2, 1], ['hilang', 'Memudar', .2, .7], ['diam', 'Tetap di tempat', 0, .1]];
  var LABEL_PARTIKEL = [['', 'Tanpa'], ['kelopak', 'Kelopak jatuh'], ['bintang', 'Kilau bintang'], ['kunang', 'Kunang-kunang'], ['salju', 'Salju'], ['daun', 'Daun jatuh']];
  var ease = [.22, .8, .3, 1];

  /* gaya sebagian huruf dalam satu kotak teks */
  function gayaRuas(x, g) { var s = x.style, w = warna(g.w); if (w) s.color = w; if (g.f) { s.fontFamily = Font.css(g.f); Font.pakai([g.f]); } if (g.b !== undefined) s.fontWeight = g.b ? 700 : 400; if (g.i !== undefined) s.fontStyle = g.i ? 'italic' : 'normal'; if (g.uk !== undefined) s.fontSize = angka(g.uk, 20, 500, 100) / 100 + 'em'; return x; }
  /* tulisan bergaya campuran: tiap kata tetap satu keping walau gayanya berganti di tengah kata */
  function pecahRuas(e, cara) {
    var tiap = [], frag = document.createDocumentFragment(), kata = null, st = null, gk = null; Array.from(e.childNodes).forEach(function (c) { var g = c.nodeType === 1 ? c : null; Array.from(c.textContent).forEach(function (h) {
      if (/\s/.test(h)) { kata = null; var r = document.createTextNode(h); if (g) { var z = g.cloneNode(false); z.appendChild(r); r = z; } frag.appendChild(r); return; } if (!kata) { kata = el('span', 'kt'); kata.setAttribute('aria-hidden', 'true'); frag.appendChild(kata); gk = undefined; if (cara !== 'huruf') tiap.push(kata); } if (gk !== g) { gk = g; st = g ? g.cloneNode(false) : document.createElement('span'); kata.appendChild(st); }
      if (cara === 'huruf') { var x = el('span', 'kt', h); st.appendChild(x); tiap.push(x); } else st.appendChild(document.createTextNode(h)); }); }); e.textContent = ''; e.appendChild(frag); return tiap;
  }
  function pecah(e, cara) {
    var t = e.textContent, tiap = [], frag = document.createDocumentFragment();
    if (cara === 'huruf' && (t.length > 60 || /[\u0600-\u06ff]/.test(t) || e.classList.contains('tulis'))) cara = 'kata';
    e.setAttribute('aria-label', t); if (!/^H\d$/.test(e.tagName)) e.setAttribute('role', 'text'); if (e.__rs) return pecahRuas(e, cara);
    t.split(/(\s+)/).forEach(function (w) {
      if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
      var s = el('span', 'kt'); s.setAttribute('aria-hidden', 'true');
      if (cara === 'huruf') Array.from(w).forEach(function (h) { var x = el('span', 'kt', h); s.appendChild(x); tiap.push(x); }); else { s.textContent = w; tiap.push(s); }
      frag.appendChild(s);
    });
    e.textContent = ''; e.appendChild(frag); return tiap;
  }

  function tampil(root, desain, o) {
    o = o || {};
    var S = { d: desain, o: o, root: root, tmr: {}, lepas: [], terbuka: false }, M = window.Motion, gs = window.gsap, edit = !!o.edit;
    var selesaiSesi = false, pantauBagian = null, gerakan = new Set(), tundaGerak = new Set();
    var nav = navigator, hemat = !!(nav.connection && nav.connection.saveData), tenang = typeof Gerakan !== 'undefined' && Gerakan.mati(desain);      // bawaan: undangan tetap bergerak walau efek animasi perangkat dimatikan
    if (typeof Gerakan !== 'undefined') Gerakan.tandai(desain);
    var ringan = !edit && o.ringan !== false && (o.ringan || hemat || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2 && !!nav.deviceMemory && nav.deviceMemory <= 4));
    if (window.ScrollTrigger && gs) { gs.registerPlugin(window.ScrollTrigger); window.ScrollTrigger.config({ ignoreMobileResize: true }); }
    var label = {}; ((o.jenis && o.jenis.skema) || []).forEach(function (s) { label[s.k] = s.label; });
    var T = function (v) { return U.isi(v, S.d.acara, edit ? label : null).trim(); };
    var W = function () { return S.d.tema.warna; };
    /* isian dengan nilai bawaan: L = tulisan, Y = nyala/mati */
    function isianDef(b, k) { return Templat.DEF[b.tipe].isi.filter(function (f) { return f.k === k; })[0] || {}; }
    function L(b, k) { return T((b.isi || {})[k]) || isianDef(b, k).g || ''; }
    function Y(b, k) { var v = (b.isi || {})[k]; return v === undefined || v === null || v === '' ? !!isianDef(b, k).g : !!Number(v); }
    /* ikon tombol bisa diganti atau dihilangkan */
    function ikT(b, k, d) { var c = ((b.kom || {})[k] || {}).ik; return c === '-' ? '' : Object.prototype.hasOwnProperty.call(IKON, c || '') ? c : d; }
    function foto(ref) { ref = String(ref || ''); if (/^acara:/.test(ref)) ref = String(S.d.acara[ref.slice(6)] || ''); if (/^contoh:/.test(ref)) return o.contoh ? ref : ''; return Media.urai(ref) ? ref : ''; }
    /* teks bebas mengenal {{tamu}} selain semua isian di tab Data */
    var TB = function (v) { return U.isi(v, Object.assign({}, S.d.acara, { tamu: o.tamu ? o.tamu.nama : edit || o.contoh ? 'Bapak Ahmad & Keluarga' : 'Tamu Undangan' }), edit ? label : null); };
    /* bingkai foto. Tanpa foto: di editor tampil kotak ajakan, di halaman tamu tidak ditampilkan sama sekali */
    function fotoEl(ref, k, an, lebar, alt) {
      var r = foto(ref), w = el('div', 'ft ' + (k || '')); if (an) w.dataset.an = 'foto';
      if (!r) { if (!edit) return null; w.classList.add('kosong'); w.appendChild(el('span', '', 'Foto')); return w; }
      var i = el('img'); i.alt = alt || ''; i.decoding = 'async'; if (!edit && lebar !== 0) i.loading = 'lazy';
      if (/^contoh:/.test(r)) i.src = Templat.ilustrasi(r.slice(7), S.d.tema.warna); else Media.gambar(i, r, Media.lebar(lebar || 480), lebar === 0 || k === 'penuh' || /^sl/.test(k) || /:png:/.test(r));
      w.appendChild(i); w.__ref = r; return w;
    }
    function jd(t, k, tag) { t = T(t); if (!t) return null; var e = el(tag || 'h2', 'jd ' + (k || ''), t); e.dataset.an = 'teks'; return e; }
    function p(t, k) { t = T(t); if (!t) return null; var e = el('p', 'tx ' + (k || ''), t); e.dataset.an = 'blok'; return e; }
    function blok(k, isi) { var e = el('div', k, isi); e.dataset.an = 'blok'; return e; }
    function kepala(b) { var j = jd(b.isi.judul); return j ? el('header', 'kpl', [j, el('span', 'gr')]) : null; }
    function item(b) { return Array.isArray(b.isi.item) ? b.isi.item.filter(function (x) { return x && typeof x === 'object'; }) : []; }

    /* waktu acara */
    function saat() { var a = S.d.acara; if (!U.tanggalSah(a.tanggal)) return null; var j = /^(\d{1,2})[:.](\d{2})/.exec(a.jam || '') || [0, '08', '00'], z = { WIB: 7, WITA: 8, WIT: 9 }[a.zona] || 8, t = a.tanggal.split('-').map(Number); return new Date(Date.UTC(t[0], t[1] - 1, t[2], +j[1] - z, +j[2])); }
    function kalender() {
      var m = saat(); if (!m) return; var a = S.d.acara, s = new Date(m.getTime() + 3 * 36e5), f = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ''); }, nama = S.judul || 'Undangan', lok = [a.tempat, a.alamat].filter(Boolean).join(', ');
      if (/iPhone|iPad|iPod|Macintosh/.test(nav.userAgent)) {
        var x = function (v) { return String(v).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'); }, ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Undangan Digital//ID', 'BEGIN:VEVENT', 'UID:' + f(m) + '@undangan', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(m), 'DTEND:' + f(s), 'SUMMARY:' + x(nama), 'LOCATION:' + x(lok), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        var l = el('a'); l.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); l.download = 'undangan.ics'; document.body.appendChild(l); l.click(); l.remove();
      } else window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(nama) + '&dates=' + f(m) + '/' + f(s) + '&location=' + encodeURIComponent(lok), '_blank', 'noopener');
    }
    var tKal = function (b) { return T(b.isi.tombol) && (saat() || edit) ? blok('ak', tombol('tb garis', T(b.isi.tombol), ikT(b, 'tombol', 'kalender'), function () { if (!edit) kalender(); })) : null; };

    /* ---------- pembuat isi per bagian; null = bagian tidak ditampilkan ke tamu */
    var B = {
      bebas: function (b) { return edit && !b.hiasan.length ? [el('div', 'ajak', 'Kanvas kosong. Tambahkan dari menu Teks, Elemen, atau Foto.')] : []; },
      sampul: function (b) {
        var tamu = o.tamu ? o.tamu.nama : edit ? 'Bapak Ahmad & Keluarga' : o.contoh ? 'Bapak Ahmad & Keluarga' : 'Tamu Undangan', v = b.varian, n = el('div', 'nt', tamu), ad = T(b.isi.judul);
        if (o.memuatTamu) n.classList.add('nunggu');
        S.elTamu = n;
        var kartu = el('div', 'sapa', [el('span', 'sp', T(b.isi.sapa) || 'Kepada Yth.'), n]), t = tombol('tb buka', T(b.isi.tombol) || 'Buka Undangan', ikT(b, 'tombol', 'surat'), function () { if (!edit) S.buka(); }), bk = b.bukaan || {}, tj = { ketuk: 'Ketuk untuk membuka', geser: 'Geser untuk membuka', tahan: 'Tekan dan tahan untuk membuka' }[bk.cara];
        if (tj && !bk.tb) { t.classList.add('ptj', 'pt-' + bk.cara); t.lastChild.textContent = T(bk.tulis) || tj; }
        var nm = el('h1', 'jd nama', ad), atas = el('div', 'sa', [T(b.isi.atas) ? el('p', 'kecil', T(b.isi.atas)) : null, nm, T(b.isi.tanggal) ? el('p', 'tgl', T(b.isi.tanggal)) : null]), bawah = el('div', 'sb', [kartu, t, T(b.isi.catatan) ? el('p', 'cat', T(b.isi.catatan)) : null]), tengah = null;
        if (v === 'amplop') { var f = fotoEl(b.isi.foto, 'dlm', 0, 0); tengah = el('div', 'amp', [el('div', 'amp-b'), el('div', 'amp-k', f || [el('span', 'amp-m', ad)]), el('div', 'amp-d'), el('div', 'amp-f'), el('div', 'amp-s')]); tengah.lastChild.innerHTML = Ornamen.svg('segel', [W().aksen]); }
        if (v === 'kartu' || v === 'garis') return [el('div', 'krs', [atas, bawah])]; if (v === 'bebas') return [el('div', 'sa'), bawah]; if (v === 'atas') { var fa = fotoEl(b.isi.foto, '', 0, 0); return [fa && el('div', 'sbk', fa), atas, bawah]; } if (v === 'bulat' || v === 'polaroid' || v === 'oval') tengah = el('div', 'sbk', fotoEl(b.isi.foto, { bulat: 'bundar', polaroid: 'polar', oval: 'oval' }[v], 0, 0));
        if (v === 'bingkai') tengah = el('div', 'sbk', fotoEl(b.isi.foto, 'lengkung', 0, 0));
        if (v === 'penuh' || v === 'kiri') { var g = fotoEl(b.isi.foto, '', 0, 0); if (g) { g.className = 'ft penuh'; b.__latar = g; } }
        return [atas, tengah, bawah];
      },
      utama: function (b) {
        var v = b.varian, f = v === 'teks' || (S.tetap && v === 'penuh') ? null : fotoEl(b.isi.foto, { bingkai: 'lengkung', oval: 'oval', bulat: 'bundar', polaroid: 'polar', atas: 'atas' }[v] || 'penuh', v !== 'penuh', 0), h = el('div', 'hr', [T(b.isi.atas) ? p(b.isi.atas, 'kecil') : null, jd(b.isi.judul, 'nama', 'h1'), p(b.isi.sub, 'tgl')]);
        if (v === 'penuh' && f) { b.__latar = f; f.dataset.zoom = 1; return [h]; }
        if (f) { delete f.dataset.an; f = el('div', 'wf', f); f.dataset.an = 'foto'; } return v === 'bingkai' || v === 'polaroid' || v === 'atas' ? [f, h] : [h, f];
      },
      pembuka: function (b) { return [blok('ktp', [jd(b.isi.judul), p(b.isi.teks, 'besar'), p(b.isi.sumber, 'sumber')])]; },
      tokoh: function (b) {
        var it = item(b).map(function (x, i) { var ig = String(x.ig || '').replace(/^@/, ''); var n = T(x.nama); if (!n && !edit) return null; var e = el('div', 'org', [fotoEl(x.foto, 'pot', 1, 300, n), jd(x.nama, 'nm', 'h3'), p(x.ket), /^[\w.]{1,30}$/.test(ig) ? blok('ak', tautanEl('tb kecil garis', '@' + ig, ikT(b, 'tombol', 'ig'), 'https://instagram.com/' + ig)) : null]); return e; }).filter(Boolean);
        if (!it.length && !edit) return null; var a = []; it.forEach(function (x, i) { if (i && it.length === 2) a.push(el('span', 'dan', L(b, 'dan'))); a.push(x); });
        return [kepala(b), p(b.isi.teks), el('div', 'daftar-org', a)];
      },
      hitung: function (b) {
        var m = saat(); if (!m && !edit) return null; var N = ['t_hari', 't_jam', 't_menit'].concat(Y(b, 's_detik') ? ['t_detik'] : []).map(function (x) { return L(b, x); }), cincin = b.varian === 'cincin', k = N.map(function (n) { return el('div', 'ang', [el('b', '', '0'), el('span', '', n)]); }), w = blok('htg h' + N.length, k), pes = el('p', 'tx selesai'); pes.hidden = true;
        var jalan = function () { if (!m) return; var s = Math.floor((m - Date.now()) / 1000); if (s <= 0) { w.hidden = true; pes.hidden = false; pes.textContent = L(b, s > -86400 ? 't_tiba' : 't_lewat'); return; } [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].slice(0, N.length).forEach(function (v, i) { if (cincin) k[i].style.setProperty('--c', (Math.min(1, v / [100, 24, 60, 60][i]) * 360).toFixed(1) + 'deg'); var t = String(v), e = k[i].firstChild; if (i) t = ('0' + t).slice(-2); if (e.textContent !== t) e.textContent = t; }); };
        jalan(); clearInterval(S.tmr[b.id]); S.tmr[b.id] = setInterval(jalan, 1000); return [kepala(b), p(b.isi.teks), w, pes, tKal(b)];
      },
      kalender: function (b) {
        var a = S.d.acara.tanggal; if (!U.tanggalSah(a)) return edit ? [kepala(b), p('Isi tanggal acara di tab Data.')] : null; var q = a.split('-').map(Number), aw = (new Date(Date.UTC(q[0], q[1] - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(q[0], q[1], 0)).getUTCDate(), t = el('div', 'kal');
        ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (h) { t.appendChild(el('span', 'h', h)); }); for (var i = 0; i < aw; i++) t.appendChild(el('span')); for (i = 1; i <= n; i++) t.appendChild(el('span', i === q[2] ? 'ini' : '', String(i)));
        if (b.varian === 'besar') return [blok('lbr kbs', [kepala(b), el('span', 'tx', U.isi('{{tanggal|hari}}', S.d.acara)), el('b', '', String(q[2])), /bulan|tahun/.test(b.isi.judul || '') ? null : el('span', 'tx', U.isi('{{tanggal|bulan}} {{tanggal|tahun}}', S.d.acara))]), tKal(b)];
        if (b.varian === 'minggu') { var s0 = t.children[7 + aw + q[2] - 1], br = Math.floor((aw + q[2] - 1) / 7), kd = Array.from(t.children); kd.forEach(function (x, i) { if (i >= 7 && Math.floor((i - 7) / 7) !== br) x.remove(); }); if (s0) s0.classList.add('ini'); }
        t.setAttribute('role', 'img'); t.setAttribute('aria-label', U.tanggal(a)); return [blok('lbr', [kepala(b), t]), tKal(b)];
      },
      cerita: function (b) { var it = item(b).map(function (x) { return T(x.judul) || T(x.ket) ? el('div', 'crt', [fotoEl(x.foto, 'cr', 1, 420, T(x.judul)) && foto(x.foto) ? fotoEl(x.foto, 'cr', 1, 420, T(x.judul)) : null, blok('crt-i', [T(x.waktu) ? el('span', 'wkt', T(x.waktu)) : null, T(x.judul) ? el('h3', 'sj', T(x.judul)) : null, T(x.ket) ? el('p', 'tx', T(x.ket)) : null])]) : null; }).filter(Boolean); if (!it.length && !edit) return null; var g = el('div', 'grs', it); g.dataset.garis = 1; return [kepala(b), g]; },
      susunan: function (b) { var z = S.d.acara.zona || '', it = item(b).map(function (x) { var j = T(x.jam); return T(x.judul) && (j || edit || x.jam === '' || !/\{\{/.test(x.jam || '')) ? blok('ssn', [j ? el('b', 'jm', j + (/^\d{1,2}[:.]\d{2}$/.test(j) && (T(x.zona) || z) ? ' ' + (T(x.zona) || z) : '')) : null, el('div', '', [el('h3', 'sj', T(x.judul)), T(x.ket) ? el('p', 'tx', T(x.ket)) : null])]) : null; }).filter(Boolean); if (!it.length && !edit) return null; var g = el('div', 'grs', it); g.dataset.garis = 1; return [kepala(b), g]; },
      lokasi: function (b) {
        var z = S.d.acara.zona || '', it = item(b).map(function (x) {
          var zi = T(x.zona) || z, tp = T(x.tempat), tg = T(x.tanggal), al = T(x.alamat), mu = T(x.mulai), se = T(x.selesai); if (!tp && !edit) return null; var peta = tautan(T(x.peta)) || (tp ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([tp, al].filter(Boolean).join(', ')) : '');
          var bsr = b.varian === 'tanggal' && /(\d{1,2})\s+([A-Za-z]{3,})/.exec(tg); return blok('lok', [bsr ? el('div', 'tgb', [el('b', '', bsr[1]), el('span', '', bsr[2].slice(0, 3))]) : null, T(x.judul) ? el('h3', 'sj besar', T(x.judul)) : null, tg ? el('p', 'ltg', tg) : null, mu ? el('p', 'lj', [Y(b, 's_jam') ? ikon('jam') : null, mu + (se ? ' – ' + se : /^\d/.test(mu) ? ' – ' + L(b, 't_selesai') : '') + (zi ? ' ' + zi : '')]) : null, tp ? el('p', 'lp', tp) : null, al ? el('p', 'tx', al) : null, peta && Y(b, 's_peta') ? tautanEl('tb', L(b, 'tombol'), ikT(b, 'tombol', 'peta'), peta) : null]);
        }).filter(Boolean); return it.length || edit ? [kepala(b), p(b.isi.teks), el('div', 'dlok', it)] : null;
      },
      galeri: function (b) {
        var r = (Array.isArray(b.isi.foto) ? b.isi.foto : []).filter(foto); if (!r.length) return edit ? [kepala(b), el('div', 'ajak', 'Tambahkan foto di panel pengaturan')] : null;
        var f = r.map(function (x, i) { var e = fotoEl(x, 'gl', b.varian === 'mozaik' || b.varian === 'kisi', b.varian === 'kisi' ? 220 : 420, 'Foto ' + (i + 1)); if (b.varian !== 'tumpuk') { e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Perbesar foto ' + (i + 1)); e.addEventListener('click', function () { if (!edit) perbesar(r, i); }); e.addEventListener('keydown', function (k) { if (k.key === 'Enter') e.click(); }); } return e; });
        var g = el('div', 'gal n' + Math.min(6, r.length), f); if (b.varian === 'tumpuk') { var w = blok('', [g, r.length > 1 ? tombol('tb garis kecil', L(b, 'tombol'), ikT(b, 'tombol', 'panah'), function () { geserKartu(g, 1); }) : null]); tumpuk(g); return [kepala(b), w]; }
        if (b.varian === 'geser') { g.dataset.an = 'blok'; var ti = el('div', 'titik', r.map(function (x, i) { return el('i', i ? '' : 'on'); })); g.addEventListener('scroll', function () { var n = Math.round(g.scrollLeft / Math.max(1, (g.scrollWidth - g.clientWidth)) * (r.length - 1)); Array.from(ti.children).forEach(function (x, i) { x.className = i === n ? 'on' : ''; }); }, { passive: true }); return [kepala(b), g, r.length > 1 ? ti : null]; }
        return [kepala(b), g];
      },
      dresscode: function (b) { var w = (Array.isArray(b.isi.warna) ? b.isi.warna : []).filter(function (x) { return warna(x); }); return [kepala(b), p(b.isi.teks), w.length ? blok('dc', w.map(function (x) { var e = el('i'); e.style.background = x; return e; })) : null]; },
      video: function (b) {
        var m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(T(b.isi.url)); if (!m) return edit ? [kepala(b), el('div', 'ajak', 'Tempel tautan YouTube di panel pengaturan')] : null;
        var w = blok('vid'), t = tombol('vm', '', 'main', function () { if (edit) return; S.jeda(true); var f = el('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0&playsinline=1'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = 'Video'; w.textContent = ''; w.appendChild(f); });
        t.setAttribute('aria-label', 'Putar video'); var g = el('img'); g.alt = ''; g.loading = 'lazy'; g.src = 'https://i.ytimg.com/vi/' + m[1] + '/hqdefault.jpg'; g.onerror = function () { g.remove(); }; w.appendChild(g); w.appendChild(t); return [kepala(b), w];
      },
      amplop: function (b) {
        var it = item(b).filter(function (x) { return T(x.nomor); }).map(function (x) { return blok('rek', [el('b', 'bk', T(x.bank)), el('span', 'nr', T(x.nomor)), T(x.nama) ? el('span', 'an', L(b, 't_an') + ' ' + T(x.nama)) : null, tombol('tb kecil garis', L(b, 'tombol'), ikT(b, 'tombol', 'salin'), function (e) { salinTeks(T(x.nomor).replace(/[^\dA-Za-z]/g, ''), e.currentTarget); })]); }), al = T(b.isi.alamat);
        if (al) it.push(blok('rek', [el('b', 'bk', L(b, 't_kado')), el('span', 'tx', al), tombol('tb kecil garis', L(b, 'tombol2'), ikT(b, 'tombol', 'salin'), function (e) { salinTeks(al, e.currentTarget); })])); if (!it.length) return edit ? [kepala(b), p(b.isi.teks), el('div', 'ajak', 'Tambahkan rekening di panel pengaturan')] : null; return [kepala(b), p(b.isi.teks), el('div', 'drek', it)];
      },
      rsvp: function (b) { if (!o.tamu && !edit && !o.contoh) return null; var ac = o.tamu && o.tamu.acara; return [kepala(b), p(b.isi.teks)].concat(ac && ac.length > 1 ? ac.map(function (a) { return formRsvp(b, a); }) : [formRsvp(b)]); },
      ucapan: function (b) { return [kepala(b), p(b.isi.teks), boxUcapan(b)]; },
      tanya: function (b) { var it = item(b).filter(function (x) { return T(x.t); }).map(function (x) { var d = el('details', '', [el('summary', '', [el('span', '', T(x.t)), ikon('bawah')]), el('p', 'tx', T(x.j))]); d.dataset.an = 'blok'; return d; }); return it.length || edit ? [kepala(b), el('div', 'tny', it)] : null; },
      penutup: function (b) { var f = !S.tetap && b.varian === 'foto' ? fotoEl(b.isi.foto, 'penuh', 0, 480) : null; if (f) { b.__latar = f; f.dataset.zoom = 1; } var i = [jd(b.isi.judul), p(b.isi.teks), T(b.isi.nama) ? jd(b.isi.nama, 'nama tulis', 'p') : null], g = b.varian === 'bingkai' && fotoEl(b.isi.foto, 'lengkung', 0, 480); if (g) { g = el('div', 'wf', g); g.dataset.an = 'foto'; } return b.varian === 'kartu' ? [blok('pnt', i)] : g ? [g].concat(i) : i; }
    };

    function salinTeks(t, b) { var ok = function () { var s = b.querySelector('span'), a = s.dataset.a || s.textContent; s.dataset.a = a; s.textContent = 'Tersalin'; setTimeout(function () { s.textContent = a; }, 1600); }, cad = function () { var x = el('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) { } x.remove(); }; if (nav.clipboard) nav.clipboard.writeText(t).then(ok, cad); else cad(); }

    /* ---------- RSVP & ucapan */
    /* ac = satu acara dari undangan gabungan alur baru: tiap acara punya jawaban sendiri */
    function formRsvp(b, ac) {
      var w = blok('frm'), t = o.tamu || { nama: 'Bapak Ahmad & Keluarga', batas: 3 }, r = ac ? ac.rsvp : t.rsvp, pilih = r ? r.kehadiran : '', n = r && r.jumlah ? r.jumlah : 1;
      function gambar(ubah) {
        w.textContent = ''; if (ac) w.appendChild(el('h3', 'sj besar', ac.nama));
        if (r && !ubah) {
          w.appendChild(el('p', 'sj', L(b, { HADIR: 't_okh', TIDAK: 't_okt' }[r.kehadiran] || 't_okr'))); w.appendChild(el('p', 'tx', (r.nama || t.nama) + ' · ' + ({ HADIR: L(b, 't_hadir') + (Y(b, 's_jumlah') ? ', ' + r.jumlah + ' orang' : ''), TIDAK: L(b, 't_tidak'), RAGU: L(b, 't_ragu') })[r.kehadiran]));
          if (r.kehadiran === 'HADIR' && o.kode && Y(b, 's_kode')) { var q = el('div', 'qr'); w.appendChild(q); w.appendChild(el('p', 'cat', L(b, 't_kode'))); muatSkrip('vendor/qrcode.js').then(function () { var c = qrcode(0, 'M'); c.addData(o.kode); c.make(); q.innerHTML = c.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }).catch(function () { q.textContent = o.kode; }); }
          if (!o.ditutup) w.appendChild(tombol('tb garis kecil', L(b, 't_ubah'), '', function () { gambar(true); })); return;
        }
        if (o.ditutup) { w.appendChild(el('p', 'tx', L(b, 't_tutup'))); return; }
        var pl = el('div', 'pil'), jml = el('div', 'jml'), er = el('p', 'er'), ang = el('b', '', String(n)); er.setAttribute('role', 'alert'); pl.setAttribute('role', 'radiogroup'); pl.setAttribute('aria-label', 'Kehadiran');
        [['HADIR', L(b, 't_hadir')], ['TIDAK', L(b, 't_tidak')]].concat(Y(b, 's_ragu') || pilih === 'RAGU' ? [['RAGU', L(b, 't_ragu')]] : []).forEach(function (x) { var c = tombol('pl' + (pilih === x[0] ? ' on' : ''), x[1], '', function () { pilih = x[0]; Array.from(pl.children).forEach(function (e) { var y = e === c; e.classList.toggle('on', y); e.setAttribute('aria-checked', y); }); jml.hidden = pilih === 'TIDAK' || t.batas < 2 || !Y(b, 's_jumlah'); }); c.setAttribute('role', 'radio'); c.setAttribute('aria-checked', pilih === x[0]); pl.appendChild(c); });
        var ub = function (d) { n = Math.max(1, Math.min(t.batas, n + d)); ang.textContent = n; }, m = tombol('st', '−', '', function () { ub(-1); }), q2 = tombol('st', '+', '', function () { ub(1); }); m.setAttribute('aria-label', 'Kurangi'); q2.setAttribute('aria-label', 'Tambah'); [el('span', '', L(b, 't_jumlah')), m, ang, q2].forEach(function (x) { jml.appendChild(x); }); jml.hidden = pilih === 'TIDAK' || (!pilih && !edit) || t.batas < 2 || !Y(b, 's_jumlah');
        var kirim = tombol('tb penuh', T(b.isi.tombol) || 'Kirim Konfirmasi', ikT(b, 'tombol', ''), function () {
          if (edit) return; er.textContent = ''; if (!pilih) { er.textContent = 'Pilih kehadiran Anda terlebih dahulu.'; return; } if (nm && !nm.value.trim()) { er.textContent = 'Tulis nama Anda terlebih dahulu.'; nm.focus(); return; } if (o.contoh || !o.kirimRsvp) { r = { kehadiran: pilih, jumlah: n }; gambar(); return; }
          kirim.disabled = true; kirim.classList.add('proses'); o.kirimRsvp(Object.assign({ kehadiran: pilih, jumlah: n }, nm ? { nama: nm.value.trim() } : {}, ac ? { acara: ac.id } : {})).then(function (h) { r = h; if (ac) ac.rsvp = h; else t.rsvp = h; gambar(); }).catch(function (e) { er.textContent = e.message; kirim.disabled = false; kirim.classList.remove('proses'); });
        });
        var nm = null; if (t.bersama) { nm = el('input', 'nmi'); nm.type = 'text'; nm.maxLength = 60; nm.placeholder = L(b, 't_nama'); nm.setAttribute('aria-label', L(b, 't_nama')); nm.autocomplete = 'name'; nm.value = (r && r.nama) || ''; }
        [el('p', 'nmt', t.nama), nm, pl, jml, er, kirim].filter(Boolean).forEach(function (x) { w.appendChild(x); });
      }
      gambar(); return w;
    }
    function boxUcapan(b) {
      var w = blok('ucp'), ls = el('div', 'ucl'), data = o.ucapan || (edit || o.contoh ? [{ nama: 'Ibu Rina', isi: 'Selamat berbahagia, semoga dilancarkan sampai hari H.', waktu: '' }, { nama: 'Budi Santoso', isi: 'Turut bahagia untuk kalian berdua!', waktu: '' }] : []);
      function daftar(d) { ls.textContent = ''; if (!d.length) ls.appendChild(el('p', 'tx', L(b, 't_kosong'))); d.forEach(function (x) { ls.appendChild(el('div', 'uc', [el('b', '', x.nama), x.waktu && Y(b, 's_tgl') ? el('time', '', U.tanggal(x.waktu.slice(0, 10), 'pendek')) : null, el('p', '', x.isi)])); }); }
      if (o.tamu || edit || o.contoh) {
        var ta = el('textarea'), er = el('p', 'er'), rid = null, hit = el('span', 'hit', '0/500'); er.setAttribute('role', 'alert'); ta.maxLength = 500; ta.rows = 3; ta.placeholder = L(b, 't_isi'); ta.setAttribute('aria-label', L(b, 't_isi')); ta.readOnly = edit; ta.addEventListener('input', function () { hit.textContent = ta.value.length + '/500'; rid = null; });
        var k = tombol('tb penuh', L(b, 'tombol'), ikT(b, 'tombol', ''), function () {
          if (edit) return; er.textContent = ''; if (!ta.value.trim()) { er.textContent = 'Tulis ucapan terlebih dahulu.'; return; } if (!o.kirimUcapan) return; rid = rid || 'u' + Templat.id() + Templat.id();
          k.disabled = true; k.classList.add('proses'); o.kirimUcapan({ isi: ta.value, rid: rid }).then(function (d) { ta.value = ''; hit.textContent = '0/500'; rid = null; daftar(d); }).catch(function (e) { er.textContent = e.message; }).then(function () { k.disabled = false; k.classList.remove('proses'); });
        }); w.appendChild(ta); w.appendChild(hit); w.appendChild(er); w.appendChild(k);
      }
      daftar(data); w.appendChild(ls); return w;
    }

    /* ---------- galeri: perbesar & kartu bertumpuk */
    function perbesar(r, i) {
      var d = el('div', 'lb'), g = el('div', 'lbg'), x0 = null, lama = document.activeElement; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Foto');
      function isi(n) { i = (n + r.length) % r.length; g.textContent = ''; var im = el('img'); im.alt = 'Foto ' + (i + 1) + ' dari ' + r.length; if (/^contoh/.test(r[i])) im.src = Templat.ilustrasi(r[i].slice(7), S.d.tema.warna); else Media.gambar(im, r[i], 1200); g.appendChild(im); if (M && !tenang) M.animate(im, { opacity: [0, 1], scale: [.94, 1] }, { duration: .35 }); }
      function tutup() { S.tutupFoto = null; d.remove(); document.removeEventListener('keydown', key); if (!selesaiSesi && lama && lama.isConnected) lama.focus({ preventScroll: true }); } function key(e) { if (e.key === 'Escape') tutup(); if (e.key === 'ArrowRight') isi(i + 1); if (e.key === 'ArrowLeft') isi(i - 1); }
      var t = tombol('lbt', '', 'tutup', tutup); t.setAttribute('aria-label', 'Tutup'); d.appendChild(g); d.appendChild(t); if (r.length > 1) { var a = tombol('lbp kr', '', 'panahKiri', function () { isi(i - 1); }), b = tombol('lbp kn', '', 'panah', function () { isi(i + 1); }); a.setAttribute('aria-label', 'Sebelumnya'); b.setAttribute('aria-label', 'Berikutnya'); d.appendChild(a); d.appendChild(b); }
      d.addEventListener('click', function (e) { if (e.target === d || e.target === g) tutup(); }); d.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); d.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50 && r.length > 1) isi(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
      S.tutupFoto = tutup; document.addEventListener('keydown', key); document.body.appendChild(d); isi(i); t.focus();
    }
    function susunKartu(g) { var n = g.children.length; Array.from(g.children).forEach(function (c, i) { c.style.zIndex = n - i; c.style.opacity = i > 3 ? 0 : 1; c.style.transform = 'translateY(' + i * 10 + 'px) rotate(' + (i ? (i % 2 ? 3.5 : -3.5) * Math.min(i, 2) * .8 : 0) + 'deg) scale(' + (1 - Math.min(i, 4) * .04) + ')'; }); }
    function geserKartu(g, arah) { var c = g.firstElementChild; if (!c || g.dataset.sibuk || g.children.length < 2) return; g.dataset.sibuk = 1; var beres = function () { g.appendChild(c); c.style.transition = ''; delete g.dataset.sibuk; susunKartu(g); }; c.style.transition = 'transform .38s ease, opacity .38s'; c.style.transform = 'translateX(' + arah * 120 + '%) rotate(' + arah * 14 + 'deg)'; c.style.opacity = 0; setTimeout(beres, tenang ? 0 : 380); }
    function tumpuk(g) { susunKartu(g); var x = null, c = null; g.addEventListener('pointerdown', function (e) { if (edit) return; x = e.clientX; c = g.firstElementChild; }); g.addEventListener('pointermove', function (e) { if (x === null || g.dataset.sibuk) return; var d = e.clientX - x; c.style.transition = 'none'; c.style.transform = 'translateX(' + d + 'px) rotate(' + d / 18 + 'deg)'; }); var l = function (e) { if (x === null) return; var d = e.clientX - x; x = null; c.style.transition = ''; if (Math.abs(d) > 60) geserKartu(g, d > 0 ? 1 : -1); else susunKartu(g); }; g.addEventListener('pointerup', l); g.addEventListener('pointercancel', l); }

    /* ---------- latar & hiasan */
    // Satu pemutar di luar .bag. Kamera dan animasi halaman tidak menggerakkan latar ini.
    function pasangLatarTetap() {
      S.tetap = null;
      var l = S.d.latarTetap || {}, mode = l.mode;
      if (!/^(gambar|jalan|slide|video)$/.test(mode)) return;
      var video = mode === 'video', slide = mode === 'slide', v = video && Media.urai(l.video);
      if (video ? !(v && /^(mp4|webm)$/.test(v.f)) :
          slide ? !(Array.isArray(l.foto) && l.foto.some(foto)) : !foto(l.gambar)) return;
      var data = {
        jenis: video ? 'video' : slide ? 'slide' : 'gambar',
        aset: video ? l.video : l.gambar, poster: l.poster, foto: l.foto,
        gerak: mode === 'jalan' ? 'jalan' : 'diam', arah:'', st:'geser',
        d:l.d, sd:l.sd, posisi:l.posisi, gelap:angka(l.gelap,0,90,38)
      };
      var e = latar({tipe:'tetap',id:'@tetap',latar:data});
      if (!e.__foto) return;
      e.classList.add('latar-tetap');
      e.setAttribute('aria-hidden','true');
      e.querySelectorAll('img').forEach(function (im,i) { if (i < 2) im.loading='eager'; });
      root.appendChild(e); S.tetap = e;
      if (video) {
        var putar = function () { mainVideo(e, !document.hidden && (edit || !S.sampul || S.terbuka)); };
        document.addEventListener('visibilitychange',putar);
        S.lepas.push(function () { document.removeEventListener('visibilitychange',putar); });
      }
    }
    function latar(b) {
      if (S.tetap && b.tipe !== 'sampul') {
        delete b.__latar;
        // Pertahankan geometri tepi lama tanpa memuat media tersembunyi.
        var kosong = el('div','lt-w');
        if (/^(sobek|lengkung|gelombang|miring)$/.test(b.tepi || '')) kosong.classList.add('tp-' + b.tepi);
        kosong.__foto = true;
        return kosong;
      }
      var l = b.latar || {}, w = W(), e = el('div', 'lt-w'), dasar = el('div', 'lt'), j = l.jenis || 'tema', a = warna(l.w1, w.latar), c = warna(l.w2, w.kartu), pola = l.pola && /^[a-z]{3,10}$/.test(l.pola) ? l.pola : '';
      dasar.style.background = j === 'warna' ? a : j === 'gradasi' ? 'linear-gradient(' + angka(l.sudut, 0, 360, 180) + 'deg,' + a + ',' + c + ')' : w.latar;
      if (pola) dasar.appendChild(el('div', 'pola p-' + pola));
      var g = b.__latar; delete b.__latar; if (g && l.ganti && (/^(warna|gradasi)$/.test(j) || (j === 'gambar' && l.aset))) g = null;      // latar dipilih sendiri: foto bawaan model tidak menutupinya
      if (!g && j === 'gambar') g = fotoEl(l.aset, 'penuh', 0, 480); clearInterval(S.tmr['l' + b.id]); if (j === 'slide' || j === 'video') g = (j === 'slide' ? latarSlide : latarVideo)(b, l) || g; else if (g && l.gerak) g = latarGerak(g, l); if (g && l.gerak === 'diam') delete g.dataset.zoom;
      if (g) { if (j === 'gambar' && !l.blur0) { g.classList.add('ada-latar'); } var im = g.querySelector('img'); if (im) { im.style.objectPosition = '50% ' + angka(l.posisi, 0, 100, 50) + '%'; if (angka(l.blur, 0, 20, 0) && !ringan) { im.style.filter = 'blur(' + angka(l.blur, 0, 20, 0) + 'px)'; im.style.transform = 'scale(1.1)'; } } if (l.paralaks && l.gerak !== 'diam' && !g.dataset.zoom) g.dataset.paralaks = 1; dasar.appendChild(g); }
      var gelap = angka(l.gelap, 0, 90, g && b.tipe !== 'x' ? (g.classList.contains('kosong') ? 0 : 38) : 0); if (g && gelap) { var t = el('div', 'tirai'); t.style.background = b.varian === 'penuh' || b.varian === 'foto' ? 'linear-gradient(180deg,rgba(0,0,0,' + gelap / 260 + '),rgba(0,0,0,' + gelap / 200 + ') 45%,rgba(0,0,0,' + Math.min(.92, gelap / 62) + '))' : 'rgba(0,0,0,' + gelap / 100 + ')'; dasar.appendChild(t); }
      e.appendChild(dasar); e.__foto = !!g && !!g.querySelector('img,video'); if (/^(sobek|lengkung|gelombang|miring)$/.test(b.tepi || '')) e.classList.add('tp-' + b.tepi); return e;
    }
    /* latar bergerak: zoom sinematik & gambar berjalan mendatar (sambungannya dicerminkan supaya tidak terlihat patah) */
    function latarGerak(g, l) {
      var i = g.querySelector('img'); if (!i || tenang || ringan) return g; var d = angka(l.d, 4, 120, l.gerak === 'jalan' ? 40 : 18); g.style.setProperty('--ld', d + 's');
      if (/^(mundur|kiri|kanan|naik|turun|nafas)$/.test(l.gerak)) { delete g.dataset.zoom; g.classList.add('lt-g', 'lg-' + l.gerak); }
      if (l.gerak === 'zoom') { delete g.dataset.zoom; g.classList.add('lt-zoom'); }
      if (l.gerak === 'jalan') { delete g.dataset.zoom; g.classList.add('lt-jalan'); if (l.arah === 'kanan') g.classList.add('kanan'); var j = el('div', 'jln'); [0, 1, 2, 3].forEach(function (n) { var c = n ? i.cloneNode() : i; c.loading = 'eager'; if (n % 2) c.classList.add('cermin'); if (n) { if (i.__siap) i.__siap.then(function (siap) { if (siap) c.style.visibility = ''; });
        var pantau = new MutationObserver(function () { if (i.src && c.src !== i.src) c.src = i.src; }); c.__pantau = pantau; pantau.observe(i, { attributes: true, attributeFilter: ['src'] }); } j.appendChild(c); }); g.appendChild(j); }
      return g;
    }
    function latarSlide(b, l) {
      var r = (Array.isArray(l.foto) ? l.foto : []).filter(foto).slice(0, 10), w; if (!r.length) return edit ? el('div', 'ft penuh kosong', [el('span', '', 'Pilih foto slideshow')]) : null; w = el('div', 'ft penuh lt-slide' + (l.st === 'geser' ? ' geser' : '')); if (l.gerak === 'zoom' && !tenang && !ringan) w.classList.add('lt-zoom'); var d = angka(l.sd, 2, 20, 5); w.style.setProperty('--ld', d * 2 + 's');
      r.forEach(function (x, i) { var f = fotoEl(x, 'sl' + (i ? '' : ' on'), 0, 480); w.appendChild(f); }); if (r.length > 1 && !tenang) { var n = 0; S.tmr['l' + b.id] = setInterval(function () { if (S.jedaT || document.hidden || !w.isConnected || (b.tipe === 'tetap' && S.sampul && !S.terbuka && !edit && !o.langsung) || w.closest('.luar,.membuka')) return;
        var a = w.children, next = n;
        for (var i = 1; i < a.length; i++) {
          var idx = (n + i) % a.length, im = a[idx].querySelector('img');
          if (im && im.complete && im.naturalWidth && im.style.visibility !== 'hidden') { next = idx; break; }
          if (im && im.loading === 'lazy') im.loading = 'eager';
        }
        if (next === n) return;
        Array.from(a).forEach(function (y,i) { y.className = 'ft sl' + (i === n ? ' lewat' : i === next ? ' on' : ''); });
        n = next; }, d * 1000); } return w;
    }
    function latarVideo(b, l) {
      var u = Media.urai(l.aset), w = el('div', 'ft penuh lt-video'), p = foto(l.poster); if (!u || !/^(mp4|webm)$/.test(u.f)) return edit ? el('div', 'ft penuh kosong', [el('span', '', 'Pilih video latar')]) : null; if (p) { var i = el('img'); i.alt = ''; Media.gambar(i, p, Media.lebar(480)); w.appendChild(i); }
      if (tenang || ringan) { if (!p) return null; return w; } var v = document.createElement('video'); v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.disablePictureInPicture = true; v.preload = 'auto'; v.addEventListener('playing', function () { v.classList.add('siap'); }); v.__ref = l.aset; w.appendChild(v); return w;
    }
    /* video hanya diunduh saat bagiannya mendekat, dan berhenti saat sudah lewat */
    function mainVideo(sec, jalan) { sec.querySelectorAll('.lt-video video').forEach(function (v) { v.__mau = jalan; if (!jalan) { v.pause(); return; } var m = function () { if (v.__mau && v.isConnected) { var x = v.play(); if (x && x.catch) x.catch(function () { }); } }; if (v.src) return m(); if (v.__muat) return; v.__muat = 1; Media.muat(v.__ref).then(function (u) { if (!selesaiSesi && v.isConnected) { v.src = u; m(); } }).catch(function () { v.__muat = 0; }); }); }
    /* Satu elemen = satu penggerak: posisi > gulir > masuk > berulang > gambar */
    function hiasan(h, tajam) {
      var a = el('div', 'hs'), g = el('div', 'hs-g'), m = el('div', 'hs-m'), u = el('div', 'hs-u'); a.dataset.h = h.id; gayaHiasan(a, h);
      var q = /^orn:([a-z-]{2,30})$/.exec(h.aset || '');
      if (h.aset === 'teks') { var tx = el('div', 'hs-t', TB(h.tk)); u.appendChild(tx); a.__tx = tx; isiTeks(a, h); }
      else if (Bentuk.nama(h.aset)) { a.__b = el('div', 'hs-b'); u.appendChild(a.__b); a.__taj = tajam || 1; a.hidden = gambarBentuk(a, h); }
      else if (q) u.innerHTML = Ornamen.svg(q[1], h.warna); else if (Media.urai(h.aset)) {
        if (Media.urai(h.aset).f === 'json') { var k = el('div', 'lot'); u.appendChild(k); Promise.all([muatSkrip('vendor/lottie.min.js'), Media.muat(h.aset).then(function (x) { return fetch(x); }).then(function (r) { return r.json(); })]).then(function (r) { if (selesaiSesi || !k.isConnected) return; k.__a = lottie.loadAnimation({ container: k, renderer: 'svg', loop: true, autoplay: !tenang, animationData: r[1] }); rasioHias(a,h); }).catch(function () { }); }
        else { var i = el('img'); i.alt = ''; i.draggable = false;
          if (h.rasioAset && h.rasioAset.ref === h.aset) i.style.aspectRatio = 'auto ' + angka(h.rasioAset.r,.001,2000,1);
          Media.gambar(i, h.aset, Media.lebar(480 * (tajam || 1) * angka(h.lebar, 3, 200, 30) / 100), true); u.appendChild(i); }
      }
      var ul = h.ulang || {}; if (/^(ayun|melayang|putar|denyut)$/.test(ul.p || '')) { u.classList.add('u-' + ul.p); u.style.setProperty('--ud', angka(ul.d, 1, 60, 6) + 's'); gayaPoros(u, ul); } a.__u = u; rasioHias(a,h);
      if (h.peran && h.peran.p) a.dataset.pr = h.peran.p; m.appendChild(u); g.appendChild(m); a.appendChild(g); a.__m = m; a.__g = g; a.__h = h; return a;
    }
    function rgba(h, o) { var c = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); return 'rgba(' + c.join(',') + ',' + o + ')'; }
    var BAYANG = { halus: '0 1px 6px rgba(0,0,0,.35)', kuat: '0 2px 3px rgba(0,0,0,.55),0 4px 18px rgba(0,0,0,.45)', cahaya: '0 0 8px rgba(255,255,255,.95),0 0 20px rgba(255,255,255,.7)', neon: '0 0 .05em #fff,0 0 .16em currentColor,0 0 .4em currentColor,0 0 .85em currentColor', gema: '.05em .05em 0 color-mix(in srgb,currentColor 45%,transparent),.1em .1em 0 color-mix(in srgb,currentColor 22%,transparent)', timbul: '0 1px 0 rgba(255,255,255,.8),0 -1px 1px rgba(0,0,0,.32)' };
    /* latar di belakang tulisan: warna, kejelasan, sudut, dan jarak tepi */
    function gayaLatarTeks(e, c) { var s = e.style, l = warna(c.lt); s.background = l ? rgba(l, angka(c.lo, 5, 100, 85) / 100) : ''; s.padding = l ? angka(c.pad, 0, 60, 12) * .6 + 'px ' + angka(c.pad, 0, 60, 12) + 'px' : ''; s.borderRadius = l ? angka(c.sudut, 0, 60, 10) + 'px' : ''; s.textShadow = BAYANG[c.byg] || ''; if (c.byg === 'rongga') { s.webkitTextStroke = 'max(1px,.022em) currentColor'; s.webkitTextFillColor = 'transparent'; } else if (s.webkitTextFillColor) { s.webkitTextFillColor = ''; if (!c.gw) s.webkitTextStroke = ''; } return !!l; }
    /* tulisan melengkung: tiap huruf diletakkan di busur lingkaran, ukurannya em agar ikut besar layar */
    var UKUR = null;
    function lengkung(e, bt, lk) { var Q = e.__g, gb = [];
      var g = getComputedStyle(e), px = parseFloat(g.fontSize) || 16, js = (parseFloat(g.letterSpacing) || 0) / px; UKUR = UKUR || document.createElement('canvas').getContext('2d'); UKUR.font = g.fontStyle + ' ' + g.fontWeight + ' 100px ' + g.fontFamily; var t = bt.replace(/\s+/g, ' ').trim(), aw = 0; if (Q) { var cu = [], sp = true; Q.forEach(function (r) { Array.from({ length: r.t.length }, function (_, i) { var c = r.t[i], s = /\s/.test(c); if (!(s && sp)) cu.push(r.g); sp = s; }); }); gb = cu; } var H = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(t), function (x) { return x.segment; }) : Array.from(t), P = [0], q = ''; var dasar = UKUR.font, jml = 0, iw = 0; H.forEach(function (h) { q += h; if (!Q) return P.push(UKUR.measureText(q).width / 100 + P.length * js); var r = gb[iw] || {}; iw += h.length; UKUR.font = r.f || r.b !== undefined || r.i !== undefined ? ((r.i !== undefined ? r.i : g.fontStyle === 'italic') ? 'italic ' : 'normal ') + (r.b !== undefined ? (r.b ? 700 : 400) : g.fontWeight) + ' 100px ' + (r.f ? Font.css(r.f) : g.fontFamily) : dasar; jml += UKUR.measureText(h).width / 100 + js; P.push(jml); });
      var L = Math.max(.2, P[H.length]), th = Math.abs(lk) / 100 * 6.1, R = L / th, sg = R * (1 - Math.cos(Math.min(Math.PI, th / 2))), lb = (th > Math.PI ? 2 * R : 2 * R * Math.sin(th / 2)) + 1, w = document.createElement('span'); w.className = 'lkw'; w.style.width = lb.toFixed(3) + 'em'; w.style.height = (sg + 1.3).toFixed(3) + 'em'; if (!e.style.background) w.style.marginLeft = 'calc(50% - ' + (lb / 2).toFixed(3) + 'em)';
      H.forEach(function (h, i) { var a = ((P[i] + P[i + 1]) / 2 - L / 2) / R, c = document.createElement('span'), y = R * (1 - Math.cos(a)); c.textContent = h; if (gb[aw]) { gayaRuas(c, gb[aw]); c.style.fontSize = ''; } aw += h.length; c.style.left = (lb / 2 + R * Math.sin(a)).toFixed(3) + 'em'; c.style.top = (lk > 0 ? y : sg - y).toFixed(3) + 'em'; c.style.transform = 'translateX(-50%) rotate(' + (lk > 0 ? a : -a).toFixed(4) + 'rad)'; w.appendChild(c); }); e.textContent = ''; e.appendChild(w); delete e.__s;
    }
    function isiTeks(a, h) {
      var e = a.__tx, c = h.ts || {}, bt, R; if (e.__sn) return gayaTeks(e, c); R = Templat.ruas(h.tk, h.tr); R = R.some(function (r) { return r.g; }) ? R.map(function (r) { return { t: TB(r.t), g: r.g }; }) : null; e.__g = R; bt = TB(h.tk); var sig = R ? JSON.stringify(R) : '', lk = angka(c.lk, -100, 100, 0); if (Math.abs(lk) < 4 || !bt.trim() || /[\u0590-\u08FF]/.test(bt)) lk = 0; gayaTeks(e, c);
      if (!lk) { if (e.__lk || e.textContent !== bt || (e.__rs || '') !== sig) { e.textContent = R ? '' : bt; if (R) R.forEach(function (r) { e.appendChild(r.g ? gayaRuas(el('span', 'rs', r.t), r.g) : document.createTextNode(r.t)); }); delete e.__s; } e.__rs = sig; e.__lk = 0; return; } e.__rs = ''; e.__lk = lk; var j = function () { if (e.isConnected && e.__lk && !e.__sn) lengkung(e, TB(h.tk), e.__lk); }; if (e.isConnected) j(); else { e.textContent = bt; requestAnimationFrame(j); }
    }
    function ulangLengkung() { root.querySelectorAll('.hs').forEach(function (a) { if (a.__tx && a.__tx.__lk && !a.__tx.__sn) lengkung(a.__tx, TB(a.__h.tk), a.__tx.__lk); }); }
    function gayaTeks(e, c) {
      var s = e.style, f = c.f, r = /^(left|right|center)$/.test(c.rata || '') ? c.rata : 'center'; s.fontFamily = f ? Font.css(f) : 'var(--fj)'; if (f) Font.pakai([f]); s.fontSize = 'calc(var(--w)*' + angka(c.uk, 1.5, 60, 7) / 100 + ')'; s.color = warna(c.w, 'var(--utama)'); s.textAlign = r; s.fontWeight = c.tebal ? 700 : 400; s.fontStyle = c.miring ? 'italic' : 'normal'; s.letterSpacing = angka(c.jarak, -.1, .8, 0) + 'em'; s.lineHeight = angka(c.baris, .8, 3, 1.25);
      var g = warna(c.gw); s.webkitTextStroke = g && c.gt ? angka(c.gt, 0, 6, 1) + 'px ' + g : ''; s.paintOrder = g ? 'stroke fill' : ''; var l = gayaLatarTeks(e, c); s.width = l && !c.penuh ? 'fit-content' : ''; s.marginInline = r === 'center' ? 'auto' : r === 'left' ? '0 auto' : 'auto 0';
    }
    function fotoBentuk(a, h) { return function (ref, z) { var r = foto(ref); if (!r) return null; var i = el('img'); i.alt = ''; i.draggable = false; if (/^contoh:/.test(r)) i.src = Templat.ilustrasi(r.slice(7), S.d.tema.warna); else Media.gambar(i, r, Media.lebar(480 * (a.__taj || 1) * z * angka(h.lebar, 3, 200, 30) / 100), true); return i; }; }
    /* bingkai berperan (v2.19): diisi foto pelanggan. Tanpa foto, contohnya hanya tampil di editor dan pratinjau template. */
    function gambarBentuk(a, h) {
      var q = Templat.isiPeran(h, S.d), sm = !!h.sembunyi; Bentuk.gaya(a.__b, q || h, fotoBentuk(a, h)); if (!h.fp) { if (a.__b.dataset.fp) delete a.__b.dataset.fp; return sm; }
      if (edit && !o.mini) a.__b.dataset.fp = (!q && o.pelanggan ? 'Contoh · ' : '') + Templat.namaPeran(h.fp, o.jenis); return sm || !q && !edit && !o.contoh && !o.contohFoto;
    }
    /* poros goyang/putar: titik di gambar (0–100%) yang diam saat gambar bergerak */
    function gayaPoros(u, ul) { var s = u.style, x = ul.px, y = ul.py; s.transformOrigin = x === undefined && y === undefined ? '' : angka(x, 0, 100, 50) + '% ' + angka(y, 0, 100, 50) + '%'; if (ul.k !== undefined && ul.k !== '') { var k = angka(ul.k, .1, 10, 1); s.setProperty('--ua', 2.2 * k + 'deg'); s.setProperty('--uk', k); } else { s.removeProperty('--ua'); s.removeProperty('--uk'); } }
    S.gayaPoros = function (a) { if (a && a.__u) gayaPoros(a.__u, (a.__h || {}).ulang || {}); };
    // Tinggi relatif terhadap lebar. Tanpa nilai eksplisit, pertahankan geometri aset lama.
    function rasioHias(a,h) {
      var u = a.__u;
      if (!u || a.__b || a.__tx) return;
      var t = angka(h.rentang,2,2000,0);
      if (!t && !u.classList.contains('rentang')) return;
      u.classList.toggle('rentang', !!t);
      u.style.aspectRatio = t ? '100 / ' + t : '';
      var svg = u.querySelector('svg');
      if (svg) svg.setAttribute('preserveAspectRatio',t ? 'none' : 'xMidYMid meet');
    }
    function gayaHiasan(a, h) { rasioHias(a,h); if (a.__tx) isiTeks(a, h); var fl = Bentuk.saring(h.flt); if (fl) a.style.setProperty('--flt', fl); else a.style.removeProperty('--flt'); var smb = a.__b && Bentuk.nama(h.aset) ? gambarBentuk(a, h) : !!h.sembunyi, s = a.style; s.left = angka(h.x, -900, 900, 0) + '%'; s.width = angka(h.lebar, 1, 200, 30) + '%'; var y = 'calc(var(--w) * ' + angka(h.y, -100, 900, 0) / 100 + ')'; s.top = h.dasar ? 'auto' : y; s.bottom = h.dasar ? 'calc(var(--w) * ' + (angka(h.y, -100, 900, 0) / 100 - .5) + ')' : 'auto'; s.opacity = angka(h.op, 0, 100, 100) / 100; s.transform = 'rotate(' + angka(h.rot, -360, 360, 0) + 'deg)' + (h.balik ? ' scaleX(-1)' : ''); a.hidden = smb; }

    function bagian(b, i) {
      clearInterval(S.tmr[b.id]); clearInterval(S.tmr['l' + b.id]);
      if (b.sembunyi && !edit) return null;
      b.isi = b.isi || {}; b.hiasan = b.hiasan || []; var isi = B[b.tipe] ? B[b.tipe](b) : null; if (!isi) return null;
      var V = (Templat.DEF[b.tipe].varian.map(function (x) { return x[0]; }).indexOf(b.varian) > -1 ? b.varian : Templat.DEF[b.tipe].varian[0][0]), s = el(b.tipe === 'sampul' ? 'div' : 'section', 'bag b-' + b.tipe + ' v-' + V + (b.sembunyi ? ' tersembunyi' : '')), l = latar(b), g = b.gaya || {}, st = s.style, foto1 = l.__foto; s.dataset.id = b.id;
      if (foto1) { s.classList.add('atas-foto'); st.setProperty('--utama', '#FFFFFF'); st.setProperty('--teks', '#F4F1EA'); }
      if (warna(g.judul)) st.setProperty('--utama', g.judul); if (warna(g.teks)) st.setProperty('--teks', g.teks);
      if (warna(g.aksen)) { st.setProperty('--aksen', g.aksen); st.setProperty('--tb', g.aksen); st.setProperty('--tbt', terang(g.aksen) > 150 ? '#1E1E1E' : '#FFFFFF'); }
      if (g.fontJudul) { st.setProperty('--fj', Font.css(g.fontJudul)); } if (g.fontIsi) { st.setProperty('--fi', Font.css(g.fontIsi)); Font.pakai([g.fontJudul, g.fontIsi]); } else if (g.fontJudul) Font.pakai([g.fontJudul]);
      if (g.skala) st.setProperty('--sk', angka(g.skala, .6, 1.8, 1)); if (g.skalaIsi) st.setProperty('--si', angka(g.skalaIsi, .85, 1.6, 1)); if (g.jarak) st.setProperty('--js', angka(g.jarak, -.05, .4, 0) + 'em'); if (/^(left|right|center)$/.test(g.rata || '')) st.setProperty('--rt', g.rata); if (g.padat) st.setProperty('--pd', angka(g.padat, .3, 2.5, 1));
      s.appendChild(l); var J3 = jalur3(b), tj = !kam3(b) ? 1 : J3 ? Math.max(1.4, Math.min(J3.some(function (p) { return p.m; }) ? 6 : 3, Math.max.apply(0, J3.map(function (p) { return 1000 / (1000 - p.D + p.L) * Math.exp(p.m); })) * 1.15)) : 1.4, hb = el('div', 'hz'), hd = el('div', 'hz dpn'); (b.hiasan || []).forEach(function (h) { (h.depan ? hd : hb).appendChild(hiasan(h, tj)); }); s.appendChild(hb); s.appendChild(el('div', 'isi', isi)); s.appendChild(hd); s.__b = b; tandaiBlok(s, b); lapisan(s, b); var ck = cssKom(b); if (ck) s.appendChild(el('style', '', ck)); if (kam3(b)) { s.classList.add('tiga-d'); susun3(s); if (J3) { s.classList.add('jalur3'); if (!edit && bisa3) { var w0 = {}; w0[J3[0].id] = 1; s.querySelectorAll('.hs').forEach(function (x) { lihat3(x, tampil3(x.__h.di, w0)); }); if (akhir3(b)) lihat3(s.querySelector(':scope > .isi, :scope > .papan-hp > .isi'), 0); else if (b.tipe !== 'sampul') lihat3(s.querySelector(':scope > .isi, :scope > .papan-hp > .isi'), tampil3(b.kam.di, w0)); } } } return s;
    }
    S.gayaHiasan = gayaHiasan;
    /* b.lap = urutan bebas belakang → depan (gambar, teks, isi bawaan). Yang di bawah isi bawaan pertama diberi angka negatif agar tetap di belakang kartunya. */
    function lapisan(s, b) {
      if (!Array.isArray(b.lap) || kam3(b)) return; var L = b.lap.map(String), f = L.findIndex(function (k) { return k.slice(0, 2) === 'k:'; }), H = b.hiasan; if (f < 0) return; s.classList.add('berlapis');
      s.querySelectorAll('.hs').forEach(function (e) { var i = L.indexOf('h:' + e.__h.id), n = H.indexOf(e.__h); e.style.zIndex = e.__lz = i < 0 ? (e.__h.depan ? 600 + n : -600 + n) : i < f ? i - f : i - f + 1; }); s.querySelectorAll('[data-k]').forEach(function (e) { var i = L.indexOf('k:' + e.dataset.k); e.style.zIndex = e.__lz = i < 0 ? 1 : i - f + 1; });
    }
    /* ---------- gaya tombol, kartu, kotak, dan tulisan kecil per bagian → lembar gaya milik bagian itu saja */
    var BYG_K = { halus: '0 5px 16px rgba(0,0,0,.14)', kuat: '0 12px 32px rgba(0,0,0,.3)', cahaya: '0 0 26px color-mix(in srgb,var(--aksen) 65%,transparent)' };
    function cssKom(b) {
      var o = b.kom && typeof b.kom === 'object' ? b.kom : {}, q = '.und .bag.bag.bag[data-id="' + String(b.id).replace(/[^\w-]/g, '') + '"] ', fn = [];
      var css = (Templat.KOM[b.tipe] || []).map(function (x) {
        var c = o[x[0]], j = x[2], d = [], w, t, g, gw, ada = function (v) { return v !== undefined && v !== null && v !== '' && isFinite(Number(v)); }; if (!c || typeof c !== 'object') return ''; w = warna(c.w); t = warna(c.wt); gw = warna(c.gw); var sel = x[3].split(',').map(function (y) { return q + y; }).join(',');
        /* kotak tanpa latar harus benar-benar hilang: buram dan bayangannya ikut dimatikan */
        var hilang = j === 'kartu' && (c.kosong || (ada(c.op) && Number(c.op) === 0));
        /* kartu ATM bertulisan putih: tanpa latar, tulisannya kembali memakai warna bagian supaya tetap terbaca */
        if (hilang && b.varian === 'atm') { d.push('--atm:0', '--atmt:var(--teks)'); t = t || 'inherit'; }
        if (j !== 'teks' && j !== 'foto') {
          if (c.kosong) d.push('background:none'); else if (w) d.push('background:' + (ada(c.op) ? rgba(w, angka(c.op, 0, 100, 100) / 100) : w)); else if (ada(c.op) && angka(c.op, 0, 100, 100) < 100) d.push('background:color-mix(in srgb,var(' + (j === 'tombol' ? '--tb' : '--lk,var(--kartu)') + ') ' + angka(c.op, 0, 100, 100) + '%,transparent)');
          if (!t && j === 'tombol') t = c.kosong || (ada(c.op) && c.op < 45) ? w || 'var(--utama)' : w ? (terang(w) > 150 ? '#1E1E1E' : '#FFFFFF') : ''; if (j === 'tombol' && w && !gw && !ada(c.gt)) d.push('border-color:' + w);
          if (!t && j === 'kartu' && w && !c.kosong && !(ada(c.op) && c.op < 45) && Math.abs(terang(w) - terang(warna((b.gaya || {}).teks) || W().teks)) < 95) t = terang(w) > 140 ? '#2B2B2B' : '#FFFFFF';
          if (ada(c.pad)) d.push('padding:' + (j === 'tombol' ? angka(c.pad, 0, 60, 24) * .46 + 'px ' : '') + angka(c.pad, 0, 60, 24) + 'px' + (x[0] === 'kotak' ? ' ' + angka(c.pad, 0, 6, 2) + 'px' : ''));
        }
        if (t) d.push('color:' + t + '!important', '--utama:' + t, '--teks:' + t); if (ada(c.gt)) { g = angka(c.gt, 0, 16, 0); d.push(g ? 'border:' + g + 'px solid ' + (gw || (j === 'tombol' ? w || 'var(--tb)' : 'var(--aksen)')) : 'border-color:transparent'); if (j === 'foto' || (j === 'kartu' && !g)) d.push('outline:none'); } else if (gw) d.push('border-color:' + gw);
        if (ada(c.r)) { g = angka(c.r, 0, 50, 0); d.push('border-radius:' + (j === 'foto' ? g + '%' : g >= 50 ? '999px' : g + 'px'), 'clip-path:none', '-webkit-mask:none', 'mask:none'); }
        if (c.byg === 'timbul') d.push('box-shadow:4px 4px 0 ' + (gw || 'var(--aksen)')); else if (c.byg === '-') d.push('box-shadow:none'); else if (BYG_K[c.byg]) d.push('box-shadow:' + BYG_K[c.byg]); else if (hilang) d.push('box-shadow:none');
        if (c.kaca) d.push('-webkit-backdrop-filter:blur(8px)', 'backdrop-filter:blur(8px)'); else if (hilang) d.push('-webkit-backdrop-filter:none', 'backdrop-filter:none');
        if (ada(c.uk) && j !== 'kartu' && j !== 'foto') d.push('zoom:' + angka(c.uk, 50, 220, 100) / 100); if (ada(c.lb) && j !== 'teks') d.push('width:' + angka(c.lb, 20, 100, 100) + '%', 'max-width:none', 'margin-inline:auto', 'justify-self:center');
        if (c.f) { d.push('font-family:' + Font.css(c.f)); fn.push(c.f); } if (ada(c.tebal)) d.push('font-weight:' + (c.tebal ? 700 : 400) + '!important'); if (ada(c.miring)) d.push('font-style:' + (c.miring ? 'italic' : 'normal')); if (ada(c.jarak)) d.push('letter-spacing:' + angka(c.jarak, -.1, .6, 0) + 'em'); if (c.besar) d.push('text-transform:uppercase');
        if (/^(left|center|right)$/.test(c.rata || '')) d.push('text-align:' + c.rata, 'justify-items:' + { left: 'start', center: 'center', right: 'end' }[c.rata]);
        if (c.mati && !x[5]) d.push(edit ? 'opacity:.25' : 'display:none!important');
        return d.length ? sel + '{' + d.join(';') + '}' : '';
      }).join(''); if (fn.length) Font.pakai(fn); return css;
    }
    S.gayaKom = function (id) { var s = root.querySelector('.bag[data-id="' + id + '"]'); if (!s) return; var e = s.querySelector(':scope>style'), c = cssKom(s.__b); if (!e) { if (!c) return; e = el('style'); s.appendChild(e); } e.textContent = c; };
    /* satu bagian dengan model lain, untuk gambar kecil di pemilih model */
    S.contohModel = function (b, v) { var x = Templat.salin(b), t = S.elTamu, ada = S.sampul; x.id = 'm' + Templat.id(); x.varian = v; x.sembunyi = 0; x.hiasan = []; x.blok = {}; var e = bagian(x, 0); clearInterval(S.tmr[x.id]); delete S.tmr[x.id]; clearInterval(S.tmr['l' + x.id]); S.elTamu = t; S.sampul = ada; return e; };

    /* ---------- tulisan & isi bawaan yang bisa dipindah bebas. b.blok[kunci] = geseran dari tempat asalnya.
       Tempat asalnya di tata letak tidak berubah, jadi bagian lain tidak ikut bergeser. */
    var WADAH = /^(hr|sa|sb|ktp|krs|pnt|daftar-org|org)$/;
    function tandaiBlok(s, b) {
      var isi = s.querySelector('.isi'), n = {}; if (!isi) return; var tk = b.blok && typeof b.blok === 'object' ? b.blok : {};
      (function telusur(w, awal) { Array.from(w.children).forEach(function (c) { var k = (c.className && typeof c.className === 'string' ? c.className : c.tagName.toLowerCase()).split(/\s+/), g = k[0], nm = awal + k.filter(function (x) { return x && x !== 'nunggu' && x !== 'kosong'; }).join('').replace(/[^A-Za-z0-9]/g, '').slice(0, 16); n[nm] = (n[nm] || 0) + 1; nm += n[nm] - 1; if (WADAH.test(g)) return telusur(c, g === 'org' ? nm + '_' : ''); c.dataset.k = nm; c.__h = tk[nm] && typeof tk[nm] === 'object' ? tk[nm] : {}; if (tk[nm]) gayaBlok(c, c.__h); }); })(isi, '');
    }
    function gayaBlok(e, c) {
      var isi = function (v) { return v !== undefined && v !== null && v !== ''; }, s = e.style, p = function (k, v) { if (v) s.setProperty(k, v); else s.removeProperty(k); }, w = warna(c.w), ada = !!(angka(c.x, -400, 400, 0) || angka(c.y, -900, 900, 0));
      s.translate = ada ? 'calc(var(--w)*' + angka(c.x, -400, 400, 0) / 100 + ') calc(var(--w)*' + angka(c.y, -900, 900, 0) / 100 + ')' : ''; s.scale = angka(c.s, .2, 5, 1) === 1 ? '' : angka(c.s, .2, 5, 1); s.rotate = angka(c.r, -360, 360, 0) ? angka(c.r, -360, 360, 0) + 'deg' : ''; s.filter = ''; s.visibility = c.sembunyi && !edit ? 'hidden' : ''; e.classList.toggle('blok-mati', !!c.sembunyi);
      var op = isi(c.op) ? angka(c.op,0,100,100) / 100 : 1;
      p('--op-blok',op < 1 ? String(op) : '');
      e.classList.toggle('op-blok',op < 1);
      if (!edit && op === 0) e.inert = true;
      p('--utama', w); p('--teks', w); p('--flt', Bentuk.saring(c.flt)); s.color = w || ''; if (c.f) { p('--fj', Font.css(c.f)); p('--fi', Font.css(c.f)); s.fontFamily = Font.css(c.f); Font.pakai([c.f]); } else { p('--fj'); p('--fi'); s.fontFamily = ''; } s.textAlign = /^(left|right|center)$/.test(c.rata || '') ? c.rata : ''; s.letterSpacing = isi(c.jarak) ? angka(c.jarak, -.1, .8, 0) + 'em' : ''; s.lineHeight = isi(c.baris) ? angka(c.baris, .8, 3, 1.25) : ''; s.fontWeight = isi(c.tebal) ? (c.tebal ? 700 : 400) : ''; s.fontStyle = isi(c.miring) ? (c.miring ? 'italic' : 'normal') : ''; var l = gayaLatarTeks(e, c), lb = angka(c.lb, 20, 100, 100); s.width = l && lb === 100 ? 'fit-content' : lb < 100 ? lb + '%' : ''; s.marginInline = l || lb < 100 ? 'auto' : ''; e.classList.toggle('blok-dpn', !!c.depan); s.zIndex = e.__lz !== undefined ? e.__lz : c.depan ? 5 : '';
    }
    S.gayaBlok = gayaBlok; S.elBlok = function (id, k) { return Array.from(root.querySelectorAll('.bag[data-id="' + id + '"] [data-k]')).filter(function (e) { return e.dataset.k === k; })[0] || null; };

    /* ---------- 3D berlapis & kamera. Hanya bekerja di bagian yang mengaktifkannya (b.kam.on).
       Bidang tulisan (kedalaman 0) selalu diam agar mudah dibaca; lapisan dekat & jauh bergerak di sekitarnya.
       Memakai properti CSS translate/scale milik .hs sendiri, jadi tidak pernah bertabrakan dengan animasi masuk, berulang, atau gulir. */
    var bisa3 = !!(window.CSS && CSS.supports && CSS.supports('translate', '1px 1px') && window.requestAnimationFrame), adegan = [], raf3 = 0, miring = { x: 0, y: 0, tx: 0, ty: 0, b0: null, g0: null, on: false };
    function kam3(b) { return !!(b.kam && b.kam.on); }
    function dalam(h) { return angka(h.z === '' || h.z === null ? undefined : h.z, -100, 100, h.depan ? 40 : -40); }
    function ukur3(a) {
      var bidang = a.sec.__papan || a.sec; a.w = bidang.clientWidth; a.h = bidang.clientHeight; a.kam = kam3(a.b) && !a.hanya && !(ringan && !a.jl && !a.uji);
      a.l = Array.from(a.sec.querySelectorAll('.hs')).filter(function (e) { return !e.hidden && (a.kam || Gerak.ada(e.__h)) && lolos(e, a.hanya); }).map(function (e) { return { e: e, c: e.__h, hs: true, x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2 }; }).concat(blokGerak(a.sec).filter(function (e) { return lolos(e, a.hanya); }).map(function (e) { return { e: e, c: e.__h, hs: false, x: 0, y: 0 }; })); a.ukur = 0; a.th = null; a.dr3 = null; a.l.forEach(function (o) { if (o.hs && o.c.dr) { a.dr3 = a.dr3 || {}; a.dr3[o.c.dr] = 1; } }); a.dalam3 = !!a.jl && a.jl.P.some(function (p) { return p.L > 0; });
    }
    function blokGerak(sec) { return Array.from(sec.querySelectorAll('[data-k]')).filter(function (e) { return Gerak.ada(e.__h) || (e.__h.ulang && e.__h.ulang.p) || ada3(e.__h) && jalur3(sec.__b); }); }
    function ada3(h) { return !!(h && (h.m3 && h.m3.p || h.k3 && h.k3.p || h.g3 && h.g3.p)); }
    /* isi bawaan memakai jadwal adegan tempat tulisan bawaan itu muncul */
    function isiDi3(b) { var k = b.kam || {}, P = Array.isArray(k.pos) ? k.pos.filter(Boolean) : []; return k.akhir && P.length > 1 ? [P[P.length - 1].id] : Array.isArray(k.di) ? k.di : []; }
    function acuan3(a, o) { return o.hs || !ada3(o.c) ? o.c : Object.assign({}, o.c, { di: isiDi3(a.b) }, /^(tb|frm|lbr)/.test(String(o.e.dataset.k).split('_').pop()) ? { k3: null } : null); }      // tombol dan formulir tidak pernah boleh menghilang
    /* editor: hanya unsur pilihan yang diputar (kunci 'h:id' atau 'k:nama') */
    var saring = null, mundur = 0; function lolos(e, L) { if (!L) return true; var h = e.closest('.hs'), k = h ? null : e.closest('[data-k]'); return !!(h ? L.indexOf('h:' + h.__h.id) > -1 : k && L.indexOf('k:' + k.dataset.k) > -1); }
    function adaGerak(sec) { return Array.from(sec.querySelectorAll('.hs')).some(function (e) { return Gerak.ada(e.__h); }) || blokGerak(sec).length > 0; }
    /* menaruh satu elemen pada keadaan tertentu: kamera (px) + keyframe + jalur + keluar */
    function taruh(o, w, kx, ky, ks, g) {
      var c = o.c, s = o.e.style, x = kx + g.x * w / 100, y = ky + g.y * w / 100, sk = ks * g.s, r = g.r; if (!o.hs) { x += angka(c.x, -400, 400, 0) * w / 100; y += angka(c.y, -900, 900, 0) * w / 100; sk *= angka(c.s, .2, 5, 1); r += angka(c.r, -360, 360, 0); }
      s.translate = x.toFixed(2) + 'px ' + y.toFixed(2) + 'px'; s.scale = sk.toFixed(4); if (g.pakai) { s.rotate = r.toFixed(2) + 'deg'; if (o.hs) { s.opacity = (angka(c.op, 0, 100, 100) / 100 * g.o).toFixed(3); s.filter = g.b ? 'blur(' + g.b.toFixed(1) + 'px)' : ''; } else {
        var op = c.op == null || c.op === '' ? 1 : angka(c.op,0,100,100)/100;
        s.filter = g.o < 1 || g.b ? 'opacity(' + (op * g.o).toFixed(3) + ')' + (g.b ? ' blur(' + g.b.toFixed(1) + 'px)' : '') : '';
      } }
    }
    function hitungGerak(c, hs, dt, q, luar, uji, maju) {
      var g = { x: 0, y: 0, s: 1, r: 0, o: 1, b: 0, pakai: false }, t = function (v) { g.x += v.x || 0; g.y += v.y || 0; g.s *= v.s === undefined ? 1 : v.s; g.r += v.r || 0; g.o *= v.o === undefined ? 1 : v.o; g.b += v.b || 0; g.pakai = true; };
      var mg = c.masuk; if (mg && mg.w === 'gulir' && mg.p) t(Gerak.masukGulir(mg, uji ? Math.min(1, dt / 2) : maju));
      if (Gerak.titik(c.kf).length > 1) t(Gerak.nilaiKf(c.kf, Gerak.fase(uji && c.kf.l === 'gulir' ? { d: c.kf.d, l: 'bolak' } : c.kf, dt, q)));
      if (Gerak.tabel(c.jl)) t(Gerak.nilaiJalur(c.jl, Gerak.laju(c.jl.e || 'rata', Gerak.fase(uji && c.jl.l === 'gulir' ? { d: c.jl.d, l: 'bolak' } : c.jl, dt, q) / Gerak.angka(c.jl.d, .2, 60, 4))));
      if (!hs && c.ulang && c.ulang.p) t(Gerak.ulang(c.ulang, dt)); var k = c.keluar; if (k && k.p) { var m = c.masuk || {}; t(Gerak.keluar(k.p, k.w === 'waktu' || uji ? (dt - (k.w === 'waktu' ? angka(k.t, 0, 120, 6) : uji && uji.akhir !== undefined ? uji.akhir : angka(m.j, 0, 60, 0) + angka(m.d, .2, 6, 1) + 1)) / angka(k.d, .2, 6, 1) : luar, k.k)); } return g;
    }
    /* ---------- perjalanan kamera (Studio 3D): kamera singgah dari posisi ke posisi menembus tumpukan gambar.
       Posisi = {id, x, y (% lebar layar), s (zoom di bidang tulisan), d (lama perjalanan ke sini), t (lama berhenti)}.
       Jarak kamera ke bidang tulisan 1000; gambar dengan kedalaman z berada 4z lebih dekat, dikali jarak antar tumpukan.
       L (v2.8.0) = kedalaman ruang, pada adegan dan gambar. Di ruangnya sendiri gambar tampil seperti di halaman biasa, jadi kamera
       bisa menembus sebanyak apa pun lapis tanpa memperkecil ukuran gambar. Desain lama tidak punya L = semuanya di ruang 0. */
    function ruang3(h) { return angka(h.L, 0, 60000, 0); }
    /* urutan depan-belakang: ruang yang lebih dalam selalu di belakang ruang sebelumnya */
    function susun3(sec) {
      var b = sec.__b, k = b.kam, P = Array.isArray(k.pos) ? k.pos : [], ada = {}, L; (b.hiasan || []).concat(P.filter(Boolean)).forEach(function (o) { ada[ruang3(o)] = 1; }); L = Object.keys(ada).map(Number).sort(function (x, y) { return y - x; });
      var z = function (v) { return 200 + Math.max(0, L.indexOf(v)) * 210; }; sec.querySelectorAll('.hs').forEach(function (x) { x.style.zIndex = x.__h.lekat ? 200 + L.length * 210 + dalam(x.__h) : z(ruang3(x.__h)) + dalam(x.__h); });
      var i = sec.querySelector(':scope > .isi, :scope > .papan-hp > .isi'); if (i) i.style.zIndex = L.length > 1 ? (isiDiam(b) && !k.akhir && !(Array.isArray(k.di) && k.di.length) ? 199 + L.length * 210 : z(ruangIsi3(b))) : '';
    }
    /* isi bawaan tinggal di ruang adegan tempatnya muncul */
    function ruangIsi3(b) { var k = b.kam, P = Array.isArray(k.pos) ? k.pos.filter(Boolean) : [], q; if (k.akhir) q = P[P.length - 1]; else if (Array.isArray(k.di) && k.di.length) q = P.filter(function (p) { return k.di.indexOf(p.id) > -1; })[0]; return q ? ruang3(q) : 0; }
    function jalur3(b) { var k = b && b.kam; if (!k || !k.on || !Array.isArray(k.pos)) return null; var P = k.pos.filter(function (p) { return p && typeof p === 'object'; }).slice(0, 20).map(titik3); return P.length ? P : null; }
    function titik3(p) { return { id: String(p.id || ''), g: p.g === 'kiri' || p.g === 'kanan', x: angka(p.x, -900, 900, 0), y: angka(p.y, -250, 250, 0), L: ruang3(p), D: ruang3(p) + 1000 * (1 - 1 / angka(p.s, .6, 4, 1)), f: angka(p.f, -100, 100, 0), d: angka(p.d, .3, 20, 3), t: angka(p.t, 0, 30, 1.5), s: angka(p.s, .6, 4, 1) * lensa3(p), m: Math.log(lensa3(p)), hl: p.hl === 0 ? 0 : 1, a: Array.isArray(p.a) && p.a.length === 3 ? [angka(p.a[0], -900, 900, 0), angka(p.a[1], -250, 250, 0), angka(p.a[2], .6, 48, 1)] : null }; }
    /* Zoom sampai 4x menggerakkan kamera maju menembus tumpukan. Selebihnya (p.o) memperbesar gambar seperti lensa, jadi tidak ada gambar yang terlewati */
    function lensa3(p) { return angka(p.o, 1, 12, 1); }
    /* k.akhir: tulisan bawaan & tombol buka baru muncul di adegan terakhir. Mengembalikan id adegan itu */
    function akhir3(b) { var P = b.kam && b.kam.akhir ? jalur3(b) : null; return P && P.length > 1 ? P[P.length - 1] : null; }
    function ulang3(b) { return b.kam.ul === 'ulang' && !b.kam.akhir; }
    /* h.tn: unsur menunggu sekian detik sejak kamera tiba di adegan pertamanya, supaya tulisan bisa muncul satu per satu */
    function tunggu3(J, h, dt) { var n = angka(h.tn, 0, 30, 0), i = 0; if (!n) return 1; if (Array.isArray(h.di) && h.di.length) { while (i < J.P.length && h.di.indexOf(J.P[i].id) < 0) i++; if (i === J.P.length) return 1; } var e = Math.max(0, Math.min(1, (dt - J.J[i].b - n) / .7)); return 1 - (1 - e) * (1 - e); }
    /* animasi per adegan (v2.8.0). m3 = masuk, g3 = bergerak setelah masuk, k3 = keluar. Waktunya dihitung dari saat kamera tiba di adegan
       pertama unsur itu sampai kamera meninggalkan adegan terakhirnya, jadi tidak bergantung pada lama adegan lain. */
    function babak3(J, h) {
      var a = 0, z = J.P.length - 1, d = Array.isArray(h.di) ? h.di : []; if (d.length) { var I = J.P.map(function (p, i) { return d.indexOf(p.id) > -1 ? i : -1; }).filter(function (i) { return i > -1; }); if (!I.length) return null; a = I[0]; z = I[I.length - 1]; }
      var m = h.m3 && h.m3.p ? h.m3 : null, k = h.k3 && h.k3.p ? h.k3 : null, g = h.g3 && h.g3.p ? h.g3 : null, o = { m: m, k: k, g: g }; o.a = J.J[a].b + angka(h.tn, 0, 30, 0); o.b = o.a + (m ? angka(m.d, .2, 8, 1) : 0); o.gd = g ? angka(g.d, .3, 20, 2) : 0;
      if (k) { o.kd = angka(k.d, .2, 8, 1); o.c = angka(k.t, 0, 60, 0) ? o.a + angka(k.t, 0, 60, 0) : J.J[z].c - o.kd; o.c = Math.max(o.b, o.c); } return o;
    }
    var MASUK3 = { naik: 'turun', turun: 'naik', 'geser-kiri': 'kiri', 'geser-kanan': 'kanan', membesar: 'mengecil', mengecil: 'membesar', putar: 'putar', blur: 'blur', pudar: 'pudar' };
    function gerak3(J, h, dt, g, ringkas) {
      if (!ada3(h)) return false; var B = babak3(J, h); if (!B) return false; g.pakai = true; var lari = function (a, d) { return Math.max(0, Math.min(1, (dt - a) / d)); }, tambah = function (v) { g.x += v.x || 0; g.y += v.y || 0; g.s *= v.s === undefined ? 1 : v.s; g.r += v.r || 0; g.o *= v.o === undefined ? 1 : v.o; g.b += v.b || 0; }, e;
      if (B.m) {
        e = lari(B.a, B.b - B.a); var p = B.m.p, k = angka(B.m.k, .2, 2, 1); if (ringkas) g.o *= e; else if (p === 'pantul') { g.o *= Math.min(1, e * 4); g.s *= Math.max(.05, Gerak.laju('lenting', e)); } else if (p === 'sapu') { g.c3 = e; g.o *= e > 0 ? 1 : 0; } else if (p === 'kata' || p === 'huruf') g.h3 = [p, e];
        else { var u = 1 - Math.pow(1 - e, 2); tambah(Gerak.keluar(MASUK3[p] || 'pudar', 1 - u, k)); }
      } else if (h.tn) { e = lari(B.a, .7); g.o *= 1 - (1 - e) * (1 - e); }
      if (B.g && !ringkas) { e = lari(B.b, B.gd); e = e * e * (3 - 2 * e); var j = angka(B.g.k, 1, 150, 20) * e; if (B.g.p === 'kiri') g.x -= j; else if (B.g.p === 'kanan') g.x += j; else if (B.g.p === 'atas') g.y -= j; else if (B.g.p === 'bawah') g.y += j; else if (B.g.p === 'besar') g.s *= 1 + j / 50; else if (B.g.p === 'kecil') g.s *= 1 / (1 + j / 50); else if (B.g.p === 'putar') g.r += j * 3.6; }
      if (B.k) { e = lari(B.c, B.kd); if (ringkas) g.o *= 1 - e; else tambah(Gerak.keluar(B.k.p, e, angka(B.k.k, .2, 2, 1))); } return true;
    }
    /* bagian yang tidak bisa diatur lewat posisi: tulisan tersapu, per kata, dan per huruf */
    function rinci3(e, g) {
      var m = e.__m || e, t = e.__tx, c = g.c3; if (c !== undefined && c < 1) { m.style.clipPath = 'inset(-20% ' + ((1 - c) * 105 - 5).toFixed(1) + '% -20% -5%)'; e.__c3 = 1; } else if (e.__c3) { m.style.clipPath = ''; e.__c3 = 0; }
      var q = g.h3; if (!q && !e.__p3) return; if (!t || t.__lk) { if (q) g.o *= q[1]; return; }
      if (!q) { e.__p3.s.forEach(function (x) { x.style.opacity = x.style.translate = ''; }); e.__p3 = null; return; }
      if (!e.__p3 || e.__p3.c !== q[0] || !e.__p3.s[0] || !e.__p3.s[0].isConnected) { if (t.__s) delete t.__s; e.__p3 = { c: q[0], s: pecah(t, q[0]) }; } var S3 = e.__p3.s, n = S3.length, w = Math.min(4, n); S3.forEach(function (x, i) { var v = Math.max(0, Math.min(1, (q[1] * (n + w) - i) / w)); x.style.opacity = v < 1 ? v.toFixed(3) : ''; x.style.translate = v < 1 ? '0 ' + ((1 - v) * .35).toFixed(3) + 'em' : ''; });
    }
    function jadwal3(P) {
      var T = 0, J = P.map(function (p, i) { var g = { a: T, b: T + (i ? p.d : 0) }; T = g.b + p.t; g.c = T; return g; });
      /* singgah tanpa berhenti dilewati dengan mulus: kecepatan di titik itu dirata-rata, bukan nol */
      P.forEach(function (p, i) { p.v = { x: 0, y: 0, D: 0, m: 0 }; if (!i || i === P.length - 1 || p.t > .05) return; ['x', 'y', 'D', 'm'].forEach(function (n) { var m1 = (p[n] - P[i - 1][n]) / p.d, m2 = (P[i + 1][n] - p[n]) / P[i + 1].d; if (m1 * m2 > 0) p.v[n] = 2 * m1 * m2 / (m1 + m2); }); });
      return { P: P, J: J, T: T, ulang: T + P[0].d };
    }
    function kamDi(J, dt, ulang, cepat) {
      var P = J.P, n = P.length, w = {}, i, a, z, u; if (ulang && n > 1) dt %= J.ulang; if (n > 1 && dt > J.T && ulang) { a = P[n - 1]; z = P[0]; u = (dt - J.T) / P[0].d; i = 0; if (Math.abs(a.L - z.L) > 1) cepat = true; }
      else { i = n - 1; for (var q = 0; q < n; q++) if (dt < J.J[q].c) { i = q; break; } z = P[i]; a = P[i - 1]; u = i && dt < J.J[i].b ? (dt - J.J[i].a) / z.d : 1; }
      if (u >= 1 || !a) { w[z.id] = 1; return { x: z.x, y: z.y, D: z.D, m: z.m, L: z.L, F: z.f, w: w, i: i, u: 1, f: 1 }; }
      w[a.id] = Math.max(0, 1 - u / .4); w[z.id] = Math.max(w[z.id] || 0, (u - .6) / .4, 0); w['>'] = [a.id, z.id]; if ((z.g || a.sl) && i && !cepat) { w[a.id] = Math.max(0, Math.min(1, (.97 - u) / .22)); w[z.id] = Math.min(1, u / .15); }
      /* menembus ke ruang lain: gambar lama membesar melewati kamera, gambar baru sudah terlihat mendekat dari jauh */
      if (!cepat && z.L > a.L + 1) { w[a.id] = Math.max(0, Math.min(1, (.92 - u) / .37)); w[z.id] = Math.min(1, u / .35); } else if (!cepat && z.L < a.L - 1) { w[a.id] = Math.max(0, Math.min(1, (.62 - u) / .4)); w[z.id] = Math.max(0, Math.min(1, (u - .12) / .4)); }
      if (cepat) { var y = u < .5 ? a : z; w[a.id] = u < .5 ? 1 : 0; w[z.id] = u < .5 ? 0 : 1; return { x: y.x, y: y.y, D: y.D, m: y.m, L: y.L, F: y.f, w: w, i: i, u: u, f: Math.min(1, Math.abs(u - .5) / .3) }; }
      var h = function (k) { var u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * z.d * a.v[k] + (3 * u2 - 2 * u3) * z[k] + (u3 - u2) * z.d * z.v[k]; };
      /* mendekat dengan lensa: titik tujuan bergerak lurus ke tengah, tidak melayang keluar layar dulu */
      if (Math.abs(a.m - z.m) > .05 && Math.abs(a.L - z.L) < 1) { var Dk = h('D'), mk = Math.max(0, h('m')), S1 = function (D, m) { return Math.max(200, 1000 - D + a.L) / Math.exp(m); }, r0 = S1(a.D, a.m), r1 = S1(z.D, z.m), v = Math.abs(r0 - r1) < 1 ? u : Math.max(0, Math.min(1, (r0 - S1(Dk, mk)) / (r0 - r1))); return { x: a.x + (z.x - a.x) * v, y: a.y + (z.y - a.y) * v, D: Dk, m: mk, hl: z.hl, L: a.L, F: a.f + (z.f - a.f) * u, w: w, i: i, u: u, f: 1 }; }
      return { x: h('x'), y: h('y'), D: h('D'), m: a.m || z.m ? Math.max(0, h('m')) : 0, hl: z.hl, L: a.L + (z.L - a.L) * u, F: a.f + (z.f - a.f) * u, w: w, i: i, u: u, f: 1 };
    }
    /* seberapa terlihat unsur yang hanya tampil di posisi tertentu */
    function tampil3(di, w) { if (!Array.isArray(di) || !di.length) return 1; var g = w['>']; if (g && di.indexOf(g[0]) > -1 && di.indexOf(g[1]) > -1) return 1; return di.reduce(function (m, i) { return Math.max(m, w[i] || 0); }, 0); }
    function isiDiam(b) { return b.tipe === 'sampul' || b.kam.isi !== 'ikut'; }
    function lihat3(e, o) { var v = o < .012 ? 'hidden' : ''; if (e.style.visibility !== v) e.style.visibility = v; }
    /* Isi adegan akhir boleh dibesarkan dan digeser, tetapi tombol Buka selalu ditahan di dalam layar, berapa pun tinggi HP tamu.
       Diukur sekali per keadaan, bukan tiap frame. */
    function tahanTombol3(a, r0, x0, y0) {
      var kc = [a.w, a.h, r0, x0, y0, a.isi.offsetHeight].join('|'); if (a.th && a.th.k === kc) return a.th; a.th = { k: kc, x: 0, y: 0 };
      var t = Array.from(a.isi.querySelectorAll('.buka')).filter(function (e) { return e.offsetWidth; })[0]; if (a.b.tipe !== 'sampul' || !t) return a.th;
      var y = a.isi.style, p = [y.translate, y.scale], bd = (a.sec.__papan || a.sec).getBoundingClientRect(), z = bd.width / (a.w || 1) || 1, r, w = a.w, h = Math.min(a.h, window.innerHeight / z), hw, hh, cx, cy; y.scale = r0; y.translate = x0 + 'px ' + y0 + 'px'; r = t.getBoundingClientRect(); y.translate = p[0]; y.scale = p[1];
      hw = r.width / z / 2; hh = r.height / z / 2; cx = (r.left - bd.left) / z + hw; cy = (r.top - bd.top) / z + hh;
      a.th.x = (hw * 2 + 16 <= w ? Math.max(hw + 8, Math.min(w - hw - 8, cx)) : Math.max(w * .3, Math.min(w * .7, cx))) - cx; a.th.y = Math.max(hh + 8, Math.min(h - hh - 8, cy)) - cy; return a.th;
    }
    /* Gerak luwes (v2.20): elemen yang diubah di adegan salinan (h.dr = id elemen asalnya) tidak memudar silang, tetapi bergerak dari letak,
       ukuran, dan putaran di adegan asal ke keadaan barunya. Hanya untuk pasangan yang masing-masing ada di satu sisi perpindahan. */
    function luwes3(a, c, w, px, py, Cx, Cy, d3) {
      var A = c.w['>'][0], Z = c.w['>'][1], R = null, punya = function (o, id) { return Array.isArray(o.c.di) && o.c.di.indexOf(id) > -1; }, L = a.l.filter(function (o) { return o.hs && !o.c.lekat && (o.c.dr || a.dr3 && a.dr3[o.c.id]); }); if (!L.length) return null;
      var dari = L.filter(function (o) { return punya(o, A) && !punya(o, Z); }), ke = L.filter(function (o) { return punya(o, Z) && !punya(o, A); }), e = c.u * c.u * (3 - 2 * c.u);
      var rupa = function (o) { var q = d3(dalam(o.c), ruang3(o.c)); return { x: px + (o.x - px) * q.s - Cx * q.g, y: py + (o.y - py) * q.s - Cy * q.g, s: q.s, o: q.o }; };
      ke.forEach(function (b) {
        var s = dari.filter(function (o) { return b.c.dr === o.c.id || o.c.dr === b.c.id || b.c.dr && b.c.dr === o.c.dr; })[0]; if (!s) return; dari.splice(dari.indexOf(s), 1); R = R || {};
        var teks = b.c.aset === 'teks' && s.c.aset === 'teks', sama = s.c.aset === b.c.aset && (!teks || s.c.tk === b.c.tk) && JSON.stringify(s.c.bt || 0) === JSON.stringify(b.c.bt || 0), rs = teks ? angka((s.c.ts || {}).uk, 1.5, 60, 7) / angka((b.c.ts || {}).uk, 1.5, 60, 7) : (s.e.offsetWidth || 1) / (b.e.offsetWidth || 1), p0 = rupa(s), p1 = rupa(b), r0 = angka(s.c.rot, -360, 360, 0), dr = angka(b.c.rot, -360, 360, 0) - r0; if (dr > 180) dr -= 360; if (dr < -180) dr += 360;
        var x = p0.x + (p1.x - p0.x) * e, y = p0.y + (p1.y - p0.y) * e, sk = Math.exp(Math.log(Math.max(.001, p0.s * rs)) * (1 - e) + Math.log(Math.max(.001, p1.s)) * e), op = p0.o * (1 - e) + p1.o * e, o0 = angka(s.c.op, 0, 100, 100) / 100, o1 = angka(b.c.op, 0, 100, 100) / 100, campur = o0 + (o1 - o0) * e;
        var pasang = function (k, rasio, f) { return { f: function (o, q, g) { g.pakai = true; g.o = op * f * campur / Math.max(.01, k); g.b = 0; taruhLuwes(o, w, x - o.x, y - o.y, sk / rasio, r0 + dr * e - angka(o.c.rot, -360, 360, 0), g); } }; };
        R[b.c.id] = pasang(o1, 1, sama ? 1 : Math.min(1, e * 1.6)); R[s.c.id] = pasang(o0, rs, sama ? 0 : Math.min(1, (1 - e) * 1.6));
      }); return R;
    }
    function taruhLuwes(o, w, x, y, s, r, g) { var y0 = o.e.style; y0.translate = (x + g.x * w / 100).toFixed(2) + 'px ' + (y + g.y * w / 100).toFixed(2) + 'px'; y0.scale = (s * g.s).toFixed(4); y0.rotate = (r + g.r).toFixed(2) + 'deg'; y0.opacity = (angka(o.c.op, 0, 100, 100) / 100 * g.o).toFixed(3); y0.filter = ''; }
    function lukis3(a, c, gx, gy, py, gerak) {
      var k = a.b.kam, w = a.w, j = angka(k.kuat, .2, 2, 1), Cx = c.x * w / 100 + gx, Cy = c.y * w / 100 + gy, px = w / 2, blur = k.fokus !== 0 && !a.hemat && !ringan;
      var M = c.m ? Math.exp(c.m) : 1, LEKAT = { d: 1000, s: 1, g: 0, o: 1 }, d3 = function (z, L) { var d0 = 1000 - Math.min(750, z * 4 * j), d = d0 + (L || 0) - c.D; return { d: d, s: d > 20 ? d0 / d * M : 1, g: d > 20 ? 1000 / d * M : 0, o: Math.max(0, Math.min(1, (d - 90) / 130)) }; }, fokus = Math.max(120, d3(c.F || 0, c.L).d) * .8;
      var luwes = c.u < 1 && !a.cepat && c.hl !== 0 && c.w['>'] ? luwes3(a, c, w, px, py, Cx, Cy, d3) : null;
      a.l.forEach(function (o) {
        var g = gerak ? gerak(o) : { x: 0, y: 0, s: 1, r: 0, o: 1, b: 0 }; if (!o.hs) { if (g.c3 !== undefined || o.e.__c3) rinci3(o.e, g); return taruh(o, w, 0, 0, 1, g); } var q = o.c.lekat ? LEKAT : d3(dalam(o.c), ruang3(o.c)), f = q.o * tampil3(o.c.di, c.w) * c.f; if (a.pilih === o.c.id) f = Math.max(f, .4);
        var hl = luwes && luwes[o.c.id]; if (hl) { hl.f(o, q, g); f = Math.min(1, g.o); lihat3(o.e, f); return; }
        g.pakai = true; g.o *= f; if (blur && q.d < fokus) g.b += Math.round(Math.min(4.5, (1 - q.d / fokus) * 7) * 2) / 2; lihat3(o.e, f); if (f < .012) return; if (g.c3 !== undefined || g.h3 || o.e.__c3 || o.e.__p3) rinci3(o.e, g); taruh(o, w, (o.x - px) * (q.s - 1) - Cx * q.g, (o.y - py) * (q.s - 1) - Cy * q.g, q.s, g);
      });
      if (a.isi) { var y = a.isi.style, ak = akhir3(a.b), m = (ak ? c.w[ak.id] || 0 : a.b.tipe === 'sampul' ? 1 : tampil3(k.di, c.w)) * c.f; if (ak) { var gs3 = 1000 / Math.max(200, 1000 - c.D + ak.L) * M * w / 100; var A0 = ak.a, r0 = A0 ? ak.s / A0[2] : 1, cy0 = A0 ? a.isi.offsetTop + a.isi.offsetHeight / 2 : 0, tx = ak.g ? (ak.x - c.x) * gs3 : 0, ty = ak.g ? (ak.y - c.y) * gs3 : 0;
          /* a = kamera saat isi tampil pada ukuran aslinya. Tanpa a (desain lama) isi tetap persis seperti sebelumnya */
          if (A0) { var x0 = (A0[0] - ak.x) * ak.s * w / 100, y0 = (cy0 - py) * (r0 - 1) + (A0[1] - ak.y) * ak.s * w / 100, th = tahanTombol3(a, r0, x0, y0); tx += x0 + th.x; ty += y0 + th.y; }
          y.scale = A0 ? r0.toFixed(4) : ''; y.translate = ak.g || A0 ? tx.toFixed(2) + 'px ' + ty.toFixed(2) + 'px' : ''; } else if (isiDiam(a.b)) { y.translate = ''; y.scale = ''; } else { var n = d3(0, ruangIsi3(a.b)), cy = a.isi.offsetTop + a.isi.offsetHeight / 2; m *= n.o; y.scale = n.s.toFixed(4); y.translate = (-Cx * n.g).toFixed(2) + 'px ' + ((cy - py) * (n.s - 1) - Cy * n.g).toFixed(2) + 'px'; } y.opacity = m < 1 ? m.toFixed(3) : ''; y.pointerEvents = m < .5 ? 'none' : ''; lihat3(a.isi, m); }
      if (a.lat) { var Dl = a.dalam3 ? 600 * (1 - Math.exp(-c.D / 2500)) : c.D, sl = Math.max(1.06, 1.08 * 1700 / (1700 - Dl)) * M, bx = w * (sl - 1) / 2, by = a.h * (sl - 1) / 2; a.lat.style.scale = sl.toFixed(4); a.lat.style.translate = Math.max(-bx, Math.min(bx, -Cx * 1000 / (1700 - Dl) * M)).toFixed(2) + 'px ' + Math.max(-by, Math.min(by, -Cy * 1000 / (1700 - Dl) * M)).toFixed(2) + 'px'; }
    }
    function pusat3(a, atas) { if (a.sec.__papan) return Math.min(a.h,a.sec.__papan.__ref)/2; var vh = window.innerHeight, t = Math.min(a.h, vh) / 2; return Math.max(t, Math.min(a.h - t, vh / 2 - atas)); }
    // Bagian penutup yang pendek tidak dapat digulir hingga puncak layar.
    // Hitung kemajuan terhadap jarak yang benar-benar tersedia.
    function kemajuanGulir(atas, tinggi, rentang, sisa) {
      var lewat = tinggi - atas;
      if (lewat <= 0) return 0;
      return Math.min(1, lewat / Math.min(rentang, lewat + sisa));
    }
    function putarJalur(a, t, r, q, luar, sisa) {
      if (a.beku) return; var k = a.b.kam, vh = window.innerHeight, T = a.jl.T, dt = a.t === null ? a.usai ? T : 0 : (t - a.t) / 1000, ikut = !!k.ikut && !a.uji && !edit && a.b.tipe !== 'sampul', diam = tenang && !a.uji && !edit, tk = diam ? T : ikut ? T * ikutGulir(r, vh) : dt, ul = ulang3(a.b) && !a.uji && !ikut && !diam, c = kamDi(a.jl, tk, ul, a.cepat), md = ul ? tk % a.jl.ulang : tk;
      if (a.lwt && (c.i === a.jl.P.length - 1 && c.u > .6 || !a.sec.contains(a.lwt))) { a.lwt.remove(); a.lwt = null; }
      if (!ul && !a.uji && !ikut && !a.usai && dt >= T && (k.sekali || k.lanjut)) { a.usai = true; if (k.lanjut) lanjut3(a, r, vh); }
      if (a.cepat) { var kn = c.i + '|' + c.u.toFixed(2) + '|' + a.w + (a.tn3 ? '|' + Math.round(Math.min(md, T) * 15) : ''); if (kn === a.kn) return; a.kn = kn; return lukis3(a, c, 0, 0, pusat3(a, r.top), a.tn3 ? function (o) { var g = { x: 0, y: 0, s: 1, r: 0, o: 1, b: 0 }; if (!gerak3(a.jl, acuan3(a, o), md, g, true)) g.o = tunggu3(a.jl, o.c, md); return g; } : null); }
      /* HP tidak kuat: buram jauh-dekat dimatikan lebih dulu */
      if (a.lalu && !a.hemat) { a.lb = (a.lb || 0) * .94 + Math.min(120, t - a.lalu) * .06; a.nb = (a.nb || 0) + 1; if (a.nb > 50 && a.lb > 30) a.hemat = true; } a.lalu = t;
      /* begitu kamera berhenti, gambar digambar ulang sekali pada ukuran barunya supaya tetap tajam */
      if (c.u === 1 && a.tj !== c.i) { a.tj = c.i; a.sec.classList.add('tajam3'); a.tn = 2; } else if (a.tn && !--a.tn) a.sec.classList.remove('tajam3'); if (c.u < 1) a.tj = -1;
      var ay = diam ? 0 : angka(k.ay, 0, 100, 20) * .3, m = k.miring === 0 || a.uji || diam ? 0 : 1, na = Math.min(1, dt / 1.5), gx = (ay * Math.sin(dt * .62) * na + miring.x * 20 * m) * a.w / 390, gy = (ay * .6 * Math.sin(dt * .81) * na + miring.y * 16 * m) * a.w / 390;
      lukis3(a, c, gx, gy, pusat3(a, r.top), function (o) { var g = hitungGerak(o.c, o.hs, diam ? 1e4 : dt, q, luar, a.uji, kemajuanGulir(r.top,vh,vh,sisa)); if (!gerak3(a.jl, acuan3(a, o), md, g) && o.hs && o.c.tn) { var m1 = tunggu3(a.jl, o.c, md); g.o *= m1; g.y += (1 - m1) * 4; } return g; }); if (a.saat) a.saat(Math.min(dt, a.jl.T), c.i, a.jl.T);
    }
    /* kamera mengikuti gulir: 0 saat bagian mulai terlihat, 1 saat separuhnya terlewati (atau gulir sudah mentok) */
    function ikutGulir(r, vh) {
      var gul = S.gul || document.scrollingElement || document.documentElement, y = gul.scrollTop, atas = r.top + y - (S.gul ? gul.getBoundingClientRect().top : 0), a = Math.max(0, atas - vh), z = Math.min(atas + r.height * .5, Math.max(1, gul.scrollHeight - gul.clientHeight));
      return Math.max(0, Math.min(1, (y - a) / Math.max(1, z - a)));
    }
    /* jeda dan lanjut: kamera, animasi CSS/WAAPI, GSAP, dan video berhenti bersama */
    S.jedaGerak = function (diam) {
      var doc = root.ownerDocument;
      if (diam) {
        if (S.jedaT) return; S.jedaT = performance.now(); cancelAnimationFrame(raf3); raf3 = 0;
        S.jedaA = (doc.getAnimations ? doc.getAnimations() : []).filter(function (x) { return x.playState === 'running'; }); S.jedaA.forEach(function (x) { x.pause(); });
        S.jedaV = Array.prototype.filter.call(root.querySelectorAll('video'), function (v) { return !v.paused; }); S.jedaV.forEach(function (v) { v.pause(); });
        if (gs && gs.globalTimeline) gs.globalTimeline.pause();
      } else {
        if (!S.jedaT) return; var lama = performance.now() - S.jedaT; S.jedaT = 0; adegan.forEach(function (a) { if (a.t !== null) a.t += lama; a.lalu = 0; });
        (S.jedaA || []).forEach(function (x) { try { x.play(); } catch (e) { } }); (S.jedaV || []).forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () { }); }); S.jedaA = S.jedaV = null;
        if (gs && gs.globalTimeline) gs.globalTimeline.resume();
        if (!raf3 && adegan.length) raf3 = requestAnimationFrame(putar3);
      }
    };
    S.lepas.push(function () { if (S.jedaT && gs && gs.globalTimeline) gs.globalTimeline.resume(); });
    function lepas3(a) { a.sec.classList.remove('jalan3', 'tajam3'); if (a.jl) { a.sec.querySelectorAll('.hs').forEach(function (e) { e.style.visibility = ''; if (e.__c3 || e.__p3) rinci3(e, {}); }); if (a.isi) ['translate', 'scale', 'opacity', 'visibility', 'pointerEvents'].forEach(function (n) { a.isi.style[n] = ''; }); } a.sec.querySelectorAll('.hs').forEach(function (e) { e.style.translate = ''; e.style.scale = ''; e.style.rotate = ''; e.style.filter = ''; e.style.opacity = angka(e.__h.op, 0, 100, 100) / 100; }); a.sec.querySelectorAll('[data-k]').forEach(function (e) { if (e.__c3) rinci3(e, {}); if (a.l.some(function (o) { return o.e === e; })) gayaBlok(e, e.__h); }); var l = a.sec.querySelector('.lt'); if (l) { l.style.translate = ''; l.style.scale = ''; } }
    /* setelah adegan akhir: gulir sekali ke halaman berikutnya, hanya bila tamu masih di halaman ini */
    function lanjut3(a, r, vh) { if (a.b.tipe === 'sampul' || !S.terbuka || edit || Math.abs(r.top) > vh * .3) return; var n = a.sec.nextElementSibling; while (n && !n.classList.contains('bag')) n = n.nextElementSibling; if (n) n.scrollIntoView({ behavior: tenang ? 'auto' : 'smooth', block: 'start' }); }
    /* tamu boleh melompat ke adegan akhir */
    function tombolLewati(a) { var n = a.jl.P.length - 1; a.lwt = tombol('lwt', 'Lewati', '', function () { if (a.t === null) a.t = performance.now(); a.t = Math.min(a.t, performance.now() - (a.jl.J[n].b - Math.min(.8, a.jl.P[n].d * .5)) * 1000); }); a.sec.appendChild(a.lwt); }
    function buang3(a, habis) { if (a.io) a.io.disconnect(); if (a.lwt) a.lwt.remove(); lepas3(a); var i = adegan.indexOf(a); if (i > -1) adegan.splice(i, 1); if (!selesaiSesi && a.uji && !a.beku && S.usai3 && a.sec.isConnected) S.usai3(habis === true); }
    function kamera(sec, uji) {
      var b = sec.__b; adegan.filter(function (a) { return a.sec === sec; }).forEach(function (y) { buang3(y); }); if (!b || !bisa3 || !(kam3(b) || adaGerak(sec)) || (!jalur3(b) && ringan && !adaGerak(sec) && !uji)) return;
      var P = !saring && jalur3(b), a = { hanya: saring, mundur: mundur, jl: P && jadwal3(P), isi: P && sec.querySelector(':scope > .isi, :scope > .papan-hp > .isi'), cepat: !!P && !uji && (tenang || ringan), sec: sec, b: b, t: null, lihat: true, lat: kam3(b) && sec.querySelector('.lt > .ft') ? sec.querySelector('.lt') : null, sampai: uji ? performance.now() + lamaUji(b, sec) * 1000 : 0, uji: !!uji }; a.tn3 = !!P && b.hiasan.some(function (h) { return h.tn || ada3(h); }) || !!P && !!b.blok && Object.keys(b.blok).some(function (q) { return ada3(b.blok[q]); }); ukur3(a); adegan.push(a); sec.classList.add('jalan3'); if (P && !uji && !edit && b.tipe === 'sampul' && akhir3(b)) tombolLewati(a);
      // Lukis posisi awal sebelum browser mengecat frame pertama, tanpa memajukan waktu.
      if (!uji && !edit && a.jl) {
        var rr = sec.getBoundingClientRect(), sc = S.gul || document.scrollingElement || document.documentElement;
        var vh = window.innerHeight, q = Math.max(-1,Math.min(1,(rr.top+rr.height/2-vh/2)/((rr.height+vh)/2)));
        putarJalur(a, performance.now(), rr, q, Math.max(0,Math.min(1,(vh-rr.bottom)/(vh*.55))), Math.max(0,sc.scrollHeight-sc.clientHeight-sc.scrollTop));
      }
      if (!uji && window.IntersectionObserver) { a.lihat = false; a.io = new IntersectionObserver(function (r) { r.forEach(function (x) { if (selesaiSesi || a.sec.__diam || adegan.indexOf(a) < 0) return;
          a.lihat = x.isIntersecting;
          if (!a.lihat) a.t = null; else if (!raf3) raf3 = requestAnimationFrame(putar3); }); }); a.io.observe(sec); }
      if (!uji && kam3(b) && b.kam.miring !== 0) dengarMiring(); if (!raf3) raf3 = requestAnimationFrame(putar3);
    }
    function lamaUji(b, sec) { var P = jalur3(b); if (P) return jadwal3(P).T + .5; var n = kam3(b) ? Math.min(9, angka(b.kam.d, 2, 40, 10) + 1.5) : 0; Array.from(sec.querySelectorAll('.hs,[data-k]')).forEach(function (e) { var h = e.__h || {}; [h.kf, h.jl].forEach(function (c) { if (c && Array.isArray(c.t) && c.t.length > 1) n = Math.max(n, angka(c.d, .2, 60, 4) * (c.l === 'bolak' ? 2 : 1) + angka(c.j, 0, 60, 0) + .8); }); if (h.keluar && h.keluar.p) n = Math.max(n, (h.keluar.w === 'waktu' ? angka(h.keluar.t, 0, 120, 6) : 3) + angka(h.keluar.d, .2, 6, 1) + 1); if (h.ulang && h.ulang.p) n = Math.max(n, 5); if (h.masuk && h.masuk.w === 'gulir') n = Math.max(n, 3); }); return Math.min(20, n || 4); }
    function putar3(t) {
      raf3 = 0; adegan.slice().forEach(function (a) { if (!a.sec.isConnected || (a.sampai && t > a.sampai)) buang3(a, a.sec.isConnected); }); if (!adegan.some(function (a) { return a.lihat || a.uji; })) return; raf3 = requestAnimationFrame(putar3); if (document.hidden) return;
      miring.x += (miring.tx - miring.x) * .07; miring.y += (miring.ty - miring.y) * .07; var vh = window.innerHeight;
      var gul = S.gul || document.scrollingElement || document.documentElement;
      var sisa = Math.max(0, gul.scrollHeight - gul.clientHeight - gul.scrollTop);
      if (sisa < 1) sisa = 0;
      adegan.forEach(function (a) {
        if (!a.lihat) return; if (++a.ukur > 40) ukur3(a); var k = a.kam ? a.b.kam : { kuat: .2, gulir: 0, miring: 0 }, r = a.sec.getBoundingClientRect(), kuat = angka(k.kuat, .2, 2, 1), lama = angka(k.d, 2, 40, 10) * 1000, q = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / ((r.height + vh) / 2)));
        if (a.t === null && !(S.tahan && a.sec === S.hal1)) { if (Math.min(r.bottom, vh) - Math.max(r.top, 0) > Math.min(r.height, vh) * .35) a.t = a.usai && a.jl ? t - a.jl.T * 1000 : t; } var dt = a.t === null ? 0 : t - a.t, naik = Math.min(1, dt / 1400); naik = naik * naik * (3 - 2 * naik);
        if (a.jl) return putarJalur(a, t, r, q, Math.max(0, Math.min(1, (vh - r.bottom) / (vh * .55))), sisa);
        var e = k.pemicu === 'gulir' && !a.uji ? (1 - q) / 2 : k.bolak ? (1 - Math.cos(dt / lama * Math.PI)) / 2 : Math.min(1, dt / lama); if (!k.bolak && k.pemicu !== 'gulir') e = 1 - Math.pow(1 - e, 2.2);
        var zA = angka(k.zA, 0, 100, 0), zB = angka(k.zB, 0, 100, 0), D = Math.max(0, Math.min(420, (zA + (zB - zA) * e) * 3.2 * kuat)), w = dt / lama * Math.PI, m = k.miring === 0 || a.uji ? 0 : 1, gl = k.gulir === 0 || a.uji ? 0 : 1;
        var ax = angka(k.gx, 0, 100, 0), ay = angka(k.gy, 0, 100, 0); if (a.uji && a.kam && !ax && !ay && zA === zB) ax = 60;      // kamera diam: ayunkan sebentar di editor agar kedalaman terlihat
        var cx = (ax * .6 * Math.sin(w) * naik + miring.x * 26 * m) * kuat, cy = (ay * .6 * Math.sin(w * 1.31) * naik * .8 + miring.y * 20 * m) * kuat;
        var px = a.w / 2, setengah = Math.min(a.h, vh) / 2, py = a.sec.__papan ? pusat3(a, r.top) : Math.max(setengah, Math.min(a.h - setengah, vh / 2 - r.top));
        var luar = Math.max(0, Math.min(1, (vh - r.bottom) / (vh * .55)));
        a.l.forEach(function (o) {
          var tx = 0, ty = 0, s = 1; if (a.kam && o.hs) { var z = dalam(o.c), zp = z * 4, f = z / 100; s = (1000 - zp) / (1000 - zp - D); tx = (o.x - px) * (s - 1) - cx * f; ty = (o.y - py) * (s - 1) - cy * f + q * 110 * kuat * f * gl; }
          taruh(o, a.w, tx, ty, s, hitungGerak(o.c, o.hs, dt / 1000 + (a.mundur || 0), q, luar, a.uji, a.h > vh * 1.3 ? kemajuanGulir(r.top + (o.y || o.e.offsetTop) * (a.sec.__papan ? a.sec.__papan.__skala : 1),vh,vh*.55,sisa) : kemajuanGulir(r.top,vh,vh,sisa)));
        });
        if (a.lat) { var sl = 1.08 * 1500 / (1500 - D), bx = a.w * (sl - 1) / 2, by = a.h * (sl - 1) / 2; a.lat.style.scale = sl.toFixed(4); a.lat.style.translate = Math.max(-bx, Math.min(bx, cx * .6)).toFixed(2) + 'px ' + Math.max(-by, Math.min(by, cy * .6 - q * 40 * kuat * gl)).toFixed(2) + 'px'; }
      });
    }
    /* kemiringan HP (Android) atau gerakan mouse. di iPhone hanya setelah diizinkan, lihat izinMiring */
    function dengarMiring() {
      if (miring.on) return; miring.on = true; var B = function (v) { return Math.max(-1, Math.min(1, v)); }, ms = function (e) { if (e.pointerType !== 'mouse') return; miring.tx = B(e.clientX / window.innerWidth * 2 - 1); miring.ty = B(e.clientY / window.innerHeight * 2 - 1); }, or = function (e) { if (e.gamma === null || e.beta === null) return; if (miring.b0 === null) { miring.b0 = e.beta; miring.g0 = e.gamma; } miring.b0 += (e.beta - miring.b0) * .01; miring.g0 += (e.gamma - miring.g0) * .01; miring.tx = B((e.gamma - miring.g0) / 22); miring.ty = B((e.beta - miring.b0) / 22); }, ada = !!window.DeviceOrientationEvent;
      window.addEventListener('pointermove', ms, { passive: true }); if (ada) window.addEventListener('deviceorientation', or); S.lepas.push(function () { window.removeEventListener('pointermove', ms); if (ada) window.removeEventListener('deviceorientation', or); miring.on = false; miring.tx = miring.ty = 0; miring.b0 = null; });
    }
    /* editor: perbarui kedalaman & putar kamera sebentar; berhenti saat pengguna mulai menggeser */
    S.uji3 = function (id, ulang) { var sec = root.querySelector('.bag[data-id="' + id + '"]'); if (!sec) return; if (kam3(sec.__b)) susun3(sec); else sec.querySelectorAll('.hs').forEach(function (x) { x.style.zIndex = x.__lz === undefined ? '' : x.__lz; }); if (jalur3(sec.__b)) ulang = true; var a = adegan.filter(function (y) { return y.sec === sec; })[0]; if (a && !ulang) a.sampai = Math.max(a.sampai, performance.now() + 4000); else kamera(sec, true); };
    /* editor: tampilkan satu elemen persis pada detik tertentu di garis waktunya */
    S.sikap = function (e, t) { if (!e || !e.__h) return; var c = e.__h, sec = e.closest('.bag'), g = { x: 0, y: 0, s: 1, r: 0, o: 1, b: 0 }, v = Gerak.nilaiKf(c.kf, t); ['x', 'y', 's', 'r', 'o'].forEach(function (k) { g[k] = v[k]; }); g.pakai = true; if (e.classList.contains('hs')) g.o = Math.max(.12, g.o); taruh({ e: e, c: c, hs: e.classList.contains('hs') }, sec.clientWidth, 0, 0, 1, g); };
    S.lepasSikap = function (e) { if (!e || !e.__h) return; if (!e.classList.contains('hs')) return gayaBlok(e, e.__h); ['translate', 'scale', 'rotate', 'filter'].forEach(function (k) { e.style[k] = ''; }); gayaHiasan(e, e.__h); };
    S.henti3 = function () { adegan.slice().forEach(function (y) { buang3(y); }); };
    /* Studio 3D: kamera diletakkan persis di satu tempat, diputar dari titik mana pun, atau tumpukan gambarnya dilihat dari samping */
    S.tiga = {
      cari: function (id) { return root.querySelector('.bag[data-id="' + id + '"]'); },
      siap: function (id) { var sec = this.cari(id), a = adegan.filter(function (y) { return y.sec === sec && y.beku; })[0]; if (!a) { kamera(sec, true); a = adegan.filter(function (y) { return y.sec === sec; })[0]; if (!a) return null; a.beku = true; a.sampai = 0; } susun3(sec); return a; },
      tatap: function (id, p, pilih) { var a = this.siap(id); if (!a) return; ukur3(a); a.pilih = pilih; var c = titik3(p), w = {}; w[c.id] = 1; lukis3(a, { x: c.x, y: c.y, D: c.D, m: c.m, L: c.L, F: c.f, w: w, i: 0, u: 1, f: 1 }, 0, 0, pusat3(a, a.sec.getBoundingClientRect().top)); },
      putar: function (id, dari, saat) { var sec = this.cari(id); kamera(sec, true); var a = adegan.filter(function (y) { return y.sec === sec; })[0]; if (!a || !a.jl) return 0; a.t = performance.now() - (dari || 0) * 1000; a.sampai = a.t + (a.jl.T + .4) * 1000; a.saat = saat; return a.jl.T; },
      jadwal: function (b) { var P = jalur3(b); return P ? jadwal3(P) : null; },
      /* letak & ukuran satu gambar di layar untuk posisi kamera p: dipakai saat menggeser gambar di dalam pandangan kamera */
      skala: function (h, k, p) { if (h.lekat) return { d0: 1000, d: 1000, s: 1, g: 0 }; var d0 = 1000 - Math.min(750, dalam(h) * 4 * angka(k.kuat, .2, 2, 1)), t = titik3(p), d = d0 + ruang3(h) - t.D, M = Math.exp(t.m); return { d0: d0, d: d, s: d > 20 ? d0 / d * M : 0, g: d > 20 ? 1000 / d * M : 0 }; },
      babak: babak3, susun: susun3, isiDi: isiDi3,
      dalam: dalam,
      ditahan: function (id) { var sec = this.cari(id), a = adegan.filter(function (y) { return y.sec === sec; })[0]; return !!(a && a.th && Math.abs(a.th.x) + Math.abs(a.th.y) > .5); },
      pisah: function (id, on, kuat, lihat) { var sec = this.cari(id); if (!sec) return; adegan.filter(function (y) { return y.sec === sec; }).forEach(function (y) { buang3(y); }); sec.classList.toggle('pisah3', !!on); sec.querySelectorAll('.hs').forEach(function (e) { e.style.visibility = on && lihat && !lihat(e.__h) ? 'hidden' : ''; e.style.translate = on ? '0 0 ' + Math.min(375, dalam(e.__h) * 2 * kuat) + 'px' : ''; }); }
    };

    function tema() {
      var t = S.d.tema, w = t.warna, r = root.style, f = t.font || {}; root.className = 'und bt-' + (/^[a-z]+$/.test(t.bentuk || '') ? t.bentuk : 'lembut') + (edit ? ' edit' : '') + (ringan ? ' ringan' : '') + (terang(warna(w.latar, '#ffffff')) < 110 ? ' gelap' : '') + (S.terbuka || edit ? '' : ' terkunci') + (t.magnet === 0 ? '' : ' magnet');
      ['latar', 'utama', 'aksen', 'teks', 'kartu'].forEach(function (k) { var vv = warna(w[k], { latar: '#FFFFFF', utama: '#333333', aksen: '#8A6D3B', teks: '#4A4A4A', kartu: '#F7F7F7' }[k]); r.setProperty('--' + k, vv); r.setProperty('--' + k + '0', vv); });
      var tb = terang(warna(w.latar, '#ffffff')) < 110 ? warna(w.aksen, '#C9A862') : warna(w.utama, '#333333'); r.setProperty('--tb', tb); r.setProperty('--tbt', terang(tb) > 150 ? '#1E1E1E' : '#FFFFFF'); r.setProperty('--tb0', tb); r.setProperty('--tbt0', terang(tb) > 150 ? '#1E1E1E' : '#FFFFFF');
      r.setProperty('--fj', Font.css(f.judul)); r.setProperty('--fi', Font.css(f.isi)); r.setProperty('--ft', Font.css(f.tulis || f.judul)); Font.pakai([f.judul, f.isi, f.tulis]);
    }
    S.judul = '';
    function gambar() {
      bersih(); var a = S.d.acara || (S.d.acara = {}); tema(); root.textContent = ''; var lj = o.jenis && o.jenis.format_judul; S.judul = o.judul || (lj ? U.isi(lj, a) : '');
      pasangLatarTetap();
      S.d.bagian.forEach(function (b, i) { var e = bagian(b, i); if (!e) return; if (b.tipe === 'sampul' && !S.sampul) S.sampul = e; root.appendChild(e); });
      if (S.tetap && (edit || !S.sampul || o.langsung)) mainVideo(S.tetap,true);
      ukur(); pasLayar(); partikel(); if (edit) S.pantauLuar();
    }
    // Gambar yang terlambat mengubah tinggi hiasan tanpa mengubah tinggi root.
    function gambarSiap(e) {
      var im = e.target;
      if (!im.closest || !im.closest('.hs') || selesaiSesi) return;
      var sec = im.closest('.bag');
      if (!sec || sec.__diam) return;
      adegan.forEach(function (a) { if (a.sec === sec) { a.ukur = 41; a.kn = null; } });
      if (edit && im.parentElement.classList.contains('hs-u') && im.naturalHeight) {
        var h = im.closest('.hs').__h;
        if (h && typeof h.aset === 'string' && /:(png|webp):/.test(h.aset)) {
          // Catat di DOM saja. Pemuatan gambar tidak menandai draf sebagai berubah.
          im.__rasio = +(im.naturalWidth / im.naturalHeight).toFixed(6);
        }
      }
      if (rafFoto) return;
      rafFoto = requestAnimationFrame(function () {
        rafFoto = 0;
        if (!selesaiSesi) { if (sec.__papan) { delete sec.__papan.__alir; tinggiBagian(sec.__papan); } pasLayar(); if (o.ukurUlang) o.ukurUlang(); }
      });
    }
    var rafFoto = 0;
    root.addEventListener('load', gambarSiap, true);
    function lepasMedia(elm) {
      elm.querySelectorAll('.jln img').forEach(function (i) { if (i.__pantau) i.__pantau.disconnect(); });
      elm.querySelectorAll('.lot').forEach(function (k) {
        if (k.__a) { try { k.__a.destroy(); } catch (e) {} k.__a = null; }
      });
      elm.querySelectorAll('.lt-video video').forEach(function (v) {
        v.__mau = false; v.pause(); v.removeAttribute('src'); v.load();
      });
      if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) {
        if (t.trigger && elm.contains(t.trigger)) t.kill();
      });
    }
    function bersih() {
      if (S.tutupFoto) S.tutupFoto();
      if (pantauHP) pantauHP.disconnect();
      if (pantauBagian) { pantauBagian.disconnect(); pantauBagian = null; }
      if (raf3) { cancelAnimationFrame(raf3); raf3 = 0; }
      adegan.slice().forEach(function (y) { buang3(y); });
      S.lepas.splice(0).forEach(function (f) { try { f(); } catch (e) { } });
      gerakan.forEach(function (a) { try { a.stop(); } catch (e) {} });
      gerakan.clear(); tundaGerak.forEach(function (t) { clearTimeout(t); }); tundaGerak.clear();
      lepasMedia(root);
      Object.keys(S.tmr).forEach(function (k) { clearInterval(S.tmr[k]); });
      S.tmr = {}; S.sampul = null;
    }
    /* KANVAS TETAP (v2.14.0). Di HP mana pun, isi tiap bagian disusun di papan yang lebarnya sama dengan kanvas editor, lalu diperbesar atau
       diperkecil utuh mengikuti lebar layar. Tulisan, foto, dan hiasan memakai satu skala, jadi letaknya tidak pernah bergeser satu sama lain.
       Latar berada di luar papan dan selalu mengisi layar. Halaman isi tingginya tetap; sampul menyesuaikan tinggi layar yang sedang terlihat.
       Ruang tambahan dibagi rata di atas dan bawah, dan hiasan yang menempel di tepi papan ditempelkan lagi ke tepi layar. */
    var pantauHP = null, aktifHP = false;
    function acuan() { return Templat.acuanHP(S.d); }
    /* foto yang menempel ke tepi papan ikut melebar bersama layarnya, jadi bagian itu disusun ulang menurut tinggi layar, bukan digeser */
    function fotoTepi(p) {
      var i = p.querySelector(':scope > .isi'); if (!i) return false; var W = p.clientWidth, H = p.offsetHeight, q = p.getBoundingClientRect(), z = q.width / (W || 1) || 1;
      return Array.prototype.some.call(i.querySelectorAll('.wf,.ft,.vid'), function (e) { var r = e.getBoundingClientRect(), l = (r.left - q.left) / z, w = r.width / z, t = (r.top - q.top) / z; return l <= 4 && l + w >= W - 4 && (t <= 6 || t + r.height / z >= H - 6); });
    }
    function tepiHiasan(p, gx, ga, gb) {
      var W = p.clientWidth, H = p.offsetHeight, tol = W * .02, kunci = [gx, ga, gb, H].map(Math.round).join();
      p.querySelectorAll(':scope > .hz > .hs').forEach(function (a) {
        var h = a.__h || {}, x = 0, y = 0, k = 1, lama = a.__tepi || [0, 0]; if (!a.offsetWidth) return;
        if (!(h.aset === 'teks' || (h.peran && h.peran.p) || (!gx && !ga && !gb) || p.parentElement.classList.contains('tiga-d'))) {
          var w = a.offsetWidth, t = a.offsetHeight, cx = a.offsetLeft - lama[0] + w / 2, cy = a.offsetTop - lama[1] + t / 2, r = angka(h.rot, -360, 360, 0) * Math.PI / 180, c = Math.abs(Math.cos(r)), n = Math.abs(Math.sin(r)), bw = (w * c + t * n) / 2, bh = (w * n + t * c) / 2;
          var L = cx - bw <= tol, R = cx + bw >= W - tol, A = cy - bh <= tol, B = cy + bh >= H - tol;
          if (L && R) k = (W + 2 * gx) / W; else x = L ? -gx : R ? gx : 0;
          if (A && B) { k = Math.max(k, (H + ga + gb) / H); y = (gb - ga) / 2; } else { y = A ? -ga : B ? gb : 0; if (k > 1) y += (A ? 1 : B ? -1 : 0) * bh * (k - 1); }
        }
        k = Math.min(1.7, k); a.__tepi = [x, y]; a.style.marginLeft = x ? x.toFixed(2) + 'px' : ''; a.style.marginTop = y && !h.dasar ? y.toFixed(2) + 'px' : ''; a.style.marginBottom = y && h.dasar ? (-y).toFixed(2) + 'px' : ''; if (a.__g) a.__g.style.scale = k > 1.001 ? k.toFixed(4) : '';
      });
      p.__kunciTepi = kunci;
    }
    function tinggiBagian(p) {
      var s = p.parentElement; if (!s || s.__papan !== p || p.__beku) return;
      var sampul = s.classList.contains('b-sampul'), r = p.__acu, ref = sampul ? r.s : r.f, layar = p.__layar, W = p.__lebar, sw = Math.max(.2, (W - 2 * p.__amanX) / r.w), aman = p.__aman, tiga = s.classList.contains('tiga-d');
      var ada = p.__alir; if (ada === undefined || p.__alirN !== p.childElementCount) { ada = p.__alir = !tiga && fotoTepi(p); p.__alirN = p.childElementCount; }
      var tinggiLayar = layar / sw, lh = ada && (sampul || tinggiLayar > ref) ? tinggiLayar : ref; if (p.__lh !== lh) { p.__lh = lh; p.style.setProperty('--lh', lh + 'px'); }
      var h = sampul ? lh : p.offsetHeight, penuh = Math.abs(h - lh) <= 2, k = sw;
      /* halaman pertama sesudah dibuka juga harus terlihat utuh: iPhone dan browser di dalam WhatsApp tidak bisa layar penuh, layarnya jauh lebih pendek */
      if (penuh && !ada && (sampul || tiga || S.gul || s.classList.contains('b-utama'))) k = Math.max(sw * .6, Math.min(sw, (layar - 2 * aman) / h));
      var tinggi = sampul ? layar : penuh ? Math.max(Math.ceil(h * k), layar) : Math.ceil(h * k);
      if (!sampul && s.style.height !== tinggi + 'px') s.style.height = tinggi + 'px';
      if (p.__skala !== k) { p.__skala = k; p.style.setProperty('--skala-hp', String(k)); }
      var sisa = Math.max(0, tinggi - h * k), y = sisa * (penuh ? r.patok : 0), gx = Math.max(0, (W / k - r.w) / 2);
      p.style.setProperty('--atas-hp', y + 'px'); tepiHiasan(p, gx < .75 ? 0 : gx, y / k < .75 ? 0 : y / k, (sisa - y) / k < .75 ? 0 : (sisa - y) / k);
    }
    /* tinggi layar untuk halaman isi. Bilah alamat yang muncul dan hilang saat menggulir diabaikan supaya halaman tidak melompat */
    function layarIsi(w, h) { var fs = !!(document.fullscreenElement || document.webkitFullscreenElement), a = S.layarI; if (!a || a.w !== w || a.fs !== fs || S.gul || Math.abs(h - a.h) > 130) S.layarI = { w: w, h: h, fs: fs }; return S.layarI.h; }
    function proporsi() {
      var r = acuan(), hp = edit ? window.innerWidth < 600 : kelasLayar() === 'hp' && !!window.ResizeObserver;
      aktifHP = hp; root.classList.toggle('prop-acuan', aktifHP); root.classList.toggle('acuan-pendek', aktifHP && r.s <= 660);
      if (edit) return;
      var w = root.clientWidth, h = window.innerHeight;
      // Jangan perkecil formulir ketika keyboard virtual muncul.
      if (hp && document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && S.lebarHP === w && h < S.tinggiHP) h = S.tinggiHP;
      if (hp) { S.lebarHP = w; S.tinggiHP = h; }
      if (!w || !h) return;
      var amanX = 0, amanY = 0, hi = hp ? layarIsi(w, h) : h;
      if (hp) { var css = getComputedStyle(root), px = function (n) { return parseFloat(css.getPropertyValue(n)) || 0; }; amanX = Math.max(px('--aman-x'), px('--aman-r')); amanY = Math.max(px('--aman-y'), px('--aman-b')); }
      if (hp && !pantauHP) pantauHP = new ResizeObserver(function (a) { a.forEach(function (x) { tinggiBagian(x.target); }); });
      root.querySelectorAll('.bag').forEach(function (s) {
        if (!s.__b || s.__diam) return;
        var p = s.__papan;
        if (!hp) {
          if (p) { pantauHP.unobserve(p); p.querySelectorAll(':scope > .hz > .hs').forEach(function (a) { a.style.margin = ''; a.__tepi = null; if (a.__g) a.__g.style.scale = ''; }); while (p.firstChild) s.insertBefore(p.firstChild, p); p.remove(); delete s.__papan; s.style.removeProperty('height'); }
          return;
        }
        if (!p) {
          p = s.__papan = el('div', 'papan-hp');
          Array.from(s.children).forEach(function (x) { if (x.classList.contains('hz') || x.classList.contains('isi')) p.appendChild(x); });
          s.appendChild(p); pantauHP.observe(p);
        }
        if (p.__beku) return;
        p.__acu = r; p.__aman = amanY; p.__amanX = amanX; p.__lebar = w; p.__layar = s.classList.contains('b-sampul') ? h : hi; p.__ref = s.classList.contains('b-sampul') ? r.s : r.f;
        p.style.setProperty('--w', r.w + 'px'); tinggiBagian(p);
      });
    }
    function ukur() { root.style.setProperty('--w', (root.clientWidth || 390) + 'px'); proporsi(); }
    var ikutiHP = !edit, cekHP;
    function selesaiKetik() { clearTimeout(cekHP); cekHP = setTimeout(function () { if (!selesaiSesi) ukur(); },350); }
    if (ikutiHP) { window.addEventListener('resize',ukur); window.addEventListener('focusout',selesaiKetik); }
    var rafUkur = 0;
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      // Menulis ukuran di callback observer dapat memicu notifikasi baru pada frame yang sama.
      if (selesaiSesi || rafUkur) return;
      rafUkur = requestAnimationFrame(function () {
        rafUkur = 0;
        if (!selesaiSesi && root.isConnected) { ukur(); pasLayar(); }
      });
    }) : null; if (ro) ro.observe(root);
    /* nama tamu panjang: mengecil sampai muat 3 baris, tidak pernah dipotong */
    function pas() { var e = S.elTamu; if (!e || !e.isConnected) return; var u = 27; e.style.fontSize = u + 'px'; while (u > 14 && e.scrollHeight > u * 1.25 * 3 + 2) { u--; e.style.fontSize = u + 'px'; } }
    /* halaman pertama & sampul selalu muat satu layar: judul mengecil seperlunya, foto mengisi sisa ruang */
    /* satu kata yang lebih lebar dari kolomnya ("Nurhalizatunnisa") mengecilkan hurufnya, bukan dipenggal di tengah kata */
    function pasKata() {
      root.querySelectorAll('.bag:not(.b-sampul):not(.b-utama) .jd,.bag .nm,.bag .nt').forEach(function (e) {
        if (!e.clientWidth || e.closest('.bag').__diam) return; if (e.__kata !== undefined) { e.style.fontSize = e.__kata; delete e.__kata; } var w = e.style.overflowWrap, muatnya = e.clientWidth; e.style.overflowWrap = 'normal';
        if (e.scrollWidth > muatnya) { var u = parseFloat(getComputedStyle(e).fontSize), min = Math.max(13, u * .5); e.__kata = e.style.fontSize; u = Math.max(min, Math.floor(u * muatnya / e.scrollWidth)); e.style.fontSize = u + 'px'; while (u > min && e.scrollWidth > muatnya) { u--; e.style.fontSize = u + 'px'; } }
        e.style.overflowWrap = w;
      });
    }
    function pasLayar() {
      try { pasLayar1(); } finally { pasKata(); }
    }
    function pasLayar1() {
      if (S.elTamu && S.elTamu.isConnected && !(S.sampul && S.sampul.__diam)) pas();
      root.querySelectorAll('.b-utama,.b-sampul').forEach(function (s) {
        if (s.__diam) return;
        var i = s.querySelector('.isi'), j = i && i.querySelector('.jd.nama'); if (!i || !j) return; s.classList.remove('lega'); j.style.fontSize = j.style.overflowWrap = ''; var jw = j.clientWidth; j.style.overflowWrap = 'normal'; i.style.paddingBottom = '';
        if (s.classList.contains('b-utama')) { var tt = 0, S0 = (s.__papan || s).offsetHeight, W0 = (s.__papan || s).clientWidth; s.querySelectorAll('.hz.dpn .hs').forEach(function (x) { var l = x.offsetLeft, n = x.offsetWidth, k = S0 - x.offsetTop; if (n > W0 * .5 && l < W0 * .35 && l + n > W0 * .65 && x.offsetTop > S0 * .55) tt = Math.max(tt, k * .92); }); if (tt > parseFloat(getComputedStyle(i).paddingBottom)) i.style.paddingBottom = Math.round(tt) + 'px'; }
        var g = getComputedStyle(i), at = parseFloat(g.paddingTop), bw = parseFloat(g.paddingBottom), hr = i.querySelector('.wf') && i.querySelector('.hr'), u = parseFloat(getComputedStyle(j).fontSize);
        var muat = function () { var a = i.firstElementChild, z = i.lastElementChild; return a.offsetTop >= at - 1.5 && z.offsetTop + z.offsetHeight <= i.clientHeight - bw + 1.5 && j.scrollWidth <= jw && (!hr || hr.offsetHeight <= i.clientHeight * .44); };
        while (u > 21 && !muat()) { u--; j.style.fontSize = u + 'px'; } j.style.overflowWrap = ''; if (!muat()) s.classList.add('lega');
      });
    }
    if (document.fonts && document.fonts.addEventListener) { document.fonts.addEventListener('loadingdone', pasLayar); document.fonts.addEventListener('loadingdone', ulangLengkung); }
    S.setTamu = function (t, ucapan, ditutup) { o.memuatTamu = false; o.tamu = t; o.ucapan = ucapan; o.ditutup = ditutup; if (S.elTamu && !(S.sampul && S.sampul.__diam)) { S.elTamu.textContent = t ? t.nama : 'Tamu Undangan'; S.elTamu.classList.remove('nunggu'); pasLayar(); } root.querySelectorAll('.hs').forEach(function (e) { if (!e.closest('.membuka') && e.__tx && /\{\{\s*tamu/.test(e.__h.tk || '')) { isiTeks(e, e.__h); delete e.__tx.__s; e.__tx.style.opacity = ''; } }); S.d.bagian.forEach(function (b, i) { if (b.tipe === 'rsvp' || b.tipe === 'ucapan') S.gantiBagian(b.id); }); };
    S.gantiBagian = function (id) {
      var idx = S.d.bagian.findIndex(function (b) { return b.id === id; }), lama = root.querySelector('.bag[data-id="' + id + '"]'), b = S.d.bagian[idx], e = b ? bagian(b, idx) : null;
      if (lama) {
        adegan.slice().forEach(function (a) { if (a.sec === lama) buang3(a); });
        if (lama.__papan) pantauHP.unobserve(lama.__papan);
        if (pantauBagian) pantauBagian.unobserve(lama);
        lepasMedia(lama);
      }
      if (lama && e) lama.replaceWith(e); else if (lama) lama.remove(); else if (e) { var n = null; for (var i = idx + 1; i < S.d.bagian.length && !n; i++) n = root.querySelector('.bag[data-id="' + S.d.bagian[i].id + '"]'); root.insertBefore(e, n || root.querySelector('.ptk') || null); }
      if (e && b.tipe === 'sampul') S.sampul = e; proporsi(); pasLayar(); if (e && S.terbuka && !edit) hidupkan(e); if (e && pantauBagian) pantauBagian.observe(e); return e;
    };

    /* ---------- menghidupkan animasi */
    function mainkan(e, preset, kf, op) {
      if (!M || selesaiSesi) return;
      var a = M.animate(e,kf,op); e.__an = a; gerakan.add(a);
      a.then(function () {
        if (!gerakan.delete(a) || selesaiSesi) return;
        var t = setTimeout(function () {
          tundaGerak.delete(t);
          if (selesaiSesi || e.__an !== a || (e.closest && e.closest('.membuka'))) return;
          e.__an = null;
          ['opacity','transform','filter','clipPath','willChange'].forEach(function (k) { e.style[k] = ''; });
        },80);
        tundaGerak.add(t);
      }).catch(function () { gerakan.delete(a); });
      return a;
    }
    function gerakTeks(e, cara, d, j) {
      if (cara === 'pudar') return mainkan(e, cara, { opacity: [0, 1], y: [18, 0] }, { duration: d, delay: j, ease: ease });
      if (cara === 'tulis') { e.style.opacity = ''; return mainkan(e, cara, { clipPath: ['inset(-20% 100% -20% 0%)', 'inset(-20% -5% -20% 0%)'] }, { duration: d * 1.8, delay: j, ease: 'easeInOut' }); }
      var s = e.__s || (e.__s = pecah(e, cara)); e.style.opacity = ''; var br = 0, y = null;
      s.forEach(function (x, i) { var t = x.offsetTop; if (y !== null && Math.abs(t - y) > 6) br++; y = t; mainkan(x, cara, cara === 'huruf' ? { opacity: [0, 1], y: [16, 0] } : { opacity: [0, 1], y: [cara === 'baris' ? 30 : 20, 0] }, { duration: d * .8, delay: j + (cara === 'baris' ? br * .16 : i * (cara === 'huruf' ? .035 : .09)), ease: ease }); });
    }
    function wadah(o) { if (S.gul) o.container = S.gul; return o; }
    /* foto biasa: selesai saat termuat dan terbaca, paling lama 3 detik supaya foto yang gagal tidak menahan halaman */
    function siapFoto(i) {
      i.loading = 'eager'; return new Promise(function (ok) {
        var t = setTimeout(ok, 3000), jadi = function () { if (!i.naturalWidth) return; i.removeEventListener('load', jadi); (i.decode ? i.decode() : Promise.resolve()).then(ok, ok); };
        S.lepas.push(function () { clearTimeout(t); ok(); }); i.addEventListener('load', jadi); if (i.complete) jadi();
      });
    }
    // Gate hanya lapisan gambar yang benar-benar dipakai. Batas waktu menjaga interaksi saat jaringan putus.
    function siapLapisan(sec, lanjut) {
      var daftar = Array.from(sec.querySelectorAll('.hs:not([hidden]) img,.lt>.ft:not(.lt-slide) img,.sl.on img,.amp-k img,.sbk img'))
        .filter(function (i) { return !!i.__siap; });
      if (S.tetap && sec === root.querySelector('.bag:not(.b-sampul)')) {
        var dasar = S.tetap.querySelector('.sl.on img,.lt>.ft:not(.lt-slide) img');
        if (dasar && dasar.__siap) daftar.push(dasar);
      }
      /* Lapisan 3D harus tampil serempak. Dengan 'async' browser boleh mengecat layar sebelum semua gambar terbaca, lalu menempelkannya
         satu per satu dari belakang: di HP terlihat sebagai kedipan adegan yang salah. */
      if (sec.classList.contains('tiga-d')) sec.querySelectorAll('.hs img,.lt img').forEach(function (i) { i.decoding = 'sync'; });
      /* foto latar sampul dan halaman pertama ikut ditunggu, supaya tidak menyusul belakangan */
      var latarAwal = edit || !(sec === S.sampul || sec === S.hal1) ? [] : Array.from(sec.querySelectorAll('.lt>.ft:not(.lt-slide) img')).filter(function (i) { return !i.__siap; });
      if (!daftar.length && !latarAwal.length || edit) return lanjut();
      var sampul = sec === S.sampul, waktu, aktif = true, tIsi, beriTahu;
      sec.__lapisanSiap = new Promise(function (ok) { beriTahu = ok; });
      var tunggu = daftar.map(function (i) { return i.__siap; }).concat(latarAwal.map(siapFoto));
      // Pembuka langsung tidak punya jeda transisi untuk menyiapkan adegan berikutnya.
      // Hanya tunggu tugas yang sudah masuk antrean, paralel dengan sampul.
      if (sampul && S.d.tema.buka === 'langsung' && sec.classList.contains('tiga-d')) {
        var dekat = Array.from(root.querySelectorAll('.bag.tiga-d:not(.b-sampul) .hs:not([hidden]) img'))
          .filter(function (i) { return i.__siap; }).slice(0,18);
        if (dekat.length) tunggu.push(new Promise(function (ok) {
          tIsi = setTimeout(ok, 2250);
          Promise.all(dekat.map(function (i) { return i.__siap; })).then(ok,ok);
        }));
      }
      sec.classList.add('menyiapkan-lapis');
      function buka() {
        if (!aktif) return;
        aktif = false; clearTimeout(waktu); clearTimeout(tIsi); beriTahu(); sec.classList.remove('menyiapkan-lapis');
        if (selesaiSesi || !sec.isConnected || (sampul && S.terbuka)) return;
        pasLayar(); lanjut();
      }
      waktu = setTimeout(buka, sampul ? 3200 : sec.classList.contains('tiga-d') ? 12000 : 1800);
      S.lepas.push(function () { aktif = false; clearTimeout(waktu); clearTimeout(tIsi); beriTahu(); });
      Promise.all(tunggu).then(buka,buka);
    }
    /* Tulisan disiapkan saat itu juga (keadaan awal animasi masuk terpasang sebelum layar dicat), gambar menunggu berkasnya siap. */
    function hidupkan(sec) { if (sec.__hidup) return; sec.__hidup = true; mulaiTulisan(sec); siapLapisan(sec, function () { mulaiIsi(sec); }); }
    /* Halaman pertama ada di balik sampul. Dulu isinya terlihat utuh selama sampul memudar, lalu hilang dan masuk lagi: tampak seperti kilatan.
       Sekarang keadaan awalnya dipasang sejak sampul mulai dibuka, dan gerak masuknya menunggu sampai sampul benar-benar menyingkir. */
    function tahan(sec, f) { if (S.tahan && sec === S.hal1) S.tahan.push(f); else f(); }
    function siapHal1() { if (S.hal1 || edit) return; S.hal1 = root.querySelector('.bag:not(.b-sampul)'); if (!S.hal1) return; S.tahan = []; hidupkan(S.hal1); }
    /* Halaman pertama yang 3D disiapkan di balik sampul selagi tamu masih membaca sampulnya. Bila tamu menekan Buka sebelum siap,
       sampul menahan diri sampai semua lapisannya terpasang (paling lama 7 detik), jadi tidak pernah membuka ke layar kosong. */
    function hal1Tiga() { var h = root.querySelector('.bag:not(.b-sampul)'); return h && h.classList.contains('tiga-d') ? h : null; }
    function hangatkanHal1() {
      if (edit || o.diam || S.terbuka || S.hal1 || !hal1Tiga()) return; var t = setTimeout(function () { if (selesaiSesi || S.terbuka || S.hal1) return; siapHal1(); siapBuka(); }, 400);
      S.lepas.push(function () { clearTimeout(t); S.hal1 = null; S.tahan = null; });
    }
    function siapBuka() {
      var h = S.hal1; if (!h || !h.classList.contains('tiga-d') || !h.__lapisanSiap || h.__terlukis) return null;
      h.__janjiLukis = h.__janjiLukis || h.__lapisanSiap.then(function () { return new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () { h.__terlukis = true; ok(); }, 180); }); }); }); });
      return new Promise(function (ok) { var t = setTimeout(ok, 7000); h.__janjiLukis.then(function () { clearTimeout(t); ok(); }); S.lepas.push(function () { clearTimeout(t); }); });
    }
    function lepasHal1() { var L = S.tahan; if (!L) return; S.tahan = null; adegan.forEach(function (a) { if (a.sec === S.hal1) { a.t = null; a.kn = null; } }); L.forEach(function (f) { if (!selesaiSesi) f(); }); }
    function lihatMasuk(sec, e, f, op) { tahan(sec, function () { S.lepas.push(M.inView(e, f, op)); }); }
    function praSembunyi(sec) {
      var J = urutOn(sec.__b) ? Gerak.jadwal(sec.__b) : {}; sec.querySelectorAll('.hs').forEach(function (e) { if (J['h:' + e.__h.id] !== undefined) e.__m.style.opacity = '0'; });
      sec.querySelectorAll('[data-k]').forEach(function (e) { var m = (e.__h || {}).masuk; if (J['k:' + e.dataset.k] !== undefined || m && !(m.w === 'gulir' && bisa3) && sahMasuk(m.p)) e.style.opacity = '0'; });
    }
    function mulaiIsi(sec) {
      kamera(sec); if (!M || !M.inView) return;
      hidupkanBlok(sec); hidupkanHiasan(sec);
      var z = sec.querySelector('[data-zoom] img'); if (z && gs && window.ScrollTrigger && !tenang && !ringan) gs.fromTo(z, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { scroller: S.gul || window, trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true } });
      var pr = sec.querySelector('[data-paralaks]'); if (pr && !tenang && !ringan) S.lepas.push(M.scroll(M.animate(pr, { y: ['-9%', '9%'] }, { ease: 'linear' }), wadah({ target: sec, offset: ['start end', 'end start'] })));
      var gr = sec.querySelector('[data-garis]'); if (gr && gs && window.ScrollTrigger && !tenang) gs.fromTo(gr, { '--gt': 0 }, { '--gt': 1, ease: 'none', scrollTrigger: { scroller: S.gul || window, trigger: gr, start: 'top 75%', end: 'bottom 60%', scrub: .4 } });
    }
    function mulaiTulisan(sec) {
      if (!M || !M.inView) return; praSembunyi(sec); var b = sec.__b, dasar = S.d.tema.anim || {}, a = Object.assign({}, dasar, b.anim || {}), d = angka(a.d, .3, 4, 1), k = angka(a.kuat, .2, 2, 1), kiri = 0;
      if (a.foto === undefined) a.foto = 'naik'; if (a.teks === undefined) a.teks = 'pudar';
      sec.querySelectorAll('[data-an]').forEach(function (e) {
        if (diatur(e)) return; var j = e.dataset.an, cara = j === 'foto' ? a.foto : j === 'teks' ? a.teks : (a.teks || a.foto ? 'pudar' : ''); if (!cara) return; if (tenang) { cara = 'pudar'; }
        if (j === 'foto' && !MASUK[cara]) return; var sib = e.parentNode ? Array.prototype.indexOf.call(e.parentNode.children, e) : 0, tunda = j === 'foto' ? (sib % 3) * .12 : 0;
        e.style.opacity = '0';
        lihatMasuk(sec, e, function () {
          try { if (tenang) mainkan(e, cara, { opacity: [0, 1] }, { duration: .4 }); else if (j === 'foto') mainkan(e, cara, MASUK[cara](k), { duration: d, delay: tunda, ease: ease }); else if (j === 'teks') gerakTeks(e, cara, d, 0); else mainkan(e, cara, { opacity: [0, 1], y: [26 * k, 0] }, { duration: d * .9, delay: Math.min(.3, sib * .05), ease: ease }); } catch (x) { e.style.opacity = ''; e.style.clipPath = ''; }
          if (a.ulang) return function () { e.style.opacity = '0'; };
        }, { amount: .12, margin: '0px 0px -6% 0px' });
      });
    }
    /* isi bawaan yang animasi masuknya diatur sendiri oleh pengguna */
    function urutOn(b) { return !!(b && b.urut && b.urut.on); }
    function diatur(e) { var k = e.closest('[data-k]'), b = (e.closest('.bag') || {}).__b; return !!(k && ((k.__h && (k.__h.masuk && k.__h.masuk.p || k.__h.m3 && k.__h.m3.p && jalur3(b))) || (urutOn(b) && Gerak.jadwal(b)['k:' + k.dataset.k] !== undefined))); }
    function mainMasuk(e, tx, m, mulai) { var d = angka(m.d, .2, 6, 1), j = Math.max(0, (mulai === undefined ? angka(m.j, 0, 60, 0) : mulai) - mundur), t = /^tx-(kata|huruf|baris|tulis)$/.exec(m.p); if (t && tx && !tx.__lk) { e.style.opacity = ''; return gerakTeks(tx, t[1], d, j); } if (t) return mainkan(e, '', MASUK.naik(1), { duration: d, delay: j, ease: ease }); mainkan(e, m.p, MASUK[m.p](angka(m.k, .2, 2, 1)), { duration: d, delay: j, ease: ease }); }
    function sahMasuk(p) { return !!MASUK[p] || /^tx-(kata|huruf|baris|tulis)$/.test(p || ''); }
    /* semua anggota urutan dimulai dari satu saat yang sama, lalu masing-masing menunggu gilirannya */
    function hidupkanUrut(sec, paksa) {
      if (!M || (tenang && !paksa) || !urutOn(sec.__b)) return; var J = Gerak.jadwal(sec.__b), L = [];
      sec.querySelectorAll('.hs').forEach(function (e) { var j = J['h:' + e.__h.id]; if (j !== undefined && lolos(e, saring)) L.push({ e: e.__m, tx: e.__tx, m: e.__h.masuk || {}, j: j }); }); sec.querySelectorAll('[data-k]').forEach(function (e) { var j = J['k:' + e.dataset.k]; if (j !== undefined && lolos(e, saring)) L.push({ e: e, tx: e.matches('.jd,.tx,.kecil,.tgl,.cat') ? e : e.querySelector('.jd,.tx'), m: (e.__h || {}).masuk || {}, j: j }); });
      var hilang = function () { L.forEach(function (x) { x.e.style.opacity = '0'; }); }, jl = function () { L.forEach(function (x) { mainMasuk(x.e, x.tx, sahMasuk(x.m.p) ? x.m : { p: 'pudar', d: x.m.d }, x.j); if (/^tx-/.test(x.m.p || '') && x.j - mundur > .02 && x.tx) { x.e.style.opacity = '0'; setTimeout(function () { x.e.style.opacity = ''; }, (x.j - mundur) * 1000); } }); if (sec.__b.urut.ulang) return hilang; };
      hilang(); if (paksa) jl(); else lihatMasuk(sec, sec, jl, { margin: '0px 0px -30% 0px' });
    }
    function hidupkanBlok(sec, paksa) {
      hidupkanUrut(sec, paksa); if (!M) return; var J = urutOn(sec.__b) ? Gerak.jadwal(sec.__b) : {}; sec.querySelectorAll('[data-k]').forEach(function (e) {
        var m = (e.__h || {}).masuk; if (!lolos(e, saring) || J['k:' + e.dataset.k] !== undefined || !m || (m.w === 'gulir' && bisa3) || !sahMasuk(m.p) || (tenang && !paksa)) return; var tx = e.matches('.jd,.tx,.kecil,.tgl,.cat') ? e : e.querySelector('.jd,.tx'), jl = function () { mainMasuk(e, tx, m); if (m.ulang) return function () { e.style.opacity = '0'; }; };
        if (paksa) jl(); else { e.style.opacity = '0'; lihatMasuk(sec, e, jl, { amount: .05 }); }
      });
    }
    function hidupkanHiasan(sec, paksa) {
      var J = urutOn(sec.__b) ? Gerak.jadwal(sec.__b) : {};
      sec.querySelectorAll('.hs').forEach(function (e) {
        var h = e.__h, m = h.masuk || {}, g = h.gulir || {}; if (!M || !lolos(e, saring)) return;
        if (sahMasuk(m.p) && m.w !== 'gulir' && J['h:' + h.id] === undefined && !(tenang && !paksa)) { e.__m.style.opacity = '0'; var jl = function () { mainMasuk(e.__m, e.__tx, m); if (m.ulang) return function () { e.__m.style.opacity = '0'; }; }; if (paksa) jl(); else lihatMasuk(sec, e, jl, { amount: .05 }); }
        if (g.p && !tenang && !ringan && !paksa) { var k = angka(g.k, .2, 3, 1), kf = { naik: { y: [70 * k, -70 * k] }, turun: { y: [-70 * k, 70 * k] }, samping: { x: [-50 * k, 50 * k] }, putar: { rotate: [-40 * k, 40 * k] } }[g.p]; if (kf) S.lepas.push(M.scroll(M.animate(e.__g, kf, { ease: 'linear' }), wadah({ target: sec, offset: ['start end', 'end start'] }))); }
      });
    }
    /* sampul: kelompok isi muncul lembut bergantian. Isi yang waktunya diatur sendiri tidak ikut kelompoknya. b.anim.awal = 'tanpa' → langsung tampil */
    function masukSampul(s) {
      if (!M || ((s.__b.anim || {}).awal === 'tanpa')) return; var J = [], n = 0; s.querySelectorAll('.sa,.amp,.sbk,.sb').forEach(function (e, i) { var K = Array.from(e.querySelectorAll('[data-k]')).concat(e.dataset.k ? [e] : []); if (!saring && !K.some(diatur)) return J.push([e, i]); K.forEach(function (k) { if (!diatur(k) && lolos(k, saring)) J.push([k, i]); }); });
      J.forEach(function (x) { mainkan(x[0], '', { opacity: [0, 1], y: [24, 0] }, { duration: 1, delay: .15 + (saring ? 0 : x[1]) * .18, ease: ease }); });
    }
    /* editor: putar ulang animasi satu bagian */
    S.putar = function (id, w) { w = w || {}; saring = w.hanya || null; mundur = w.mundur || 0; try { putar1(id, w); } finally { saring = null; mundur = 0; } };
    function putar1(id, w) { var sec = root.querySelector('.bag[data-id="' + id + '"]'); if (!sec || !M) return; var a = Object.assign({}, S.d.tema.anim, sec.__b.anim), d = angka(a.d, .3, 4, 1), k = angka(a.kuat, .2, 2, 1); sec.querySelectorAll('[data-an]').forEach(function (e, i) { if (diatur(e) || !lolos(e, saring)) return; var j = e.dataset.an; if (j === 'foto') { if (MASUK[a.foto]) mainkan(e, '', MASUK[a.foto](k), { duration: d, delay: (i % 4) * .1, ease: ease }); } else if (j === 'teks') { if (a.teks) gerakTeks(e, a.teks, d, 0); } else if (a.teks) mainkan(e, '', { opacity: [0, 1], y: [26 * k, 0] }, { duration: d, delay: Math.min(.4, i * .06), ease: ease }); }); if (sec.__b.tipe === 'sampul') masukSampul(sec); hidupkanBlok(sec, true); hidupkanHiasan(sec, true); kamera(sec, true); if (w.lama) adegan.forEach(function (a) { if (a.sec !== sec || a.jl) return; a.sampai = performance.now() + w.lama * 1000; a.uji = { akhir: w.akhir }; a.t = performance.now(); }); }
    S.pantauLuar = function () {
      if (selesaiSesi || !window.IntersectionObserver || pantauBagian) return;
      var io = pantauBagian = new IntersectionObserver(function (r) {
        if (selesaiSesi || io !== pantauBagian) return;
        r.forEach(function (x) {
          if (!x.target.isConnected) return;
          x.target.classList.toggle('luar', !x.isIntersecting);
          mainVideo(x.target, x.isIntersecting);
          x.target.querySelectorAll('.lot').forEach(function (l) {
            if (l.__a) l.__a[x.isIntersecting && !tenang ? 'play' : 'pause']();
          });
        });
      }, { rootMargin: '120px' });
      root.querySelectorAll('.bag').forEach(function (s) { io.observe(s); });
    };

    /* ---------- partikel */
    function partikel() {
      var jn = S.d.tema.partikel; if (!jn || tenang || ringan) return; var c = el('canvas', 'ptk'), x = c.getContext('2d'), P = [], w, h, hidup = true, dpr = Math.min(2, window.devicePixelRatio || 1), k = W(), wr = jn === 'kelopak' ? [k.aksen, Ornamen.campur(warna(k.aksen, '#B5656B'), '#ffffff', .4), Ornamen.campur(warna(k.aksen, '#B5656B'), '#ffffff', .65)] : jn === 'daun' ? [k.utama, k.aksen] : jn === 'salju' ? ['#FFFFFF'] : [k.aksen, '#FFF3CC']; c.setAttribute('aria-hidden', 'true'); root.appendChild(c);
      var uk = function () { w = root.clientWidth; h = window.innerHeight; c.width = w * dpr; c.height = h * dpr; }, acak = Math.random; uk(); var jatuh = jn === 'kelopak' || jn === 'daun' || jn === 'salju', n = jatuh ? 16 : 26; for (var i = 0; i < n; i++) P.push({ x: acak() * w, y: acak() * h, s: jatuh ? (jn === 'salju' ? 1.5 + acak() * 2.5 : 5 + acak() * 7) : .7 + acak() * 1.9, v: .25 + acak() * .55, a: acak() * 6.3, r: (acak() - .5) * .03, w: wr[i % wr.length], f: acak() * 6.3 });
      var t0 = 0, raf; function lukis(t) { raf = requestAnimationFrame(lukis); if (!hidup || t - t0 < 30) return; var dt = Math.min(3, (t - t0) / 16.7); t0 = t; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); P.forEach(function (p) { p.f += .018 * dt; if (jatuh) { p.y += p.v * 1.5 * dt; p.x += Math.sin(p.f) * .6 * dt; p.a += p.r * dt; if (p.y > h + 14) { p.y = -14; p.x = acak() * w; } } else if (jn === 'kunang') { p.x += Math.cos(p.f * .7) * .4 * dt; p.y += Math.sin(p.f * .9) * .4 * dt; } x.globalAlpha = jatuh ? .75 : .15 + .75 * Math.abs(Math.sin(p.f)); x.fillStyle = p.w; if (jn === 'kelopak' || jn === 'daun') { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, .55 + .45 * Math.abs(Math.sin(p.f))); x.beginPath(); x.moveTo(0, -p.s); x.bezierCurveTo(p.s, -p.s * .6, p.s * .8, p.s * .7, 0, p.s); x.bezierCurveTo(-p.s * .8, p.s * .7, -p.s, -p.s * .6, 0, -p.s); x.fill(); x.restore(); } else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.3); x.fill(); } }); }
      raf = requestAnimationFrame(lukis); var vis = function () { hidup = !document.hidden; }; document.addEventListener('visibilitychange', vis); window.addEventListener('resize', uk); S.lepas.push(function () { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); window.removeEventListener('resize', uk); c.remove(); });
    }

    /* ---------- musik: dimulai dari ketukan "Buka Undangan" karena browser memblokir suara otomatis */
    var au = null, siap = null, mau = false, tm = null, naik = null;
    function urlMusik() { var a = (S.d.musik || {}).aset || '', b = /^bawaan:([a-z]+)$/.exec(a); if (b) return Promise.resolve(KONFIG.AKAR + 'musik/' + b[1] + '.mp3'); return Media.urai(a) ? Media.muat(a) : null; }
    S.siapkanMusik = function () { if (selesaiSesi) return; if (!siap && (S.d.musik || {}).aset && !o.edit) { siap = urlMusik(); if (siap) siap.catch(function () { siap = null; }); } };
    S.mulaiMusik = function () {
      var ms = S.d.musik || {}; if (selesaiSesi || au || !ms.aset || o.senyap || (!Media.urai(ms.aset) && !/^bawaan:/.test(ms.aset))) return; au = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); au.loop = true; au.play().catch(function () { }); mau = true;
      tm = tombol('mus', '', 'putar', function () { S.jeda(mau); }); tm.setAttribute('aria-label', 'Hentikan musik'); root.appendChild(tm); S.siapkanMusik(); if (!siap) return;
      var audio = au, mul = angka(ms.mulai, 0, 600, 0);
      function metadata() { if (mul && mul < audio.duration) audio.currentTime = mul; }
      function jeda() { audio.pause(); }
      function visibilitas() {
        if (selesaiSesi || document.hidden) jeda();
        else if (mau) audio.play().catch(function () {});
      }
      siap.then(function (u) {
        if (selesaiSesi || au !== audio) return;
        audio.addEventListener('loadedmetadata',metadata,{once:true});
        audio.src = u; audio.load();
        if (mau && !document.hidden) putarNaik();
      }).catch(function () { if (!selesaiSesi && tm) tm.hidden = true; });
      document.addEventListener('visibilitychange',visibilitas);
      window.addEventListener('pagehide',jeda);
      S.lepas.push(function () {
        document.removeEventListener('visibilitychange',visibilitas);
        window.removeEventListener('pagehide',jeda);
        audio.removeEventListener('loadedmetadata',metadata);
        clearInterval(naik); mau = false; au = null; siap = null;
        if (tm) { tm.remove(); tm = null; }
        audio.pause(); audio.removeAttribute('src'); audio.load();
      });
    };
    function putarNaik() { var v = angka((S.d.musik || {}).volume, 0, 1, .6), t0 = Date.now(); clearInterval(naik); try { au.volume = 0; } catch (e) { } au.play().then(status, function () { mau = false; status(); }); naik = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / 2000); au.volume = v * k; if (k === 1) clearInterval(naik); }, 60); }
    function status() { if (!selesaiSesi && tm) { tm.classList.toggle('diam', !mau); tm.setAttribute('aria-label', mau ? 'Hentikan musik' : 'Putar musik'); tm.replaceChild(ikon(mau ? 'putar' : 'senyap'), tm.firstChild); } }
    S.jeda = function (diam) { if (!au) return; mau = !diam; clearInterval(naik); if (mau) { au.volume = angka((S.d.musik || {}).volume, 0, 1, .6); au.play().catch(function () { }); } else au.pause(); status(); };

    /* ---------- membuka undangan */
    /* iPhone hanya memberi data kemiringan setelah tamu mengizinkan, dan izinnya hanya boleh diminta saat layar ditekan */
    function izinMiring() { var D = window.DeviceOrientationEvent; if (tenang || ringan || !D || !D.requestPermission || !S.d.bagian.some(function (b) { return kam3(b) && b.kam.iph === 1 && b.kam.miring !== 0 && !b.sembunyi; })) return; try { D.requestPermission().catch(function () { }); } catch (e) { } }
    /* v2.10.0: tiap gambar bergerak menurut perannya. Yang digerakkan lapisan dalam (.hs-g), jadi letak, putaran, dan kamera 3D dari editor tidak tersentuh */
    /* Kartu dan tutup amplop bisa berada di wadah berbeda (belakang tulisan / depan tulisan). z-index hanya berlaku di dalam wadahnya sendiri,
       jadi kartu tidak pernah bisa lewat di depan tutup yang sudah terbuka. Selama sampul dibuka semua lapisan disatukan dengan urutan yang persis sama. */
    function satukanLapis(s, L) {
      if (s.classList.contains('jalur3') || s.classList.contains('berlapis')) return; var W = L.filter(function (e) { return /^(tutup|kartu)$/.test(e.__h.peran.p); }).map(function (e) { return e.parentNode; }); if (!W.some(function (w) { return w !== W[0]; })) return;
      var w0 = s.__papan || s, isi = w0.querySelector(':scope > .isi'), urut = function (w, dasar) { if (w) Array.from(w.children).map(function (e, i) { return { e: e, z: parseInt(e.style.zIndex, 10) || 0, i: i }; }).sort(function (a, b) { return a.z - b.z || a.i - b.i; }).forEach(function (x, i) { x.e.style.zIndex = dasar + i; }); };
      urut(w0.querySelector(':scope > .hz:not(.dpn)'), 100); if (isi) isi.style.zIndex = 1000; urut(w0.querySelector(':scope > .hz.dpn'), 2000); s.classList.add('satu-lapis');
    }
    /* ajakan berdenyut berhenti dengan halus di ukuran aslinya, tidak membeku atau meloncat di tengah denyut */
    function tenangkan(e) { if (!e.classList.contains('ajak-b')) return; var k = parseFloat(getComputedStyle(e).scale) || 1; e.classList.remove('ajak-b'); if (e.animate && Math.abs(k - 1) > .002) try { e.animate([{ scale: String(k) }, { scale: '1' }], { duration: 180, easing: 'ease-out' }); } catch (x) { } }
    function bukaPeran(s, tl) {
      var b = s.__b, c = b.bukaan && typeof b.bukaan === 'object' ? b.bukaan : {}, H = Array.from(s.querySelectorAll('.hs')).filter(function (e) { return !e.hidden && e.style.visibility !== 'hidden'; }), L = H.filter(function (e) { var p = (e.__h.peran || {}).p; return p && PERAN.some(function (x) { return x[0] === p; }); }), habis = 0, pintu = null, isi = s.querySelector(':scope > .isi, :scope > .papan-hp > .isi'), lt = s.querySelector(':scope > .lt-w'); if (!L.length) return false; satukanLapis(s, L); H.forEach(function (e) { tenangkan(e.__g); });
      if (c.isi !== 'akhir') { var tx = H.filter(function (e) { return e.__h.aset === 'teks' && L.indexOf(e) < 0; }).map(function (e) { return e.__g; }); tl.to((isi ? [isi] : []).concat(tx), { opacity: 0, duration: .45 }, 0); }
      L.forEach(function (e) {
        var q = e.__h.peran, D = PERAN.filter(function (x) { return x[0] === q.p; })[0], j = angka(q.j === '' ? undefined : q.j, 0, 10, D[2]), d = angka(q.d === '' ? undefined : q.d, .2, 6, D[3]), g = e.__g, a = null, p = q.p; habis = Math.max(habis, j + d);
        if (p === 'pintu-kiri' || p === 'pintu-kanan') { var kr = p === 'pintu-kiri'; gs.set(g, { filter: 'brightness(1)', transformPerspective: 900, transformOrigin: kr ? '0% 50%' : '100% 50%' }); a = { rotateY: kr ? 86 : -86, ease: 'power2.inOut' }; tl.to(g, { filter: 'brightness(.72)', duration: d, ease: 'power1.in' }, j); }
        else if (p === 'tirai-kiri' || p === 'tirai-kanan') { var ki = p === 'tirai-kiri'; gs.set(g, { transformOrigin: ki ? '0% 0%' : '100% 0%' }); a = { scaleX: .2, xPercent: ki ? -12 : 12, skewX: ki ? 4 : -4, ease: 'power2.inOut' }; }
        else if (p === 'geser-kiri' || p === 'geser-kanan') a = { x: (p === 'geser-kiri' ? -1 : 1) * (s.__papan || s).clientWidth * 1.05, ease: 'power2.inOut' };
        else if (p === 'atas' || p === 'bawah') a = { y: (p === 'atas' ? -1 : 1) * (s.__papan || s).clientHeight, ease: 'power2.in' };
        else if (p === 'segel') { tl.to(g, { scale: 1.2, duration: d * .35, ease: 'power2.out' }, j).to(g, { scale: .5, rotate: 38, y: (s.__papan || s).clientHeight * .12, opacity: 0, duration: d * .65, ease: 'power2.in' }, j + d * .35); }
        else if (p === 'tutup') { gs.set(g, { transformPerspective: 1100, transformOrigin: '50% 0%' }); a = { rotateX: 178, ease: 'power2.inOut' }; tl.set(e, { zIndex: function () { var z = L.filter(function (y) { return y.__h.peran.p === 'kartu'; }).map(function (y) { return parseInt(getComputedStyle(y).zIndex, 10); }).filter(isFinite); return z.length ? Math.min.apply(0, z) - 1 : -1; } }, j + d * .52); }
        else if (p === 'kartu') a = { y: function () { return -Math.min((s.__papan || s).clientHeight * .24, (s.__papan || s).clientWidth * .42); }, ease: 'power3.out' };
        else if (p === 'angkat') { a = { y: -(s.__papan || s).clientHeight * .5, rotate: -15, ease: 'power2.in' }; tl.to(g, { opacity: 0, duration: d * .3 }, j + d * .7); }
        else if (p === 'pita') tl.to(g, { scale: 1.14, duration: d * .3, ease: 'power2.out' }, j).to(g, { scaleX: 1.7, scaleY: .12, opacity: 0, duration: d * .7, ease: 'power2.in' }, j + d * .3);
        else if (p === 'jatuh') { gs.set(g, { transformOrigin: '50% 10%' }); tl.to(g, { rotate: 16, duration: d * .3, ease: 'power2.out' }, j).to(g, { y: (s.__papan || s).clientHeight * .75, rotate: 48, opacity: 0, duration: d * .7, ease: 'power2.in' }, j + d * .3); }
        else if (p === 'buku') { gs.set(g, { filter: 'brightness(1)', transformPerspective: 1500, transformOrigin: '0% 50%' }); a = { rotateY: -168, ease: 'power2.inOut' }; tl.to(g, { filter: 'brightness(.6)', duration: d * .5 }, j); }
        else if (p === 'rol-atas' || p === 'rol-bawah') { var kt = L.filter(function (y) { return y.__h.peran.p === 'gulungan'; })[0]; a = { y: (p === 'rol-atas' ? -1 : 1) * ((kt ? kt.offsetHeight : (s.__papan || s).clientHeight * .5) - e.offsetHeight) / 2, ease: 'power2.inOut' }; }
        else if (p === 'gulungan') tl.fromTo(g, { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: 'power2.inOut' }, j);
        else if (p === 'muncul') tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: d }, j);
        else if (p === 'mekar') a = { scale: 2.4, opacity: 0, ease: 'power2.in' };
        else if (p === 'hilang') a = { opacity: 0, ease: 'power1.out' };
        if (/^(pintu|tirai|geser)/.test(p)) pintu = pintu === null ? j : Math.min(pintu, j); if (a) tl.to(g, Object.assign({ duration: d }, a), j);
      });
      tl.__t0 = c.tembus ? Math.max(0, (pintu === null ? .3 : pintu) - .1) : Math.max(.2, habis - .3); tl.__m = L.reduce(function (n, e) { var D = PERAN.filter(function (x) { return x[0] === e.__h.peran.p; })[0]; return Math.min(n, angka(e.__h.peran.j === '' ? undefined : e.__h.peran.j, 0, 10, D[2])); }, 9); tl.__h = habis;
      if (c.tembus && lt) tl.to(lt, { opacity: 0, duration: .5 }, Math.max(0, (pintu === null ? .3 : pintu) - .1));
      if (c.akhir === 'pudar') tl.to(s, { opacity: 0, duration: .8, ease: 'power1.inOut' }, habis); else if (c.akhir === 'naik') tl.to(s, { yPercent: -100, duration: 1.1, ease: 'power3.inOut' }, habis); else { var U0 = s.getBoundingClientRect(), K = L.filter(function (e) { return /^(pintu|geser|buku|gulungan|kartu)/.test(e.__h.peran.p); }).map(function (e) { return e.getBoundingClientRect(); }).filter(function (q) { return q.width; }), oy = K.length ? ((Math.min.apply(0, K.map(function (q) { return q.top; })) + Math.max.apply(0, K.map(function (q) { return q.bottom; }))) / 2 - U0.top) / U0.height * 100 : 58; var pusat = Math.max(25, Math.min(70, oy));
        gs.set(s, { transformOrigin: '50% ' + (s.__diam && U0.height ? pusat * U0.height / 100 + 'px' : pusat + '%') }); tl.to(s, { scale: 2.8, duration: 1.4, ease: 'power2.in' }, Math.max(.2, habis - .55)).to(s, { opacity: 0, duration: .6, ease: 'power1.in' }, Math.max(.2, habis - .55) + .8); }
      return true;
    }
    /* garis waktu pembuka dibuat sekali. Saat tamu menggeser atau menahan, garis waktu ini ditarik maju-mundur mengikuti jarinya */
    function siapPeran() {
      if (S.tlb) return S.tlb; var s = S.sampul; if (!s || S.d.tema.buka !== 'peran' || !gs || tenang) return null; var tl = gs.timeline({ paused: true }); if (!bukaPeran(s, tl)) { tl.kill(); return null; }
      siapHal1(); tl.eventCallback('onUpdate', function () { if (tl.time() >= tl.__t0) lepasHal1(); }); S.lepas.push(function () { tl.kill(); S.tlb = null; S.hal1 = null; S.tahan = null; }); return S.tlb = tl;
    }
    function pemicu(s) { var L = Array.from(s.querySelectorAll('.hs')).filter(function (e) { var p = (e.__h.peran || {}).p; return p && p !== 'diam' && p !== 'muncul' && !e.hidden; }), K = L.filter(function (e) { return /^(segel|pita|jatuh)$/.test(e.__h.peran.p); }); return { semua: L, utama: K.length ? K : L.filter(function (e) { return !/^(kartu|gulungan)$/.test(e.__h.peran.p); }) }; }
    /* v2.10.1: hanya halaman tamu mandiri. Izin layar penuh tidak boleh menghambat pembukaan. */
    var jariPenuh = null;
    /* Satu percobaan per keluar fullscreen. Tidak menyela isian atau guliran mendatar. */
    function pantauPenuh() {
      if (edit || o.contoh || !o.saatBuka || window.self !== window.top || !document.addEventListener) return;
      var q = new URLSearchParams(window.location.search), html = document.documentElement;
      if (q.has('draf') || q.has('bingkai') || (!html.requestFullscreen && !html.webkitRequestFullscreen)) return;
      var aktif = false, siap = false, awal = null, btn = null, raf = 0;
      function penuh() { return document.fullscreenElement || document.webkitFullscreenElement; }
      function bidang(e) {
        return e && e.closest && e.closest('input,textarea,select,button,a,iframe,video,[contenteditable],.lb,.ucl,.gal,.grs');
      }
      function berubah() {
        var el = penuh();
        if (el === html) { aktif = true; siap = false; awal = null; if (btn) btn.hidden = true; }
        else if (!el && aktif) {
          aktif = false; siap = true; awal = null;
          if (!btn) {
            btn = document.createElement('button'); btn.type = 'button'; btn.className = 'kembali-penuh';
            btn.setAttribute('aria-label', 'Kembali ke layar penuh'); btn.title = 'Layar penuh';
            btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
            btn.onclick = function () { siap = false; mintaLayarPenuh(); };
            root.appendChild(btn);
          }
          btn.hidden = false;
        } else return;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          if (!root.isConnected) return;
          ukur(); pasLayar();
          adegan.forEach(function (a) { a.ukur = 41; a.kn = null; });
        });
      }
      function mulai(e) {
        awal = null;
        if (!siap || penuh() || e.touches.length !== 1 || root.classList.contains('terkunci') ||
            bidang(e.target) || bidang(document.activeElement) && document.activeElement !== btn) return;
        var t = e.touches[0]; awal = { id:t.identifier, x:t.clientX, y:t.clientY };
      }
      function batal() { awal = null; }
      function akhir(e) {
        var a = awal; awal = null;
        if (!a || !siap || e.touches.length || !e.changedTouches.length || document.hidden || penuh()) return;
        var t = e.changedTouches[0], dy = a.y - t.clientY;
        if (t.identifier !== a.id || dy < 48 || dy < Math.abs(t.clientX - a.x) * 1.5) return;
        if (navigator.userActivation && !navigator.userActivation.isActive) return;
        siap = false;
        mintaLayarPenuh();
      }
      var L = [[document,'fullscreenchange',berubah],[document,'webkitfullscreenchange',berubah],
        [root,'touchstart',mulai],[root,'touchcancel',batal],[root,'touchend',akhir],[document,'visibilitychange',batal]];
      L.forEach(function (v) { v[0].addEventListener(v[1], v[2], { passive:true }); });
      S.lepas.push(function () {
        L.forEach(function (v) { v[0].removeEventListener(v[1], v[2]); });
        cancelAnimationFrame(raf); if (btn) btn.remove();
      });
    }
    function mintaLayarPenuh() {
      try {
        if (edit || o.contoh || !o.saatBuka || window.self !== window.top || document.hidden) return;
        var q = new URLSearchParams(window.location.search);
        if (q.has('draf') || q.has('bingkai') || document.fullscreenElement || document.webkitFullscreenElement) return;
        var html = document.documentElement, hasil;
        if (typeof html.requestFullscreen === 'function') {
          if (document.fullscreenEnabled === false) return;
          hasil = html.requestFullscreen({ navigationUI: 'hide' });
        } else if (typeof html.webkitRequestFullscreen === 'function' && document.webkitFullscreenEnabled !== false) {
          hasil = html.webkitRequestFullscreen();
        }
        if (hasil && typeof hasil.catch === 'function') hasil.catch(function () { });
      } catch (e) { /* Tetap buka undangan dalam tampilan biasa. */ }
    }
    /* cara tamu membuka: ketuk bendanya, geser, atau tekan dan tahan. Tombol di bawah tetap bisa dipakai (juga untuk papan ketik dan pembaca layar) */
    S.pasangBuka = function () {
      var s = S.sampul, c = s && s.__b.bukaan || {}, cr = c.cara; if (!s || edit || !/^(ketuk|geser|tahan)$/.test(cr || '')) return; var P = pemicu(s), aw = null, tl = null, bl = null, tmr = 0, batalKlik = false, dl = function (e) { return e.target.closest && e.target.closest('button,a'); };
      s.classList.add('cb-' + cr); if (cr !== 'geser' && !tenang) P.utama.forEach(function (e) { e.__g.classList.add('ajak-b'); });
      var kena = function (e) { return !P.semua.length || P.semua.some(function (x) { var q = x.getBoundingClientRect(); return e.clientX > q.left - 14 && e.clientX < q.right + 14 && e.clientY > q.top - 14 && e.clientY < q.bottom + 14; }); }, siap1 = function () { P.utama.forEach(function (e) { tenangkan(e.__g); }); if (bl) { bl.kill(); bl = null; } return tl = siapPeran(); }, jadi = function () { clearInterval(tmr); aw = null; if (bl) bl.kill(); S.buka(); }, balik = function () { clearInterval(tmr); aw = null; if (tl && !S.terbuka && tl.time() > 0) bl = gs.to(tl, { time: 0, duration: .4, ease: 'power2.out' }); };
      if (cr === 'ketuk') return s.addEventListener('click', function (e) { if (dl(e) || S.terbuka) return; if (kena(e)) S.buka(); else P.utama.forEach(function (x) { x.__g.classList.remove('ajak-b'); void x.offsetWidth; x.__g.classList.add('ajak-b'); }); });
      s.addEventListener('contextmenu', function (e) { e.preventDefault(); }); s.addEventListener('dragstart', function (e) { e.preventDefault(); }); s.addEventListener('click', function (e) { if (batalKlik) { batalKlik = false; e.stopPropagation(); e.preventDefault(); } }, true);
      s.addEventListener('pointerdown', function (e) {
        batalKlik = false; if (S.terbuka || aw || e.button > 0 || (cr === 'tahan' && (dl(e) || !kena(e)))) return; aw = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), f: 0, w: s.clientWidth }; if (cr !== 'tahan') return;
        siap1(); var a0 = performance.now(); clearInterval(tmr);
        tmr = setInterval(function () {
          var f = Math.min(1, (performance.now() - a0) / 850);
          if (tl && !S.terbuka) tl.time(tl.__m + f * Math.min(.9, tl.__h * .35));
          if (f < 1) return;
          /* Timer memulai animasi seperti biasa. Tunggu jari yang sama dilepas untuk meminta izin. */
          if (!S.terbuka) {
            jariPenuh = aw.id;
            window.addEventListener('blur', batalPenuh);
            window.addEventListener('pointerdown', batalPenuh, true);
          }
          jadi();
        }, 16);
      });
      window.addEventListener('pointermove', gerak); window.addEventListener('pointerup', lepas); window.addEventListener('pointercancel', batal); S.lepas.push(function () { if (bl) bl.kill(); clearInterval(tmr); window.removeEventListener('pointermove', gerak); window.removeEventListener('pointerup', lepas); window.removeEventListener('pointercancel', batal); window.removeEventListener('pointerup', S.ulangMusik); });
      function gerak(e) { if (!aw || e.pointerId !== aw.id || cr !== 'geser') return; var j = Math.max(Math.abs(e.clientX - aw.x), Math.abs(e.clientY - aw.y)); if (!aw.on) { if (j < 8) return; aw.on = 1; batalKlik = true; siap1(); } aw.f = Math.min(1, j / (aw.w * .6)); if (tl) tl.time(tl.__m + aw.f * (tl.__h * .72 - tl.__m)); }
      function batalPenuh() {
        jariPenuh = null;
        window.removeEventListener('blur', batalPenuh);
        window.removeEventListener('pointerdown', batalPenuh, true);
      }
      if (cr === 'tahan') S.lepas.push(batalPenuh);
      function lepas(e) {
        if (jariPenuh !== null && e.pointerId === jariPenuh) {
          batalPenuh();
          mintaLayarPenuh();
          return;
        }
        if (!aw || e.pointerId !== aw.id) return; if (cr === 'geser' && aw.on && (aw.f > .3 || (aw.f > .1 && performance.now() - aw.t < 280))) return jadi(); balik(); if (cr === 'geser') setTimeout(function () { batalKlik = false; }, 60); }
      function batal(e) {
        if (e.pointerId === jariPenuh) batalPenuh();
        if (aw && e.pointerId === aw.id) balik();
      }
    };
    S.ulangMusik = function () { if (au && au.paused && !document.hidden) S.jeda(false); };
    // Snapshot sebelum iframe berubah ukuran atau browser meminta fullscreen.
    // Hanya lapisan sampul yang dibekukan. Halaman di belakang tetap responsif.
    function tahanSampul(s) {
      var kotak = s.getBoundingClientRect(), gaya = getComputedStyle(s);
      var salin = [];
      function simpan(e, daftar) {
        if (!e) return;
        var g = getComputedStyle(e);
        daftar.split(' ').forEach(function (k) { salin.push([e,k,g[k]]); });
      }
      if (s.__papan) s.__papan.__beku = true;
      else {
        simpan(s.querySelector('.isi'), 'padding justifyContent height minHeight');
        simpan(s.querySelector('.sb'), 'rowGap');
        simpan(s.querySelector('.sapa'), 'padding');
        simpan(s.querySelector('.nt'), 'fontSize');
        simpan(s.querySelector('.jd.nama'), 'fontSize');
        simpan(s.querySelector('.amp,.sbk'), 'display');
        simpan(s, 'overflowY');
      }
      // Motion bisa memakai WAAPI, JS atau masih menunggu delay. Ambil posisi
      // yang benar-benar terlihat, lalu hentikan hanya animasi masuk milik mesin.
      var masuk = [];
      s.querySelectorAll('*').forEach(function (e) {
        if (!e.__an || !gerakan.has(e.__an)) return;
        simpan(e,'transform opacity filter clipPath');
        masuk.push([e,getComputedStyle(e).transform]);
      });
      masuk.forEach(function (item) {
        // Motion dapat menulis transform terakhir pada frame setelah stop().
        // Gunakan properti terpisah sampai sampul dilepas, termasuk untuk klon tirai.
        var e = item[0], a = e.__an;
        e.style.setProperty('--posisi-masuk',item[1]);
        e.classList.add('masuk-beku');
        gerakan.delete(a); e.__an = null;
        try { a.stop(); } catch (_) {}
      });
      s.__diam = true;
      s.style.setProperty('--lh', kotak.height + 'px');
      s.style.setProperty('--w', gaya.getPropertyValue('--w'));
      s.style.height = 'auto';
      s.style.minHeight = 'var(--tinggi-buka)';
      s.style.bottom = '0';
      s.style.transformOrigin = '50% ' + kotak.height / 2 + 'px';
      s.style.width = s.style.maxWidth = kotak.width + 'px';
      salin.forEach(function (v) { v[0].style[v[1]] = v[2]; });
      s.classList.add('membuka');
    }
    S.buka = function () {
      if (selesaiSesi || S.terbuka) return;
      S.terbuka = true;
      var s = S.sampul;
      if (s) s.classList.remove('menyiapkan-lapis');
      if (s && !edit && s.clientHeight) {
        s.style.setProperty('--tinggi-buka', s.clientHeight + 'px');
        if (s.getBoundingClientRect) tahanSampul(s);
      }
      if (S.tetap) mainVideo(S.tetap,true);
      izinMiring(); S.mulaiMusik(); if (o.saatBuka) o.saatBuka();
      if (o.simulasiHP) {
        var dy = o.simulasiHP();
        if (s && typeof dy === 'number' && isFinite(dy)) {
          s.style.setProperty('--geser-buka',dy+'px');
          s.style.transformOrigin = '50% '+(dy + parseFloat(s.style.getPropertyValue('--tinggi-buka'))/2)+'px';
        }
      }
      try { pantauPenuh(); } catch (e) { /* Fitur opsional. */ }
      if (jariPenuh === null) mintaLayarPenuh();
      var usai = false;
      var selesai = function () {
        if (selesaiSesi || usai) return;
        usai = true;
        if (jaga) clearTimeout(jaga);
        if (s) {
          adegan.slice().forEach(function (a) { if (a.sec === s) buang3(a); });
          if (s.__b) clearInterval(S.tmr['l' + s.__b.id]);
          s.querySelectorAll('*').forEach(function (e) {
            if (e.__an && gerakan.delete(e.__an)) { try { e.__an.stop(); } catch (_) {} }
          });
          lepasMedia(s); if (s.__papan) pantauHP.unobserve(s.__papan); s.remove(); } root.classList.remove('terkunci'); document.documentElement.classList.remove('kunci'); window.scrollTo(0, 0); if (S.gul) { S.gul.scrollTop = 0; S.gul.focus({ preventScroll: true }); } pasLayar(); root.querySelectorAll('.bag').forEach(function (e) { hidupkan(e); }); lepasHal1(); S.pantauLuar(); if (window.ScrollTrigger) window.ScrollTrigger.refresh(); };
      if (!s) return selesai(); s.style.pointerEvents = 'none'; var cara = S.d.tema.buka; if (cara !== 'langsung' || hal1Tiga()) siapHal1(); var jeda = siapBuka(), tambah = jeda ? 7200 : 0, sesudah = function (f) { if (!jeda) return f(); root.classList.add('menunggu-isi'); jeda.then(function () { root.classList.remove('menunggu-isi'); if (!selesaiSesi && !usai && s.isConnected) f(); }); };
      if (cara === 'langsung') return sesudah(selesai); if (!gs || tenang) return sesudah(function () { lepasHal1(); s.style.transition = 'opacity .35s'; s.style.opacity = 0; var pudar = setTimeout(selesai, 360); S.lepas.push(function () { clearTimeout(pudar); }); });
      var siapT = cara === 'peran' ? siapPeran() : null; if (cara === 'peran' && !siapT) cara = 'pudar'; else if (siapT) siapT.eventCallback('onComplete', selesai);
      window.addEventListener('pointerup', S.ulangMusik, { once: true });
      var lama = angka(S.d.tema.bukaD, .4, 3, 1), tl = siapT || gs.timeline({ onComplete: selesai }), jaga = setTimeout(function () { if (!selesaiSesi && !usai && s.isConnected) { tl.kill(); selesai(); } }, 5200 * Math.max(1, lama) + tambah); tl.timeScale(1 / lama); if (jeda) tl.pause(); S.lepas.push(function () { clearTimeout(jaga); if (!siapT) tl.kill(); });
      if (siapT) { clearTimeout(jaga); jaga = setTimeout(function () { if (!selesaiSesi && !usai && s.isConnected) { tl.kill(); selesai(); } }, (tl.duration() * lama + 1.5) * 1000 + tambah); }
      /* belahan kanan tirai/pintu adalah salinan: gambar yang baru termuat selama menunggu disalin juga */
      if (siapT || jeda) sesudah(function () { if (k) { var asal = s.querySelectorAll('img'); k.querySelectorAll('img').forEach(function (i, n) { var x = asal[n]; if (!x) return; if (x.src && i.src !== x.src) i.src = x.src; i.className = x.className; i.style.visibility = x.style.visibility; }); } tl.play(); });
      var amp = s.querySelector('.amp'), segel = s.querySelector('.amp-s'), tb = s.querySelector('.buka'); if (tb && !siapT) tl.to(tb, { opacity: 0, duration: .3 });      // hanya memudar: GSAP menggandakan geseran dari editor bila ikut mengubah ukuran
      /* sampul berhenti di keadaan terakhirnya, supaya kedua belahan tirai dan pintu selalu sama */
      adegan.forEach(function (a) { if (a.sec !== s) return; if (a.io) a.io.disconnect(); a.lihat = false; }); s.classList.add('membuka');
      if (siapT) return; var kapan = cara === 'zoom' ? 1 : cara === 'segel' ? 1.3 : cara === 'amplop' && amp ? 2.3 : .35;      // saat sampul mulai menyingkir, dalam hitungan garis waktu
      var tl1 = setTimeout(function () { if (!selesaiSesi && !usai && tl.call) tl.call(lepasHal1, null, kapan); }, 0); S.lepas.push(function () { clearTimeout(tl1); }); if (cara === 'amplop' && amp) { tl.to(segel, { scale: 1.25, duration: .25, ease: 'power2.out' }).to(segel, { scale: 0, rotate: 50, opacity: 0, duration: .4, ease: 'power2.in' }).to(amp.querySelector('.amp-f'), { rotateX: 180, duration: .7, ease: 'power2.inOut' }).set(amp.querySelector('.amp-f'), { zIndex: 0 }).to(amp.querySelector('.amp-k'), { y: '-58%', duration: .8, ease: 'power3.out' }).to(s, { opacity: 0, scale: 1.12, duration: .7, ease: 'power2.in' }, '-=.15'); }
      else if (cara === 'tirai' || cara === 'pintu') {
        var k = s.cloneNode(true), ak = s.getAnimations ? s.getAnimations({ subtree: true }).filter(function (x) { return x.animationName; }) : []; s.after(k); if (k.getAnimations) k.getAnimations({ subtree: true }).filter(function (x) { return x.animationName; }).forEach(function (x, i) { try { if (ak[i] && ak[i].animationName === x.animationName) x.currentTime = ak[i].currentTime; } catch (e) { } }); var kb = k.querySelector('.buka'); if (kb) tl.to(kb, { opacity: 0, duration: .3 }, 0); k.removeAttribute('data-id'); s.style.clipPath = 'inset(0 50% 0 0)'; k.style.clipPath = 'inset(0 0 0 50%)'; tl.eventCallback('onComplete', function () { k.remove(); selesai(); }); var salinan = setTimeout(function () { k.remove(); }, 5300 * Math.max(1, lama) + tambah); S.lepas.push(function () { clearTimeout(salinan); k.remove(); });
        if (cara === 'tirai') tl.to(s, { xPercent: -52, duration: 1.3, ease: 'power3.inOut' }).to(k, { xPercent: 52, duration: 1.3, ease: 'power3.inOut' }, '<'); else { gs.set([s, k], { transformPerspective: 1100 }); tl.to(s, { rotateY: -100, transformOrigin: '0% 50%', duration: 1.4, ease: 'power2.inOut' }).to(k, { rotateY: 100, transformOrigin: '100% 50%', duration: 1.4, ease: 'power2.inOut' }, '<').to([s, k], { opacity: 0, duration: .4 }, '-=.4'); }
      } else if (cara === 'segel') { var sg = el('div', 'segel-b'); sg.innerHTML = Ornamen.svg('segel', [W().aksen]) + Ornamen.svg('segel', [W().aksen]); s.appendChild(sg); var q = sg.children; q[0].style.clipPath = 'polygon(0 0,54% 0,46% 34%,56% 62%,48% 100%,0 100%)'; q[1].style.clipPath = 'polygon(54% 0,100% 0,100% 100%,48% 100%,56% 62%,46% 34%)'; tl.fromTo(sg, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: .4, ease: 'power3.in' }).to(sg, { x: 4, duration: .05, repeat: 5, yoyo: true }).to(q[0], { x: -90, y: 50, rotate: -36, opacity: 0, duration: .7, ease: 'power2.in' }).to(q[1], { x: 90, y: 50, rotate: 36, opacity: 0, duration: .7, ease: 'power2.in' }, '<').to(s, { opacity: 0, duration: .5 }, '-=.3'); }
      else if (cara === 'samping') tl.to(s, { xPercent: -105, duration: 1.1, ease: 'power3.inOut' });
      else if (cara === 'lingkaran') { var li = { r: 0 }; tl.to(li, { r: 140, duration: 1.4, ease: 'power2.in', onUpdate: function () { var m = 'radial-gradient(circle at 50% 60%,transparent ' + li.r + 'vmax,#000 ' + (li.r + .5) + 'vmax)'; s.style.webkitMaskImage = m; s.style.maskImage = m; } }); }
      else if (cara === 'zoom') tl.to(s, { scale: 2.4, duration: 1.2, ease: 'power2.in' }).to(s, { opacity: 0, duration: .6, ease: 'power1.in' }, '-=.7');
      else if (cara === 'buku') { gs.set(s, { transformPerspective: 1400, transformOrigin: '0% 50%' }); tl.to(s, { rotateY: -110, duration: 1.5, ease: 'power2.inOut' }).to(s, { opacity: 0, duration: .3 }, '-=.35'); }
      else if (cara === 'amplop' || cara === 'naik') tl.to(s, { yPercent: -100, duration: 1.1, ease: 'power3.inOut' }); else tl.to(s, { opacity: 0, scale: 1.08, duration: .9, ease: 'power2.inOut' });
    };
    /* gulir magnet: undangan digulir di wadahnya sendiri, jadi bilah alamat browser tidak naik-turun dan tiap halaman tetap pas */
    function pasangMagnet() {
      var w = document.getElementById('gulung'), H = document.documentElement; if (!w || !w.contains(root) || S.d.tema.magnet === 0) return; S.gul = w; w.tabIndex = -1; H.classList.add('magnet');
      var tk = 0, ketik = function (e) { if (!/^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return; clearTimeout(tk); if (e.type === 'focusin') w.classList.add('lepas'); else tk = setTimeout(function () { w.classList.remove('lepas'); }, 700); }; w.addEventListener('focusin', ketik); w.addEventListener('focusout', ketik);   // papan ketik terbuka: magnet berhenti menarik
      /* usapan pelan & pendek: browser akan menarik layar kembali, jadi kita yang mengantar ke bagian berikut/sebelumnya */
      var u = null, mulaiU = function (e) { var t = e.touches[0]; u = e.touches.length === 1 && !w.classList.contains('lepas') && !root.classList.contains('terkunci') ? { x: t.clientX, y: t.clientY, s: w.scrollTop, j: [[e.timeStamp, t.clientY]] } : null; },
        gerakU = function (e) { if (!u) return; var t = e.touches[0]; u.j.push([e.timeStamp, t.clientY]); if (u.j.length > 5) u.j.shift(); u.dx = t.clientX - u.x; u.dy = t.clientY - u.y; },
        akhirU = function (e) {
          var q = u; u = null; if (!q || !q.dy || w.clientHeight < 481) return; var h = w.clientHeight, d = Math.abs(q.dy), a = q.j[0], z = q.j[q.j.length - 1], v = Math.abs(z[1] - a[1]) / Math.max(1, e.timeStamp - a[0]);
          if (d < h * .1 || d > h * .55 || d < Math.abs(q.dx) * 1.5 || v > .7 || Math.abs(w.scrollTop - q.s) < 20) return;
          var b = [], t = null; root.querySelectorAll('.bag:not(.b-sampul)').forEach(function (x) { var r = x.getBoundingClientRect(), y = Math.round(r.top + w.scrollTop - (parseFloat(getComputedStyle(x).scrollMarginTop) || 0)), y2 = Math.round(r.bottom + w.scrollTop - h); b.push(y); if (y2 > y + 4) b.push(y2); });
          b.forEach(function (y) { if (q.dy < 0 ? y > q.s + 4 && y <= q.s + h + 30 && t === null : y < q.s - 4 && y >= q.s - h - 30) t = y; });      // hanya bila tepi bagian memang sudah terlihat
          if (q.dy > 0 && !b.some(function (y) { return Math.abs(y - q.s) < 5; })) t = null;      // masih di tengah bagian panjang: gulir biasa
          if (t !== null) w.scrollTo({ top: t, behavior: tenang ? 'auto' : 'smooth' });
        };
      w.addEventListener('touchstart', mulaiU, { passive: true }); w.addEventListener('touchmove', gerakU, { passive: true }); w.addEventListener('touchend', akhirU, { passive: true });
      S.copot = function () { clearTimeout(tk); w.removeEventListener('touchstart', mulaiU); w.removeEventListener('touchmove', gerakU); w.removeEventListener('touchend', akhirU); w.removeEventListener('focusin', ketik); w.removeEventListener('focusout', ketik); H.classList.remove('magnet'); w.classList.remove('lepas'); S.gul = null; };
    }
    if (!(window.CSS && CSS.supports && CSS.supports('height', '1svh'))) { var lh = function () { root.style.setProperty('--lh', window.innerHeight + 'px'); }; lh(); window.addEventListener('resize', lh); }
    /* letak khusus tablet/laptop (pr) dipasang di atas letak HP menurut lebar layar; berganti saat layar diputar atau diubah ukurannya */
    function kelasLayar() { var w = window.innerWidth; return window.innerHeight < 500 || w < 600 ? 'hp' : w < 1024 ? 'tab' : 'lap'; }
    function pasangLetak(k) {
      if (S.alat === k) return false; S.alat = k; var ada = false, satu = function (o, L) { if (!o || !o.pr || typeof o.pr !== 'object') return; ada = true; if (!o.__a) { var a = {}; L.forEach(function (n) { a[n] = o[n]; }); if (o.ts) a.uk = o.ts.uk; Object.defineProperty(o, '__a', { value: a }); } var p = o.pr[k] && typeof o.pr[k] === 'object' ? o.pr[k] : {}; L.forEach(function (n) { var v = p[n] !== undefined ? p[n] : o.__a[n]; if (v === undefined) delete o[n]; else o[n] = v; }); if (o.ts) o.ts.uk = p.uk !== undefined ? p.uk : o.__a.uk; };
      S.d.bagian.forEach(function (b) { (b.hiasan || []).forEach(function (h) { satu(h, ['x', 'y', 'dasar', 'lebar', 'rentang', 'rot', 'sembunyi']); }); var B = b.blok && typeof b.blok === 'object' ? b.blok : {}; Object.keys(B).forEach(function (q) { satu(B[q], ['x', 'y', 's', 'r', 'lb', 'sembunyi']); }); }); return ada;
    }
    if (!edit) { pasangLetak(kelasLayar()); var gantiL = function () { if (!pasangLetak(kelasLayar())) return; root.querySelectorAll('.hs').forEach(function (e) { if (!e.closest('.membuka')) gayaHiasan(e, e.__h); }); root.querySelectorAll('[data-k]').forEach(function (e) { if (e.__h && !e.closest('.membuka')) gayaBlok(e, e.__h); }); }; window.addEventListener('resize', gantiL); S.lepasL = function () { window.removeEventListener('resize', gantiL); }; }
    S.mulai = function () { if (!edit) pasangMagnet(); gambar(); if (edit) return S; var ada = !!S.sampul; if (!ada || o.langsung) { S.terbuka = true; if (S.sampul) { if (S.sampul.__papan) pantauHP.unobserve(S.sampul.__papan); lepasMedia(S.sampul); S.sampul.remove(); } root.classList.remove('terkunci'); if (!o.diam) { root.querySelectorAll('.bag').forEach(hidupkan); } S.pantauLuar(); } else { document.documentElement.classList.add('kunci'); var awal = S.sampul;
        mainVideo(awal, true);
        siapLapisan(awal, function () {
          hidupkanBlok(awal, !tenang); hidupkanHiasan(awal, !tenang); kamera(awal); masukSampul(awal); S.pasangBuka(); hangatkanHal1();
        }); } return S; };
    S.paskan = function () { ukur(); pasLayar(); adegan.forEach(function (a) { a.ukur = 41; }); };
    S.gambar = gambar; S.tema = function () { tema(); proporsi(); }; S.akhir = function () {
      if (selesaiSesi) return;
      selesaiSesi = true; root.removeEventListener('load', gambarSiap, true); if (rafFoto) cancelAnimationFrame(rafFoto); S.usai3 = null;
      window.removeEventListener('pointerup', S.ulangMusik);
      if (lh) window.removeEventListener('resize',lh);
      if (!edit && S.sampul) document.documentElement.classList.remove('kunci');
      bersih(); if (ikutiHP) { clearTimeout(cekHP); window.removeEventListener('resize',ukur); window.removeEventListener('focusout',selesaiKetik); } if (S.lepasL) S.lepasL(); if (S.copot) S.copot(); if (document.fonts && document.fonts.removeEventListener) { document.fonts.removeEventListener('loadingdone', pasLayar); document.fonts.removeEventListener('loadingdone', ulangLengkung); } if (ro) ro.disconnect(); if (rafUkur) cancelAnimationFrame(rafUkur); if (au) au.pause(); clearInterval(naik); }; return S;
  }
  return { tampil: tampil, gayaRuas: gayaRuas, MASUK: LABEL_MASUK, TEKS: LABEL_TEKS, ULANG: LABEL_ULANG, GULIR: LABEL_GULIR, BUKA: LABEL_BUKA, PERAN: PERAN, PARTIKEL: LABEL_PARTIKEL, KELUAR: Gerak.KELUAR,
    MASUK3: [['', 'Tanpa'], ['pudar', 'Memudar'], ['naik', 'Naik'], ['turun', 'Turun'], ['geser-kiri', 'Dari kiri'], ['geser-kanan', 'Dari kanan'], ['membesar', 'Membesar'], ['mengecil', 'Mengecil'], ['pantul', 'Memantul'], ['putar', 'Berputar'], ['blur', 'Blur ke jelas'], ['sapu', 'Tersapu']], TEKS3: [['kata', 'Per kata'], ['huruf', 'Per huruf']], GERAK3: [['', 'Diam di tempat'], ['kiri', 'Ke kiri'], ['kanan', 'Ke kanan'], ['atas', 'Ke atas'], ['bawah', 'Ke bawah'], ['besar', 'Membesar'], ['kecil', 'Mengecil'], ['putar', 'Berputar']], tautan: tautan, terang: terang, IKON: IKON };
})();
