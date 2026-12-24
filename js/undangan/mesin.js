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
  var LABEL_BUKA = [['amplop', 'Amplop terbuka'], ['tirai', 'Tirai terbelah'], ['pintu', 'Pintu terbuka'], ['segel', 'Segel pecah'], ['pudar', 'Memudar']];
  var LABEL_PARTIKEL = [['', 'Tanpa'], ['kelopak', 'Kelopak jatuh'], ['bintang', 'Kilau bintang'], ['kunang', 'Kunang-kunang'], ['salju', 'Salju'], ['daun', 'Daun jatuh']];
  var ease = [.22, .8, .3, 1];

  function pecah(e, cara) {
    var t = e.textContent, tiap = [], frag = document.createDocumentFragment();
    if (cara === 'huruf' && (t.length > 60 || /[\u0600-\u06ff]/.test(t) || e.classList.contains('tulis'))) cara = 'kata';
    e.setAttribute('aria-label', t); if (!/^H\d$/.test(e.tagName)) e.setAttribute('role', 'text');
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
    var nav = navigator, hemat = !!(nav.connection && nav.connection.saveData), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ringan = !edit && (o.ringan || hemat || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2 && !!nav.deviceMemory && nav.deviceMemory <= 4));
    if (window.ScrollTrigger && gs) { gs.registerPlugin(window.ScrollTrigger); window.ScrollTrigger.config({ ignoreMobileResize: true }); }
    var label = {}; ((o.jenis && o.jenis.skema) || []).forEach(function (s) { label[s.k] = s.label; });
    var T = function (v) { return U.isi(v, S.d.acara, edit ? label : null).trim(); };
    var W = function () { return S.d.tema.warna; };
    function foto(ref) { ref = String(ref || ''); if (/^acara:/.test(ref)) ref = String(S.d.acara[ref.slice(6)] || ''); if (/^contoh:/.test(ref)) return o.contoh ? ref : ''; return Media.urai(ref) ? ref : ''; }
    /* bingkai foto. Tanpa foto: di editor tampil kotak ajakan, di halaman tamu tidak ditampilkan sama sekali */
    function fotoEl(ref, k, an, lebar, alt) {
      var r = foto(ref), w = el('div', 'ft ' + (k || '')); if (an) w.dataset.an = 'foto';
      if (!r) { if (!edit) return null; w.classList.add('kosong'); w.appendChild(el('span', '', 'Foto')); return w; }
      var i = el('img'); i.alt = alt || ''; i.decoding = 'async'; if (!edit && lebar !== 0) i.loading = 'lazy';
      if (/^contoh:/.test(r)) i.src = Templat.ilustrasi(r.slice(7), S.d.tema.warna); else Media.gambar(i, r, Media.lebar(lebar || 480));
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
    var tKal = function (b) { return T(b.isi.tombol) && (saat() || edit) ? blok('ak', tombol('tb garis', T(b.isi.tombol), 'kalender', function () { if (!edit) kalender(); })) : null; };

    /* ---------- pembuat isi per bagian; null = bagian tidak ditampilkan ke tamu */
    var B = {
      sampul: function (b) {
        var tamu = o.tamu ? o.tamu.nama : edit ? 'Bapak Ahmad & Keluarga' : o.contoh ? 'Bapak Ahmad & Keluarga' : 'Tamu Undangan', v = b.varian, n = el('div', 'nt', tamu), ad = T(b.isi.judul);
        if (o.memuatTamu) n.classList.add('nunggu');
        S.elTamu = n;
        var kartu = el('div', 'sapa', [el('span', 'sp', T(b.isi.sapa) || 'Kepada Yth.'), n]), t = tombol('tb buka', T(b.isi.tombol) || 'Buka Undangan', 'surat', function () { if (!edit) S.buka(); });
        var nm = el('h1', 'jd nama', ad), atas = el('div', 'sa', [T(b.isi.atas) ? el('p', 'kecil', T(b.isi.atas)) : null, nm, T(b.isi.tanggal) ? el('p', 'tgl', T(b.isi.tanggal)) : null]), bawah = el('div', 'sb', [kartu, t, T(b.isi.catatan) ? el('p', 'cat', T(b.isi.catatan)) : null]), tengah = null;
        if (v === 'amplop') { var f = fotoEl(b.isi.foto, 'dlm', 0, 0); tengah = el('div', 'amp', [el('div', 'amp-b'), el('div', 'amp-k', f || [el('span', 'amp-m', ad)]), el('div', 'amp-d'), el('div', 'amp-f'), el('div', 'amp-s')]); tengah.lastChild.innerHTML = Ornamen.svg('segel', [W().aksen]); }
        if (v === 'bingkai') tengah = el('div', 'sbk', fotoEl(b.isi.foto, 'lengkung', 0, 0));
        if (v === 'penuh') { var g = fotoEl(b.isi.foto, '', 0, 0); if (g) { g.className = 'ft penuh'; b.__latar = g; } }
        return [atas, tengah, bawah];
      },
      utama: function (b) {
        var v = b.varian, f = v === 'teks' ? null : fotoEl(b.isi.foto, v === 'bingkai' ? 'lengkung' : v === 'oval' ? 'oval' : 'penuh', v !== 'penuh', 0), h = el('div', 'hr', [T(b.isi.atas) ? p(b.isi.atas, 'kecil') : null, jd(b.isi.judul, 'nama', 'h1'), p(b.isi.sub, 'tgl')]);
        if (v === 'penuh' && f) { b.__latar = f; f.dataset.zoom = 1; return [h]; }
        return v === 'bingkai' ? [f, h] : [h, f];
      },
      pembuka: function (b) { return [blok('ktp', [jd(b.isi.judul), p(b.isi.teks, 'besar'), p(b.isi.sumber, 'sumber')])]; },
      tokoh: function (b) {
        var it = item(b).map(function (x, i) { var ig = String(x.ig || '').replace(/^@/, ''); var n = T(x.nama); if (!n && !edit) return null; var e = el('div', 'org', [fotoEl(x.foto, 'pot', 1, 300, n), jd(x.nama, 'nm', 'h3'), p(x.ket), /^[\w.]{1,30}$/.test(ig) ? blok('ak', tautanEl('tb kecil garis', '@' + ig, 'ig', 'https://instagram.com/' + ig)) : null]); return e; }).filter(Boolean);
        if (!it.length && !edit) return null; var a = []; it.forEach(function (x, i) { if (i && it.length === 2) a.push(el('span', 'dan', '&')); a.push(x); });
        return [kepala(b), p(b.isi.teks), el('div', 'daftar-org', a)];
      },
      hitung: function (b) {
        var m = saat(); if (!m && !edit) return null; var N = ['Hari', 'Jam', 'Menit', 'Detik'], k = N.map(function (n) { return el('div', 'ang', [el('b', '', '0'), el('span', '', n)]); }), w = blok('htg', k), pes = el('p', 'tx selesai'); pes.hidden = true;
        var jalan = function () { if (!m) return; var s = Math.floor((m - Date.now()) / 1000); if (s <= 0) { w.hidden = true; pes.hidden = false; pes.textContent = s > -86400 ? 'Hari bahagia telah tiba' : 'Acara telah berlangsung. Terima kasih atas doa Anda.'; return; } [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach(function (v, i) { var t = String(v), e = k[i].firstChild; if (i) t = ('0' + t).slice(-2); if (e.textContent !== t) e.textContent = t; }); };
        jalan(); clearInterval(S.tmr[b.id]); S.tmr[b.id] = setInterval(jalan, 1000); return [kepala(b), p(b.isi.teks), w, pes, tKal(b)];
      },
      kalender: function (b) {
        var a = S.d.acara.tanggal; if (!U.tanggalSah(a)) return edit ? [kepala(b), p('Isi tanggal acara di tab Data.')] : null; var q = a.split('-').map(Number), aw = (new Date(Date.UTC(q[0], q[1] - 1, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(q[0], q[1], 0)).getUTCDate(), t = el('div', 'kal');
        ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (h) { t.appendChild(el('span', 'h', h)); }); for (var i = 0; i < aw; i++) t.appendChild(el('span')); for (i = 1; i <= n; i++) t.appendChild(el('span', i === q[2] ? 'ini' : '', String(i)));
        t.setAttribute('role', 'img'); t.setAttribute('aria-label', U.tanggal(a)); return [blok('lbr', [kepala(b), t]), tKal(b)];
      },
      cerita: function (b) { var it = item(b).map(function (x) { return T(x.judul) || T(x.ket) ? el('div', 'crt', [fotoEl(x.foto, 'cr', 1, 420, T(x.judul)) && foto(x.foto) ? fotoEl(x.foto, 'cr', 1, 420, T(x.judul)) : null, blok('crt-i', [T(x.waktu) ? el('span', 'wkt', T(x.waktu)) : null, T(x.judul) ? el('h3', 'sj', T(x.judul)) : null, T(x.ket) ? el('p', 'tx', T(x.ket)) : null])]) : null; }).filter(Boolean); if (!it.length && !edit) return null; var g = el('div', 'grs', it); g.dataset.garis = 1; return [kepala(b), g]; },
      susunan: function (b) { var z = S.d.acara.zona || '', it = item(b).map(function (x) { var j = T(x.jam); return T(x.judul) && (j || edit || x.jam === '' || !/\{\{/.test(x.jam || '')) ? blok('ssn', [j ? el('b', 'jm', j + (/^\d{1,2}[:.]\d{2}$/.test(j) && z ? ' ' + z : '')) : null, el('div', '', [el('h3', 'sj', T(x.judul)), T(x.ket) ? el('p', 'tx', T(x.ket)) : null])]) : null; }).filter(Boolean); if (!it.length && !edit) return null; var g = el('div', 'grs', it); g.dataset.garis = 1; return [kepala(b), g]; },
      lokasi: function (b) {
        var z = S.d.acara.zona || '', it = item(b).map(function (x) {
          var tp = T(x.tempat), tg = T(x.tanggal), al = T(x.alamat), mu = T(x.mulai), se = T(x.selesai); if (!tp && !edit) return null; var peta = tautan(T(x.peta)) || (tp ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([tp, al].filter(Boolean).join(', ')) : '');
          return blok('lok', [T(x.judul) ? el('h3', 'sj besar', T(x.judul)) : null, tg ? el('p', 'ltg', tg) : null, mu ? el('p', 'lj', [ikon('jam'), mu + (se ? ' – ' + se : /^\d/.test(mu) ? ' – selesai' : '') + (z ? ' ' + z : '')]) : null, tp ? el('p', 'lp', tp) : null, al ? el('p', 'tx', al) : null, peta ? tautanEl('tb', 'Buka Peta', 'peta', peta) : null]);
        }).filter(Boolean); return it.length || edit ? [kepala(b), p(b.isi.teks), el('div', 'dlok', it)] : null;
      },
      galeri: function (b) {
        var r = (Array.isArray(b.isi.foto) ? b.isi.foto : []).filter(foto); if (!r.length) return edit ? [kepala(b), el('div', 'ajak', 'Tambahkan foto di panel pengaturan')] : null;
        var f = r.map(function (x, i) { var e = fotoEl(x, 'gl', b.varian === 'mozaik' || b.varian === 'kisi', b.varian === 'kisi' ? 220 : 420, 'Foto ' + (i + 1)); if (b.varian !== 'tumpuk') { e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Perbesar foto ' + (i + 1)); e.addEventListener('click', function () { if (!edit) perbesar(r, i); }); e.addEventListener('keydown', function (k) { if (k.key === 'Enter') e.click(); }); } return e; });
        var g = el('div', 'gal n' + Math.min(6, r.length), f); if (b.varian === 'tumpuk') { var w = blok('', [g, r.length > 1 ? tombol('tb garis kecil', 'Foto berikutnya', 'panah', function () { geserKartu(g, 1); }) : null]); tumpuk(g); return [kepala(b), w]; }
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
        var it = item(b).filter(function (x) { return T(x.nomor); }).map(function (x) { return blok('rek', [el('b', 'bk', T(x.bank)), el('span', 'nr', T(x.nomor)), T(x.nama) ? el('span', 'an', 'a.n. ' + T(x.nama)) : null, tombol('tb kecil garis', 'Salin nomor', 'salin', function (e) { salinTeks(T(x.nomor).replace(/[^\dA-Za-z]/g, ''), e.currentTarget); })]); }), al = T(b.isi.alamat);
        if (al) it.push(blok('rek', [el('b', 'bk', 'Kirim kado'), el('span', 'tx', al), tombol('tb kecil garis', 'Salin alamat', 'salin', function (e) { salinTeks(al, e.currentTarget); })])); if (!it.length) return edit ? [kepala(b), p(b.isi.teks), el('div', 'ajak', 'Tambahkan rekening di panel pengaturan')] : null; return [kepala(b), p(b.isi.teks), el('div', 'drek', it)];
      },
      rsvp: function (b) { if (!o.tamu && !edit && !o.contoh) return null; return [kepala(b), p(b.isi.teks), formRsvp(b)]; },
      ucapan: function (b) { return [kepala(b), p(b.isi.teks), boxUcapan(b)]; },
      tanya: function (b) { var it = item(b).filter(function (x) { return T(x.t); }).map(function (x) { var d = el('details', '', [el('summary', '', [el('span', '', T(x.t)), ikon('bawah')]), el('p', 'tx', T(x.j))]); d.dataset.an = 'blok'; return d; }); return it.length || edit ? [kepala(b), el('div', 'tny', it)] : null; },
      penutup: function (b) { var f = b.varian === 'foto' ? fotoEl(b.isi.foto, 'penuh', 0, 480) : null; if (f) { b.__latar = f; f.dataset.zoom = 1; } return [jd(b.isi.judul), p(b.isi.teks), T(b.isi.nama) ? jd(b.isi.nama, 'nama tulis', 'p') : null]; }
    };

    function salinTeks(t, b) { var ok = function () { var s = b.querySelector('span'), a = s.dataset.a || s.textContent; s.dataset.a = a; s.textContent = 'Tersalin'; setTimeout(function () { s.textContent = a; }, 1600); }, cad = function () { var x = el('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); ok(); } catch (e) { } x.remove(); }; if (nav.clipboard) nav.clipboard.writeText(t).then(ok, cad); else cad(); }

    /* ---------- RSVP & ucapan */
    function formRsvp(b) {
      var w = blok('frm'), t = o.tamu || { nama: 'Bapak Ahmad & Keluarga', batas: 3 }, r = t.rsvp, pilih = r ? r.kehadiran : '', n = r && r.jumlah ? r.jumlah : 1;
      function gambar(ubah) {
        w.textContent = '';
        if (r && !ubah) {
          w.appendChild(el('p', 'sj', r.kehadiran === 'HADIR' ? 'Terima kasih, sampai jumpa di acara!' : r.kehadiran === 'TIDAK' ? 'Terima kasih sudah mengabari kami.' : 'Terima kasih, kami tunggu kepastiannya.')); w.appendChild(el('p', 'tx', t.nama + ' · ' + ({ HADIR: 'Hadir, ' + r.jumlah + ' orang', TIDAK: 'Tidak hadir', RAGU: 'Masih ragu' })[r.kehadiran]));
          if (r.kehadiran === 'HADIR' && o.kode) { var q = el('div', 'qr'); w.appendChild(q); w.appendChild(el('p', 'cat', 'Tunjukkan kode ini kepada penerima tamu.')); muatSkrip('vendor/qrcode.js').then(function () { var c = qrcode(0, 'M'); c.addData(o.kode); c.make(); q.innerHTML = c.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }).catch(function () { q.textContent = o.kode; }); }
          if (!o.ditutup) w.appendChild(tombol('tb garis kecil', 'Ubah jawaban', '', function () { gambar(true); })); return;
        }
        if (o.ditutup) { w.appendChild(el('p', 'tx', 'Batas waktu konfirmasi sudah lewat. Silakan hubungi kami langsung.')); return; }
        var pl = el('div', 'pil'), jml = el('div', 'jml'), er = el('p', 'er'), ang = el('b', '', String(n)); er.setAttribute('role', 'alert'); pl.setAttribute('role', 'radiogroup'); pl.setAttribute('aria-label', 'Kehadiran');
        [['HADIR', 'Hadir'], ['TIDAK', 'Tidak hadir'], ['RAGU', 'Masih ragu']].forEach(function (x) { var c = tombol('pl' + (pilih === x[0] ? ' on' : ''), x[1], '', function () { pilih = x[0]; Array.from(pl.children).forEach(function (e) { var y = e === c; e.classList.toggle('on', y); e.setAttribute('aria-checked', y); }); jml.hidden = pilih === 'TIDAK' || t.batas < 2; }); c.setAttribute('role', 'radio'); c.setAttribute('aria-checked', pilih === x[0]); pl.appendChild(c); });
        var ub = function (d) { n = Math.max(1, Math.min(t.batas, n + d)); ang.textContent = n; }, m = tombol('st', '−', '', function () { ub(-1); }), q2 = tombol('st', '+', '', function () { ub(1); }); m.setAttribute('aria-label', 'Kurangi'); q2.setAttribute('aria-label', 'Tambah'); [el('span', '', 'Jumlah orang'), m, ang, q2].forEach(function (x) { jml.appendChild(x); }); jml.hidden = pilih === 'TIDAK' || !pilih || t.batas < 2;
        var kirim = tombol('tb penuh', T(b.isi.tombol) || 'Kirim Konfirmasi', '', function () {
          if (edit) return; er.textContent = ''; if (!pilih) { er.textContent = 'Pilih kehadiran Anda terlebih dahulu.'; return; } if (o.contoh || !o.kirimRsvp) { r = { kehadiran: pilih, jumlah: n }; gambar(); return; }
          kirim.disabled = true; kirim.classList.add('proses'); o.kirimRsvp({ kehadiran: pilih, jumlah: n }).then(function (h) { r = t.rsvp = h; gambar(); }).catch(function (e) { er.textContent = e.message; kirim.disabled = false; kirim.classList.remove('proses'); });
        });
        [el('p', 'nmt', t.nama), pl, jml, er, kirim].forEach(function (x) { w.appendChild(x); });
      }
      gambar(); return w;
    }
    function boxUcapan() {
      var w = blok('ucp'), ls = el('div', 'ucl'), data = o.ucapan || (edit || o.contoh ? [{ nama: 'Ibu Rina', isi: 'Selamat berbahagia, semoga dilancarkan sampai hari H.', waktu: '' }, { nama: 'Budi Santoso', isi: 'Turut bahagia untuk kalian berdua!', waktu: '' }] : []);
      function daftar(d) { ls.textContent = ''; if (!d.length) ls.appendChild(el('p', 'tx', 'Jadilah yang pertama mengirim ucapan.')); d.forEach(function (x) { ls.appendChild(el('div', 'uc', [el('b', '', x.nama), x.waktu ? el('time', '', U.tanggal(x.waktu.slice(0, 10), 'pendek')) : null, el('p', '', x.isi)])); }); }
      if (o.tamu || edit || o.contoh) {
        var ta = el('textarea'), er = el('p', 'er'), rid = null, hit = el('span', 'hit', '0/500'); er.setAttribute('role', 'alert'); ta.maxLength = 500; ta.rows = 3; ta.placeholder = 'Tulis ucapan dan doa Anda'; ta.setAttribute('aria-label', 'Ucapan dan doa'); ta.readOnly = edit; ta.addEventListener('input', function () { hit.textContent = ta.value.length + '/500'; rid = null; });
        var k = tombol('tb penuh', 'Kirim Ucapan', '', function () {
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
      function tutup() { d.remove(); document.removeEventListener('keydown', key); if (lama) lama.focus({ preventScroll: true }); } function key(e) { if (e.key === 'Escape') tutup(); if (e.key === 'ArrowRight') isi(i + 1); if (e.key === 'ArrowLeft') isi(i - 1); }
      var t = tombol('lbt', '', 'tutup', tutup); t.setAttribute('aria-label', 'Tutup'); d.appendChild(g); d.appendChild(t); if (r.length > 1) { var a = tombol('lbp kr', '', 'panahKiri', function () { isi(i - 1); }), b = tombol('lbp kn', '', 'panah', function () { isi(i + 1); }); a.setAttribute('aria-label', 'Sebelumnya'); b.setAttribute('aria-label', 'Berikutnya'); d.appendChild(a); d.appendChild(b); }
      d.addEventListener('click', function (e) { if (e.target === d || e.target === g) tutup(); }); d.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); d.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50 && r.length > 1) isi(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
      document.addEventListener('keydown', key); document.body.appendChild(d); isi(i); t.focus();
    }
    function susunKartu(g) { var n = g.children.length; Array.from(g.children).forEach(function (c, i) { c.style.zIndex = n - i; c.style.opacity = i > 3 ? 0 : 1; c.style.transform = 'translateY(' + i * 10 + 'px) rotate(' + (i ? (i % 2 ? 3.5 : -3.5) * Math.min(i, 2) * .8 : 0) + 'deg) scale(' + (1 - Math.min(i, 4) * .04) + ')'; }); }
    function geserKartu(g, arah) { var c = g.firstElementChild; if (!c || g.dataset.sibuk || g.children.length < 2) return; g.dataset.sibuk = 1; var beres = function () { g.appendChild(c); c.style.transition = ''; delete g.dataset.sibuk; susunKartu(g); }; c.style.transition = 'transform .38s ease, opacity .38s'; c.style.transform = 'translateX(' + arah * 120 + '%) rotate(' + arah * 14 + 'deg)'; c.style.opacity = 0; setTimeout(beres, tenang ? 0 : 380); }
    function tumpuk(g) { susunKartu(g); var x = null, c = null; g.addEventListener('pointerdown', function (e) { if (edit) return; x = e.clientX; c = g.firstElementChild; }); g.addEventListener('pointermove', function (e) { if (x === null || g.dataset.sibuk) return; var d = e.clientX - x; c.style.transition = 'none'; c.style.transform = 'translateX(' + d + 'px) rotate(' + d / 18 + 'deg)'; }); var l = function (e) { if (x === null) return; var d = e.clientX - x; x = null; c.style.transition = ''; if (Math.abs(d) > 60) geserKartu(g, d > 0 ? 1 : -1); else susunKartu(g); }; g.addEventListener('pointerup', l); g.addEventListener('pointercancel', l); }

    /* ---------- latar & hiasan */
    function latar(b) {
      var l = b.latar || {}, w = W(), e = el('div', 'lt-w'), dasar = el('div', 'lt'), j = l.jenis || 'tema', a = warna(l.w1, w.latar), c = warna(l.w2, w.kartu), pola = l.pola && /^[a-z]{3,10}$/.test(l.pola) ? l.pola : '';
      dasar.style.background = j === 'warna' ? a : j === 'gradasi' ? 'linear-gradient(' + angka(l.sudut, 0, 360, 180) + 'deg,' + a + ',' + c + ')' : w.latar;
      if (pola) dasar.appendChild(el('div', 'pola p-' + pola));
      var g = b.__latar; delete b.__latar;
      if (!g && j === 'gambar') g = fotoEl(l.aset, 'penuh', 0, 480);
      if (g) { if (j === 'gambar' && !l.blur0) { g.classList.add('ada-latar'); } var im = g.querySelector('img'); if (im) { im.style.objectPosition = '50% ' + angka(l.posisi, 0, 100, 50) + '%'; if (angka(l.blur, 0, 20, 0) && !ringan) { im.style.filter = 'blur(' + angka(l.blur, 0, 20, 0) + 'px)'; im.style.transform = 'scale(1.1)'; } } if (l.paralaks && !g.dataset.zoom) g.dataset.paralaks = 1; dasar.appendChild(g); }
      var gelap = angka(l.gelap, 0, 90, g && b.tipe !== 'x' ? (g.classList.contains('kosong') ? 0 : 38) : 0); if (g && gelap) { var t = el('div', 'tirai'); t.style.background = b.varian === 'penuh' || b.varian === 'foto' ? 'linear-gradient(180deg,rgba(0,0,0,' + gelap / 260 + '),rgba(0,0,0,' + gelap / 200 + ') 45%,rgba(0,0,0,' + Math.min(.92, gelap / 62) + '))' : 'rgba(0,0,0,' + gelap / 100 + ')'; dasar.appendChild(t); }
      e.appendChild(dasar); e.__foto = !!g && !!g.querySelector('img'); if (/^(sobek|lengkung|gelombang|miring)$/.test(b.tepi || '')) e.classList.add('tp-' + b.tepi); return e;
    }
    /* Satu elemen = satu penggerak: posisi > gulir > masuk > berulang > gambar */
    function hiasan(h) {
      var a = el('div', 'hs'), g = el('div', 'hs-g'), m = el('div', 'hs-m'), u = el('div', 'hs-u'); a.dataset.h = h.id; gayaHiasan(a, h);
      var q = /^orn:([a-z-]{2,30})$/.exec(h.aset || '');
      if (q) u.innerHTML = Ornamen.svg(q[1], h.warna); else if (Media.urai(h.aset)) {
        if (Media.urai(h.aset).f === 'json') { var k = el('div', 'lot'); u.appendChild(k); Promise.all([muatSkrip('vendor/lottie.min.js'), Media.muat(h.aset).then(function (x) { return fetch(x); }).then(function (r) { return r.json(); })]).then(function (r) { if (!k.isConnected) return; k.__a = lottie.loadAnimation({ container: k, renderer: 'svg', loop: true, autoplay: !tenang, animationData: r[1] }); }).catch(function () { }); }
        else { var i = el('img'); i.alt = ''; i.draggable = false; Media.gambar(i, h.aset, Media.lebar(480 * angka(h.lebar, 3, 200, 30) / 100)); u.appendChild(i); }
      }
      var ul = h.ulang || {}; if (/^(ayun|melayang|putar|denyut)$/.test(ul.p || '')) { u.classList.add('u-' + ul.p); u.style.setProperty('--ud', angka(ul.d, 1, 60, 6) + 's'); }
      m.appendChild(u); g.appendChild(m); a.appendChild(g); a.__m = m; a.__g = g; a.__h = h; return a;
    }
    function gayaHiasan(a, h) { var s = a.style; s.left = angka(h.x, -100, 150, 0) + '%'; s.width = angka(h.lebar, 3, 200, 30) + '%'; var y = 'calc(var(--w) * ' + angka(h.y, -100, 900, 0) / 100 + ')'; s.top = h.dasar ? 'auto' : y; s.bottom = h.dasar ? 'calc(var(--w) * ' + (angka(h.y, -100, 900, 0) / 100 - .5) + ')' : 'auto'; s.opacity = angka(h.op, 5, 100, 100) / 100; s.transform = 'rotate(' + angka(h.rot, -360, 360, 0) + 'deg)' + (h.balik ? ' scaleX(-1)' : ''); a.hidden = !!h.sembunyi; }

    function bagian(b, i) {
      if (b.sembunyi && !edit) return null; clearInterval(S.tmr[b.id]);
      b.isi = b.isi || {}; b.hiasan = b.hiasan || []; var isi = B[b.tipe] ? B[b.tipe](b) : null; if (!isi) return null;
      var V = (Templat.DEF[b.tipe].varian.map(function (x) { return x[0]; }).indexOf(b.varian) > -1 ? b.varian : Templat.DEF[b.tipe].varian[0][0]), s = el(b.tipe === 'sampul' ? 'div' : 'section', 'bag b-' + b.tipe + ' v-' + V + (b.sembunyi ? ' tersembunyi' : '')), l = latar(b), g = b.gaya || {}, st = s.style, foto1 = l.__foto; s.dataset.id = b.id;
      if (foto1) { s.classList.add('atas-foto'); st.setProperty('--utama', '#FFFFFF'); st.setProperty('--teks', '#F4F1EA'); }
      if (warna(g.judul)) st.setProperty('--utama', g.judul); if (warna(g.teks)) st.setProperty('--teks', g.teks);
      if (warna(g.aksen)) { st.setProperty('--aksen', g.aksen); st.setProperty('--tb', g.aksen); st.setProperty('--tbt', terang(g.aksen) > 150 ? '#1E1E1E' : '#FFFFFF'); }
      if (g.fontJudul) { st.setProperty('--fj', Font.css(g.fontJudul)); } if (g.fontIsi) { st.setProperty('--fi', Font.css(g.fontIsi)); Font.pakai([g.fontJudul, g.fontIsi]); } else if (g.fontJudul) Font.pakai([g.fontJudul]);
      if (g.skala) st.setProperty('--sk', angka(g.skala, .6, 1.8, 1)); if (g.skalaIsi) st.setProperty('--si', angka(g.skalaIsi, .85, 1.6, 1)); if (g.jarak) st.setProperty('--js', angka(g.jarak, -.05, .4, 0) + 'em'); if (/^(left|right|center)$/.test(g.rata || '')) st.setProperty('--rt', g.rata); if (g.padat) st.setProperty('--pd', angka(g.padat, .3, 2.5, 1));
      s.appendChild(l); var hb = el('div', 'hz'), hd = el('div', 'hz dpn'); (b.hiasan || []).forEach(function (h) { (h.depan ? hd : hb).appendChild(hiasan(h)); }); s.appendChild(hb); s.appendChild(el('div', 'isi', isi)); s.appendChild(hd); s.__b = b; return s;
    }
    S.gayaHiasan = gayaHiasan;

    function tema() {
      var t = S.d.tema, w = t.warna, r = root.style, f = t.font || {}; root.className = 'und bt-' + (/^[a-z]+$/.test(t.bentuk || '') ? t.bentuk : 'lembut') + (edit ? ' edit' : '') + (ringan ? ' ringan' : '') + (terang(warna(w.latar, '#ffffff')) < 110 ? ' gelap' : '') + (S.terbuka || edit ? '' : ' terkunci');
      ['latar', 'utama', 'aksen', 'teks', 'kartu'].forEach(function (k) { var vv = warna(w[k], { latar: '#FFFFFF', utama: '#333333', aksen: '#8A6D3B', teks: '#4A4A4A', kartu: '#F7F7F7' }[k]); r.setProperty('--' + k, vv); r.setProperty('--' + k + '0', vv); });
      var tb = terang(warna(w.latar, '#ffffff')) < 110 ? warna(w.aksen, '#C9A862') : warna(w.utama, '#333333'); r.setProperty('--tb', tb); r.setProperty('--tbt', terang(tb) > 150 ? '#1E1E1E' : '#FFFFFF'); r.setProperty('--tb0', tb); r.setProperty('--tbt0', terang(tb) > 150 ? '#1E1E1E' : '#FFFFFF');
      r.setProperty('--fj', Font.css(f.judul)); r.setProperty('--fi', Font.css(f.isi)); r.setProperty('--ft', Font.css(f.tulis || f.judul)); Font.pakai([f.judul, f.isi, f.tulis]);
    }
    S.judul = '';
    function gambar() {
      bersih(); var a = S.d.acara || (S.d.acara = {}); tema(); root.textContent = ''; var lj = o.jenis && o.jenis.format_judul; S.judul = o.judul || (lj ? U.isi(lj, a) : '');
      S.d.bagian.forEach(function (b, i) { var e = bagian(b, i); if (!e) return; if (b.tipe === 'sampul' && !S.sampul) S.sampul = e; root.appendChild(e); });
      ukur(); pas(); partikel(); if (edit) S.pantauLuar();
    }
    function bersih() { S.lepas.splice(0).forEach(function (f) { try { f(); } catch (e) { } }); Object.keys(S.tmr).forEach(function (k) { clearInterval(S.tmr[k]); }); S.tmr = {}; if (window.ScrollTrigger) window.ScrollTrigger.getAll().forEach(function (t) { t.kill(); }); S.sampul = null; }
    function ukur() { root.style.setProperty('--w', (root.clientWidth || 390) + 'px'); }
    var ro = window.ResizeObserver ? new ResizeObserver(function () { ukur(); pas(); }) : null; if (ro) ro.observe(root);
    /* nama tamu panjang: mengecil sampai muat 3 baris, tidak pernah dipotong */
    function pas() { var e = S.elTamu; if (!e || !e.isConnected) return; var u = 27; e.style.fontSize = u + 'px'; while (u > 14 && e.scrollHeight > u * 1.25 * 3 + 2) { u--; e.style.fontSize = u + 'px'; } }
    S.setTamu = function (t, ucapan, ditutup) { o.memuatTamu = false; o.tamu = t; o.ucapan = ucapan; o.ditutup = ditutup; if (S.elTamu) { S.elTamu.textContent = t ? t.nama : 'Tamu Undangan'; S.elTamu.classList.remove('nunggu'); pas(); } S.d.bagian.forEach(function (b, i) { if (b.tipe === 'rsvp' || b.tipe === 'ucapan') S.gantiBagian(b.id); }); };
    S.gantiBagian = function (id) {
      var idx = S.d.bagian.findIndex(function (b) { return b.id === id; }), lama = root.querySelector('.bag[data-id="' + id + '"]'), b = S.d.bagian[idx], e = b ? bagian(b, idx) : null;
      if (lama && e) lama.replaceWith(e); else if (lama) lama.remove(); else if (e) { var n = null; for (var i = idx + 1; i < S.d.bagian.length && !n; i++) n = root.querySelector('.bag[data-id="' + S.d.bagian[i].id + '"]'); root.insertBefore(e, n || root.querySelector('.ptk') || null); }
      if (e && b.tipe === 'sampul') S.sampul = e; pas(); if (e && S.terbuka && !edit) hidupkan(e); if (edit) S.pantauLuar(); return e;
    };

    /* ---------- menghidupkan animasi */
    function mainkan(e, preset, kf, op) { if (!M) return; var a = M.animate(e, kf, op); e.__an = a; a.then(function () { setTimeout(function () { if (e.__an !== a) return; ['opacity', 'transform', 'filter', 'clipPath', 'willChange'].forEach(function (k) { e.style[k] = ''; }); }, 80); }).catch(function () { }); return a; }
    function gerakTeks(e, cara, d, j) {
      if (cara === 'pudar') return mainkan(e, cara, { opacity: [0, 1], y: [18, 0] }, { duration: d, delay: j, ease: ease });
      if (cara === 'tulis') { e.style.opacity = ''; return mainkan(e, cara, { clipPath: ['inset(-20% 100% -20% 0%)', 'inset(-20% -5% -20% 0%)'] }, { duration: d * 1.8, delay: j, ease: 'easeInOut' }); }
      var s = e.__s || (e.__s = pecah(e, cara)); e.style.opacity = ''; var br = 0, y = null;
      s.forEach(function (x, i) { var t = x.offsetTop; if (y !== null && Math.abs(t - y) > 6) br++; y = t; mainkan(x, cara, cara === 'huruf' ? { opacity: [0, 1], y: [16, 0] } : { opacity: [0, 1], y: [cara === 'baris' ? 30 : 20, 0] }, { duration: d * .8, delay: j + (cara === 'baris' ? br * .16 : i * (cara === 'huruf' ? .035 : .09)), ease: ease }); });
    }
    function hidupkan(sec) {
      if (!M || !M.inView) return; var b = sec.__b, dasar = S.d.tema.anim || {}, a = Object.assign({}, dasar, b.anim || {}), d = angka(a.d, .3, 4, 1), k = angka(a.kuat, .2, 2, 1), kiri = 0;
      if (a.foto === undefined) a.foto = 'naik'; if (a.teks === undefined) a.teks = 'pudar';
      sec.querySelectorAll('[data-an]').forEach(function (e) {
        var j = e.dataset.an, cara = j === 'foto' ? a.foto : j === 'teks' ? a.teks : (a.teks || a.foto ? 'pudar' : ''); if (!cara) return; if (tenang) { cara = 'pudar'; }
        if (j === 'foto' && !MASUK[cara]) return; var sib = e.parentNode ? Array.prototype.indexOf.call(e.parentNode.children, e) : 0, tunda = j === 'foto' ? (sib % 3) * .12 : 0;
        e.style.opacity = '0';
        S.lepas.push(M.inView(e, function () {
          try { if (tenang) mainkan(e, cara, { opacity: [0, 1] }, { duration: .4 }); else if (j === 'foto') mainkan(e, cara, MASUK[cara](k), { duration: d, delay: tunda, ease: ease }); else if (j === 'teks') gerakTeks(e, cara, d, 0); else mainkan(e, cara, { opacity: [0, 1], y: [26 * k, 0] }, { duration: d * .9, delay: Math.min(.3, sib * .05), ease: ease }); } catch (x) { e.style.opacity = ''; e.style.clipPath = ''; }
          if (a.ulang) return function () { e.style.opacity = '0'; };
        }, { amount: .12, margin: '0px 0px -6% 0px' }));
      });
      hidupkanHiasan(sec);
      var z = sec.querySelector('[data-zoom] img'); if (z && gs && window.ScrollTrigger && !tenang && !ringan) gs.fromTo(z, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true } });
      var pr = sec.querySelector('[data-paralaks]'); if (pr && !tenang && !ringan) S.lepas.push(M.scroll(M.animate(pr, { y: ['-9%', '9%'] }, { ease: 'linear' }), { target: sec, offset: ['start end', 'end start'] }));
      var gr = sec.querySelector('[data-garis]'); if (gr && gs && window.ScrollTrigger && !tenang) gs.fromTo(gr, { '--gt': 0 }, { '--gt': 1, ease: 'none', scrollTrigger: { trigger: gr, start: 'top 75%', end: 'bottom 60%', scrub: .4 } });
    }
    function hidupkanHiasan(sec, paksa) {
      sec.querySelectorAll('.hs').forEach(function (e) {
        var h = e.__h, m = h.masuk || {}, g = h.gulir || {}; if (!M) return;
        if (MASUK[m.p] && !(tenang && !paksa)) { e.__m.style.opacity = '0'; var jl = function () { mainkan(e.__m, m.p, MASUK[m.p](angka(m.k, .2, 2, 1)), { duration: angka(m.d, .2, 6, 1), delay: angka(m.j, 0, 6, 0), ease: ease }); if (m.ulang) return function () { e.__m.style.opacity = '0'; }; }; if (paksa) jl(); else S.lepas.push(M.inView(e, jl, { amount: .05 })); }
        if (g.p && !tenang && !ringan && !paksa) { var k = angka(g.k, .2, 3, 1), kf = { naik: { y: [70 * k, -70 * k] }, turun: { y: [-70 * k, 70 * k] }, samping: { x: [-50 * k, 50 * k] }, putar: { rotate: [-40 * k, 40 * k] } }[g.p]; if (kf) S.lepas.push(M.scroll(M.animate(e.__g, kf, { ease: 'linear' }), { target: sec, offset: ['start end', 'end start'] })); }
      });
    }
    /* editor: putar ulang animasi satu bagian */
    S.putar = function (id) { var sec = root.querySelector('.bag[data-id="' + id + '"]'); if (!sec || !M) return; var a = Object.assign({}, S.d.tema.anim, sec.__b.anim), d = angka(a.d, .3, 4, 1), k = angka(a.kuat, .2, 2, 1); sec.querySelectorAll('[data-an]').forEach(function (e, i) { var j = e.dataset.an; if (j === 'foto') { if (MASUK[a.foto]) mainkan(e, '', MASUK[a.foto](k), { duration: d, delay: (i % 4) * .1, ease: ease }); } else if (j === 'teks') { if (a.teks) gerakTeks(e, a.teks, d, 0); } else if (a.teks) mainkan(e, '', { opacity: [0, 1], y: [26 * k, 0] }, { duration: d, delay: Math.min(.4, i * .06), ease: ease }); }); hidupkanHiasan(sec, true); };
    S.pantauLuar = function () { if (!window.IntersectionObserver) return; var io = new IntersectionObserver(function (r) { r.forEach(function (x) { x.target.classList.toggle('luar', !x.isIntersecting); x.target.querySelectorAll('.lot').forEach(function (l) { if (l.__a) l.__a[x.isIntersecting && !tenang ? 'play' : 'pause'](); }); }); }, { rootMargin: '120px' }); root.querySelectorAll('.bag').forEach(function (s) { io.observe(s); }); S.lepas.push(function () { io.disconnect(); }); };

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
    S.siapkanMusik = function () { if (!siap && (S.d.musik || {}).aset && !o.edit) { siap = urlMusik(); if (siap) siap.catch(function () { siap = null; }); } };
    S.mulaiMusik = function () {
      var ms = S.d.musik || {}; if (!ms.aset || o.senyap || (!Media.urai(ms.aset) && !/^bawaan:/.test(ms.aset))) return; au = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); au.loop = true; au.play().catch(function () { }); mau = true;
      tm = tombol('mus', '', 'putar', function () { S.jeda(mau); }); tm.setAttribute('aria-label', 'Hentikan musik'); root.appendChild(tm); S.siapkanMusik(); if (!siap) return;
      siap.then(function (u) { au.src = u; au.load(); var mul = angka(ms.mulai, 0, 600, 0); au.addEventListener('loadedmetadata', function () { if (mul && mul < au.duration) au.currentTime = mul; }, { once: true }); if (mau && !document.hidden) putarNaik(); }).catch(function () { tm.hidden = true; });
      var v = function () { if (document.hidden) au.pause(); else if (mau) au.play().catch(function () { }); }; document.addEventListener('visibilitychange', v); window.addEventListener('pagehide', function () { au.pause(); });
    };
    function putarNaik() { var v = angka((S.d.musik || {}).volume, 0, 1, .6), t0 = Date.now(); clearInterval(naik); try { au.volume = 0; } catch (e) { } au.play().then(status, function () { mau = false; status(); }); naik = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / 2000); au.volume = v * k; if (k === 1) clearInterval(naik); }, 60); }
    function status() { if (tm) { tm.classList.toggle('diam', !mau); tm.setAttribute('aria-label', mau ? 'Hentikan musik' : 'Putar musik'); tm.replaceChild(ikon(mau ? 'putar' : 'senyap'), tm.firstChild); } }
    S.jeda = function (diam) { if (!au) return; mau = !diam; clearInterval(naik); if (mau) { au.volume = angka((S.d.musik || {}).volume, 0, 1, .6); au.play().catch(function () { }); } else au.pause(); status(); };

    /* ---------- membuka undangan */
    S.buka = function () {
      if (S.terbuka) return; S.terbuka = true; S.mulaiMusik(); if (o.saatBuka) o.saatBuka(); var s = S.sampul;
      var selesai = function () { if (s) { s.remove(); } root.classList.remove('terkunci'); document.documentElement.classList.remove('kunci'); window.scrollTo(0, 0); root.querySelectorAll('.bag').forEach(hidupkan); S.pantauLuar(); if (window.ScrollTrigger) window.ScrollTrigger.refresh(); };
      if (!s) return selesai(); s.style.pointerEvents = 'none'; var cara = S.d.tema.buka; if (!gs || tenang) { s.style.transition = 'opacity .35s'; s.style.opacity = 0; setTimeout(selesai, 360); return; }
      var tl = gs.timeline({ onComplete: selesai }), jaga = setTimeout(function () { if (s.isConnected) { tl.kill(); selesai(); } }, 5200); S.lepas.push(function () { clearTimeout(jaga); });
      var amp = s.querySelector('.amp'), segel = s.querySelector('.amp-s'), tb = s.querySelector('.buka'); if (tb) tl.to(tb, { scale: .92, opacity: 0, duration: .3 });
      if (cara === 'amplop' && amp) { tl.to(segel, { scale: 1.25, duration: .25, ease: 'power2.out' }).to(segel, { scale: 0, rotate: 50, opacity: 0, duration: .4, ease: 'power2.in' }).to(amp.querySelector('.amp-f'), { rotateX: 180, duration: .7, ease: 'power2.inOut' }).set(amp.querySelector('.amp-f'), { zIndex: 0 }).to(amp.querySelector('.amp-k'), { y: '-58%', duration: .8, ease: 'power3.out' }).to(s, { opacity: 0, scale: 1.12, duration: .7, ease: 'power2.in' }, '-=.15'); }
      else if (cara === 'tirai' || cara === 'pintu') {
        var k = s.cloneNode(true); s.after(k); k.removeAttribute('data-id'); s.style.clipPath = 'inset(0 50% 0 0)'; k.style.clipPath = 'inset(0 0 0 50%)'; tl.eventCallback('onComplete', function () { k.remove(); selesai(); }); setTimeout(function () { k.remove(); }, 5300);
        if (cara === 'tirai') tl.to(s, { xPercent: -52, duration: 1.3, ease: 'power3.inOut' }).to(k, { xPercent: 52, duration: 1.3, ease: 'power3.inOut' }, '<'); else { gs.set([s, k], { transformPerspective: 1100 }); tl.to(s, { rotateY: -100, transformOrigin: '0% 50%', duration: 1.4, ease: 'power2.inOut' }).to(k, { rotateY: 100, transformOrigin: '100% 50%', duration: 1.4, ease: 'power2.inOut' }, '<').to([s, k], { opacity: 0, duration: .4 }, '-=.4'); }
      } else if (cara === 'segel') { var sg = el('div', 'segel-b'); sg.innerHTML = Ornamen.svg('segel', [W().aksen]) + Ornamen.svg('segel', [W().aksen]); s.appendChild(sg); var q = sg.children; q[0].style.clipPath = 'polygon(0 0,54% 0,46% 34%,56% 62%,48% 100%,0 100%)'; q[1].style.clipPath = 'polygon(54% 0,100% 0,100% 100%,48% 100%,56% 62%,46% 34%)'; tl.fromTo(sg, { scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1, duration: .4, ease: 'power3.in' }).to(sg, { x: 4, duration: .05, repeat: 5, yoyo: true }).to(q[0], { x: -90, y: 50, rotate: -36, opacity: 0, duration: .7, ease: 'power2.in' }).to(q[1], { x: 90, y: 50, rotate: 36, opacity: 0, duration: .7, ease: 'power2.in' }, '<').to(s, { opacity: 0, duration: .5 }, '-=.3'); }
      else if (cara === 'amplop') tl.to(s, { yPercent: -100, duration: 1.1, ease: 'power3.inOut' }); else tl.to(s, { opacity: 0, scale: 1.08, duration: .9, ease: 'power2.inOut' });
    };
    S.mulai = function () { gambar(); if (edit) return S; var ada = !!S.sampul; if (!ada || o.langsung) { S.terbuka = true; if (S.sampul) S.sampul.remove(); root.classList.remove('terkunci'); if (!o.diam) { root.querySelectorAll('.bag').forEach(hidupkan); } S.pantauLuar(); } else { document.documentElement.classList.add('kunci'); hidupkanHiasan(S.sampul, !tenang); if (M && !tenang) S.sampul.querySelectorAll('.sa,.amp,.sbk,.sb').forEach(function (e, i) { mainkan(e, '', { opacity: [0, 1], y: [24, 0] }, { duration: 1, delay: .15 + i * .18, ease: ease }); }); } return S; };
    S.gambar = gambar; S.tema = tema; S.akhir = function () { bersih(); if (ro) ro.disconnect(); if (au) au.pause(); clearInterval(naik); }; return S;
  }
  return { tampil: tampil, MASUK: LABEL_MASUK, TEKS: LABEL_TEKS, ULANG: LABEL_ULANG, GULIR: LABEL_GULIR, BUKA: LABEL_BUKA, PARTIKEL: LABEL_PARTIKEL, tautan: tautan, terang: terang };
})();
