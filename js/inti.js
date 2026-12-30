/* inti.js — mesin dashboard: data tampil seketika dari cache lalu disegarkan di latar, router, modal, dan alat bantu. */
/* nama bawaan lama ditampilkan sebagai UnDigi; nama yang diisi admin tetap dipakai */
function namaApp(n) { return !n || n === 'Undangan Digital' ? 'UnDigi' : n; }
function merekHtml(n) { n = namaApp(n); return n === 'UnDigi' ? '<div class="logo merek"><img src="ikon/undigi-logo.webp" width="110" height="40" alt="UnDigi"></div>' : '<div class="logo"><img src="ikon/undigi.png" alt=""><span>' + esc(n) + '</span></div>'; }
var U = CC.util, VERSI = '2.18.0';
function esc(v) { return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function rid() { return Templat.id() + Templat.id(); }
function tunda(f, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { f.apply(null, a); }, ms); }; }
var IK = {
  grup: 'M4 4h9v9H4zM11 11h9v9h-9z', lapis: 'M12 4l9 4.500-9 4.500-9-4.500zM3 12.500l9 4.500 9-4.500M3 16.500L12 21l9-4.500', pilih: 'M4 8V4h4M16 4h4v4M4 16v4h4M8 12l3 3 6-6', saring: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z', efek: 'M4 19l5-13h2l5 13M6 14h8M19 4v4M17 6h4',
  kubus: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',  miring: 'M10 5h8M6 19h8M14 5l-4 14', 't-left': 'M4 6h16M4 12h10M4 18h13', 't-center': 'M4 6h16M7 12h10M5.500 18h13', 't-right': 'M4 6h16M10 12h10M7 18h13', 'r-kiri': 'M4 3v18M8 6h11v4H8zM8 14h6v4H8z', 'r-tengah': 'M12 3v3M12 10v4M12 18v3M5 6h14v4H5zM8 14h8v4H8z', 'r-kanan': 'M20 3v18M5 6h11v4H5zM10 14h6v4h-6z', 'r-atas': 'M3 4h18M6 8h4v11H6zM14 8h4v6h-4z', 'r-pusat': 'M3 12h3M10 12h4M18 12h3M6 5h4v14H6zM14 8h4v8h-4z', 'r-bawah': 'M3 20h18M6 5h4v11H6zM14 10h4v6h-4z', spasi: 'M5 4v16M3 6l2-2 2 2M3 18l2 2 2-2M11 6h10M11 12h10M11 18h10', rol: 'M4 4h13v5H4zM17 6h3v6h-9v3M9.500 15h3v6h-3z', tempel: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM8.500 12h7M8.500 16h5', minus: 'M5 12h14',
  atas2: 'M5 4h14M12 20V9M7 13l5-5 5 5', bawah2: 'M5 20h14M12 4v11M7 11l5 5 5-5', rumah: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', surat: 'M3 6h18v12H3zM3 7l9 7 9-7', kotak: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', orang: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-6 7-6s7 2 7 6M16 3.500a4 4 0 0 1 0 7M18 15c2.500.700 4 2.500 4 6', pesan: 'M4 5h16v11H9l-5 4z', grafik: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7', scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16', gambar: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9.500h.01', atur: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1.300l2-1.500-2-3.400-2.300 1a7 7 0 0 0-2.200-1.300L14 3h-4l-.4 2.500a7 7 0 0 0-2.200 1.300l-2.300-1-2 3.400 2 1.500a7 7 0 0 0 0 2.600l-2 1.500 2 3.400 2.300-1a7 7 0 0 0 2.200 1.300L10 21h4l.4-2.500a7 7 0 0 0 2.200-1.300l2.300 1 2-3.400-2-1.500c.1-.4.1-.9.1-1.300Z', kunci: 'M6 11h12v9H6zM9 11V7a3 3 0 0 1 6 0v4', log: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5', tambah: 'M12 5v14M5 12h14', titik: 'M5 12h.01M12 12h.01M19 12h.01', salin: 'M9 9h11v11H9zM5 15H4V4h11v1', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', hapus: 'M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3', wa: 'M4 20l1.300-4A8 8 0 1 1 8 18.700zM9 9.500c0 3 2.500 5.500 5.500 5.500', unduh: 'M12 4v11M7 11l5 5 5-5M4 20h16', unggah: 'M12 16V5M7 9l5-5 5 5M4 20h16', cari: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4', tutup: 'M6 6l12 12M18 6L6 18', centang: 'M5 12l5 5 9-10', mata: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', mati: 'M3 3l18 18M10 5.200A9 9 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.700M6 7a17 17 0 0 0-4 5s4 7 10 7a9 9 0 0 0 4-1', keluar: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', segar: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', kanan: 'M9 5l7 7-7 7', kiri: 'M15 5l-7 7 7 7', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', cetak: 'M7 9V4h10v5M7 17H4v-8h16v8h-3M7 14h10v6H7z', main: 'M8 5v14l11-7z', jeda: 'M8 5v14M16 5v14', musik: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z', huruf: 'M4 19L10 5h2l6 14M6.500 14h9', undo: 'M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M16 5l4 4-4 4M20 9H10a6 6 0 0 0 0 12h3', geser: 'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01', hp: 'M7 3h10v18H7zM11 18h2', tablet: 'M5 3h14v18H5zM11 18h2', layar: 'M3 5h18v11H3zM9 20h6M12 16v4', balik: 'M12 4v16M8 8l-5 8h5zM16 8l5 8h-5z', depan: 'M12 13l8-4-8-4-8 4zM12 21v-5M9.500 18l2.500-2.500 2.500 2.500', belakang: 'M12 20l8-4-8-4-8 4zM12 3v6M9.500 6.500L12 9l2.500-2.500', bunga: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 9c-3-6 3-6 0 0ZM15 12c6-3 6 3 0 0ZM12 15c3 6-3 6 0 0ZM9 12c-6 3-6-3 0 0', palet: 'M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3a3 3 0 0 0 3-3c0-5-4-9-9-9ZM7.500 11h.01M11 7.500h.01M15.500 9h.01', data: 'M4 6h16M4 12h16M4 18h10', amplop: 'M3 6h18v12H3zM3 7l9 7 9-7', foto: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5', kutip: 'M9 7c-3 1-4 3-4 6v4h5v-5H7M19 7c-3 1-4 3-4 6v4h5v-5h-3', jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', kalender: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', hati: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z', daftar: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', peta: 'M12 21s-7-6-7-11a7 7 0 1 1 14 0c0 5-7 11-7 11ZM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', galeri: 'M4 4h10v10H4zM10 18h10V8', baju: 'M8 4L3 8l3 4 2-1v9h8v-9l2 1 3-4-5-4a4 4 0 0 1-8 0Z', video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3', hadiah: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-6 0-5-6 0 0 5-6 6 0 0 0', tanya: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.500 9.500a2.500 2.500 0 1 1 3.500 2.500c-1 .5-1 1-1 2M12 17h.01', lain: 'M4 7h16M4 12h16M4 17h16', kunci2: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 5.500-1.500', kecil: 'M4 18l5-12 5 12M5.700 14h6.600M17 12h5', besar: 'M2 18l5-12 5 12M3.700 14h6.600M18 9v6M15 12h6', tebal: 'M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z', geser4: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3'
};
function ik(n) { return '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IK[n] || IK.kotak) + '"/></svg>'; }

/* ---------- sesi */
var Sesi = {
  token: '', boot: null,
  muat: function () { try { this.token = localStorage.getItem('ud_token') || ''; this.boot = JSON.parse(sessionStorage.getItem('ud_boot') || 'null'); } catch (e) { } },
  simpan: function (t) { this.token = t; try { localStorage.setItem('ud_token', t); } catch (e) { } },
  setBoot: function (b) { this.boot = b; if (b && b.me && b.me.gerak && typeof Gerakan !== 'undefined' && !Gerakan.ambil()) Gerakan.pasang(b.me.gerak); try { sessionStorage.setItem('ud_boot', JSON.stringify(b)); } catch (e) { } },
  hapus: function () { this.token = ''; this.boot = null; Data.kosongkan(); try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('ud_form_') === 0) localStorage.removeItem(k); }); localStorage.removeItem('ud_token'); sessionStorage.removeItem('ud_boot'); localStorage.removeItem('ud_pilih'); } catch (e) { } },
  admin: function () { return !!this.boot && this.boot.me.peran === 'ADMIN'; },
  /* '' = Editor Terbatas, 'penuh', 'buat'. Server memeriksa ulang di setiap aksi. */
  editor: function () { var m = this.boot && this.boot.me; return !m ? '' : m.peran === 'ADMIN' ? 'buat' : m.editor || ''; },
  bolehBuat: function () { var m = this.boot && this.boot.me; return !!m && (m.alur !== 'sederhana' || this.editor() === 'buat'); }
};
/* ---------- panggilan server */
var Muat = { n: 0, ubah: function (d) { this.n = Math.max(0, this.n + d); var g = $('.garis-muat'); if (g) g.classList.toggle('on', this.n > 0); } };
function Galat(e) { var x = new Error(e.message); x.code = e.code; x.fields = e.fields || null; return x; }
function panggil(action, payload, o) {
  o = o || {}; var req = { action: action, token: Sesi.token, payload: Object.assign({}, payload) }, tk = Sesi.token; if (o.sesudah) req.payload._sesudah = o.sesudah;
  if (!o.diam) Muat.ubah(1);
  return Jaringan.kirim(req, o.baca, o.batas).then(function (r) {
    if (!o.diam) Muat.ubah(-1);
    if (r.tokenBaru && tk === Sesi.token) Sesi.simpan(r.tokenBaru);
    if (!r.ok) { if (r.error.code === 'AUTH' && Sesi.token && tk === Sesi.token) akhiriSesi(r.error.message); throw Galat(r.error); }
    return r;
  }, function (e) { if (!o.diam) Muat.ubah(-1); throw e; });
}
function akhiriSesi(p) { Sesi.hapus(); Modal.tutupSemua(); location.hash = '#/masuk'; Router.tampil(); if (p) toast(p, 'salah'); }

/* ---------- data: tampil dulu dari cache, segarkan di latar; setelah menulis selalu data terbaru */
var Data = {
  c: {}, jalan: {}, epoch: 0, menulis: 0, pend: {}, antre: null, SEGAR: 30000,
  k: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ada: function (a, p) { var e = this.c[this.k(a, p)]; return e && !e.wajib ? e.d : undefined; },
  isi: function (a, p, d) { this.c[this.k(a, p)] = { d: d, t: Date.now(), h: JSON.stringify(d) }; this.simpan(); },
  ambil: function (a, p, o) {
    var k = this.k(a, p), e = this.c[k];
    if (e && !e.wajib && !(o && o.paksa)) { if (e.basi || Date.now() - e.t > this.SEGAR) this._jar(a, p, k, true); return Promise.resolve(e.d); }
    return this._jar(a, p, k, false, o && o.paksa);
  },
  _jar: function (a, p, k, latar, segar) {
    var self = this, ep = this.epoch; if (this.jalan[k]) return this.jalan[k];
    var j = new Promise(function (ok, no) { if (!self.antre) { self.antre = []; setTimeout(function () { self._kirim(); }, 0); } self.antre.push({ a: a, p: segar ? Object.assign({ _fresh: 1 }, p) : p || {}, ok: ok, no: no, diam: latar }); }).then(function (d) {
      delete self.jalan[k]; if (ep !== self.epoch) { if (latar || self.menulis) return d; }          // hasil yang diambil sebelum ada penulisan tidak boleh menimpa data baru
      var lama = self.c[k], h = JSON.stringify(d); self.c[k] = { d: d, t: Date.now(), h: h, basi: ep !== self.epoch }; self.simpan(); if (latar && lama && lama.h !== h) Router.segarkan(); return d;
    }, function (e) { delete self.jalan[k]; if (latar) return null; throw e; });
    return (this.jalan[k] = j);
  },
  _kirim: function () {
    var q = this.antre; this.antre = null;
    while (q.length) (function (b) {
      if (b.length === 1) return panggil(b[0].a, b[0].p, { baca: true, diam: b[0].diam }).then(function (r) { b[0].ok(r.data); }, b[0].no);
      panggil('batch', { calls: b.map(function (x) { return { action: x.a, payload: x.p }; }) }, { baca: true, diam: b.every(function (x) { return x.diam; }) }).then(function (r) { b.forEach(function (x, i) { var y = Array.isArray(r.data) && r.data[i]; if (y && y.ok) { if (y.tokenBaru) Sesi.simpan(y.tokenBaru); x.ok(y.data); } else { if (y && y.error && y.error.code === 'AUTH' && Sesi.token) akhiriSesi(y.error.message); x.no(Galat(y && y.error || { message: 'Jawaban server kosong' })); } }); }, function (e) { b.forEach(function (x) { x.no(e); }); });
    })(q.splice(0, 10));
  },
  /* TULIS. lokal(): ubah tampilan seketika sebelum server menjawab; bila gagal, dikembalikan. sesudah: data yang ikut dibaca dalam panggilan yang sama. */
  tulis: function (a, p, o) {
    o = o || {}; var self = this, cad = null, gr = a.split('.')[0]; this.menulis++; this.epoch++; this.pend[gr] = (this.pend[gr] || 0) + 1;
    /* hasil baca ikutan hanya dipakai bila tidak ada penulisan lain yang masih berjalan pada data yang sama */
    var bentrok = function (k) { return ({ 'undangan.data': ['tamu', 'checkin', 'ucapan', 'undangan'], 'undangan.list': ['tamu', 'undangan'] }[k] || [k.split('.')[0]]).some(function (g) { return self.pend[g] > 0; }); };
    if (o.lokal) { cad = {}; o.lokal(function (x, y, f) { var k = self.k(x, y), e = self.c[k]; if (!e) return; if (!cad[k]) cad[k] = e.h; f(e.d); e.h = JSON.stringify(e.d); }); Router.segarkan(true); }
    return panggil(a, p, { sesudah: o.sesudah, diam: o.diam || !!o.lokal, batas: o.batas }).then(function (r) {
      self.menulis--; self.pend[gr]--; self.epoch++; var W = o.lokal ? null : { undangan: /^undangan\.(list|semua)|^undangan\.data|^admin/, tamu: /^undangan\.data/, checkin: /^undangan\.data/, ucapan: /^undangan\.data/, template: /^template/, aset: /^aset/, jenis: /^jenis/, pengguna: /^pengguna|^admin/, pengaturan: /^pengaturan/, migrasi: /./, sistem: /./ }[a.split('.')[0]]; Object.keys(self.c).forEach(function (k) { self.c[k].basi = true; if (W && W.test(k)) self.c[k].wajib = true; });
      (r.sesudah || []).forEach(function (x, i) { if (x.ok && !bentrok(o.sesudah[i][0])) self.isi(o.sesudah[i][0], o.sesudah[i][1], x.data); }); if (r.sesudah) Router.segarkan(); return r.data;
    }, function (e) { self.menulis--; self.pend[gr]--; self.epoch++; if (cad) { Object.keys(cad).forEach(function (k) { if (self.c[k]) { self.c[k].d = JSON.parse(cad[k]); self.c[k].h = cad[k]; self.c[k].basi = true; } }); Router.segarkan(true); } throw e; });
  },
  siapkan: function (l, segera) { var s = this, f = function () { if (Sesi.token) l.forEach(function (x) { var k = s.k(x[0], x[1]); if (!s.c[k] && !s.jalan[k]) s._jar(x[0], x[1], k, true); }); }; if (segera) f(); else (window.requestIdleCallback || setTimeout)(f, { timeout: 2000 }); },
  simpan: tunda(function () { try { if (!Sesi.boot) return; var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 25).forEach(function (k) { if (Data.c[k].h.length < 900000 && !/^(undangan\.ambil|template\.ambil)/.test(k)) o[k] = Data.c[k].d; }); sessionStorage.setItem('ud_data', JSON.stringify({ u: Sesi.boot.me.id, o: o })); } catch (e) { try { sessionStorage.removeItem('ud_data'); } catch (x) { } } }, 900),
  pulihkan: function () { try { var x = JSON.parse(sessionStorage.getItem('ud_data') || 'null'); if (x && Sesi.boot && x.u === Sesi.boot.me.id) Object.keys(x.o).forEach(function (k) { Data.c[k] = { d: x.o[k], t: 0, basi: true, h: JSON.stringify(x.o[k]) }; }); } catch (e) { } },
  kosongkan: function () { this.c = {}; this.jalan = {}; this.epoch++; try { sessionStorage.removeItem('ud_data'); } catch (e) { } }
};

/* ---------- router */
var Halaman = {}, Aksi = {}, Router = {
  seq: 0, id: '', q: {}, st: {},
  urai: function () { var h = (location.hash || '').replace(/^#\/?/, ''), a = h.split('?'), s = a[0].split('/'), q = {}; new URLSearchParams(a[1] || '').forEach(function (v, k) { q[k] = v; }); return { id: s[0] || 'ringkasan', arg: s[1] || '', q: q }; },
  pergi: function (h) { if (location.hash === h) this.tampil(); else location.hash = h; },
  tampil: function () {
    var r = this.urai(), self = this, seq = ++this.seq, H; Menu.tutup();
    if (this.h && this.h.lepas) { var l = this.h; this.h = null; l.lepas(); }
    if (!Sesi.token || !Sesi.boot) { this.id = 'masuk'; var dr = r.id === 'darurat', h = (location.hash || '').length < 3 ? 'beranda' : Depan.HAL[r.id] ? r.id : 'masuk'; return Depan.tampil(h, dr); }
    if (r.id === 'masuk' || r.id === 'darurat') { location.replace('#/ringkasan'); return; }
    var ar = arahkan(r); if (ar) { location.replace(ar); return; }
    H = Halaman[r.id]; if (!H || (H.admin && !Sesi.admin())) { location.replace('#/ringkasan'); return; }
    this.id = r.id; this.arg = r.arg; this.q = r.q; this.h = H; document.title = H.judul + ' · ' + (namaApp(Sesi.boot.nama_aplikasi));
    if (H.penuh) { $('#app').innerHTML = '<div class="garis-muat"></div><div id="penuh"></div>'; return H.gambar($('#penuh'), r.arg, r.q, function () { return seq !== self.seq; }); }
    if (!$('#isi')) gambarRangka(); tandaiNav(r.id); var isi = $('#isi'), d = H.muat ? H.muat(r.q) : [], siap = d.map(function (x) { return Data.ada(x[0], x[1]); });
    window.scrollTo(0, 0);
    if (siap.every(function (x) { return x !== undefined; })) { d.forEach(function (x) { Data.ambil(x[0], x[1]); }); this.pasang(siap, true); return; }
    var t = setTimeout(function () { if (seq === self.seq) isi.innerHTML = '<div class="hal"><div class="rgk" style="height:34px;width:210px"></div><div class="g4">' + '<div class="rgk" style="height:94px"></div>'.repeat(4) + '</div><div class="rgk" style="height:300px"></div></div>'; }, 90);
    Promise.all(d.map(function (x) { return Data.ambil(x[0], x[1]); })).then(function (h) { clearTimeout(t); if (seq === self.seq) self.pasang(h, true); }, function (e) { clearTimeout(t); if (seq !== self.seq || !Sesi.token) return; isi.innerHTML = '<div class="kartu kosong">' + Ornamen.svg('zaitun') + '<h2>Data belum bisa dimuat</h2><p>' + esc(e.message) + '</p><button class="tb u" data-a="muatUlang">' + ik('segar') + 'Coba lagi</button></div>'; });
  },
  pasang: function (d, baru) { var isi = $('#isi'); if (!isi || !this.h) return; isi.innerHTML = '<div class="hal' + (baru ? ' masuk' : '') + '">' + this.h.gambar.apply(this.h, d) + '</div>'; if (this.h.pasang) this.h.pasang(isi, d); isiMedia(isi); },
  /* menggambar ulang dari cache tanpa kedip: posisi gulir, fokus, dan ketikan dipertahankan */
  segarkan: function (kini) { var s = this; clearTimeout(this.ts); var f = function () { if (!s.h || s.h.penuh || !$('#isi') || Modal.ada() && !kini) { if (Modal.ada()) s.nanti = true; return; } var d = (s.h.muat ? s.h.muat(s.q) : []).map(function (x) { var e = Data.c[Data.k(x[0], x[1])]; return e ? e.d : undefined; }); if (d.some(function (x) { return x === undefined; })) return; var a = document.activeElement, id = a && a.id && $('#isi').contains(a) ? a.id : '', sel = null; try { sel = id ? [a.selectionStart, a.selectionEnd] : null; } catch (e) { } var v = id ? a.value : null, y = scrollY; s.pasang(d); if (id && $('#' + id)) { var n = $('#' + id); if (v !== null && n.value !== v && n.type !== 'checkbox') n.value = v; n.focus({ preventScroll: true }); try { if (sel) n.setSelectionRange(sel[0], sel[1]); } catch (e) { } } if (scrollY !== y) scrollTo(0, y); }; if (kini) f(); else this.ts = setTimeout(f, 100); }
};
/* v2.13.0: pelanggan alur baru diarahkan ke formulir, halaman undangan, atau katalognya sendiri */
function arahkan(r) {
  var u = r.id === 'editor' && r.arg ? (Data.ada('undangan.list', {}) || []).concat(Data.ada('undangan.semua', {}) || []).filter(function (x) { return x.id === r.arg; })[0] : null; if (u && u.alur === 'baru') return '#/acara/' + u.id;
  if (r.id === 'template' && alurSederhana() && Sesi.editor() !== 'buat') { var b = (Data.ada('undangan.list', {}) || []).filter(function (x) { return x.alur === 'baru'; }), p = b.filter(function (x) { return x.id === Pilih.get(); })[0] || b[0]; return p ? '#/katalog/' + p.id + '?t=' + (p.mode === 'TERPISAH' ? 'AKAD' : 'GABUNGAN') : '#/mulai'; }
  return arahkanAwal(r);
}
function isiMedia(r) { $$('img[data-ref]', r).forEach(function (i) { var x = i.dataset.ref; i.removeAttribute('data-ref'); Media.gambar(i, x, 480); }); $$('[data-font]', r).forEach(function (e) { var f = e.dataset.font; Font.pakai([f]); e.style.fontFamily = Font.css(f); }); }

/* ---------- modal, menu, toast */
var Modal = {
  t: [], ada: function () { return this.t.length > 0; },
  buka: function (o) {
    var l = document.createElement('div'), self = this, lama = document.activeElement; l.className = 'latar'; l.innerHTML = '<form class="modal ' + (o.lebar ? 'lebar' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(o.judul) + '" novalidate><header><h2>' + esc(o.judul) + '</h2><button type="button" class="tb i t" data-tutup aria-label="Tutup">' + ik('tutup') + '</button></header><div class="badan">' + o.isi + '</div>' + (o.kaki === false ? '' : '<footer>' + (o.kaki || '<button type="button" class="tb" data-tutup>Batal</button><button class="tb ' + (o.bahaya ? 'b' : 'u') + '" type="submit">' + esc(o.tombol || 'Simpan') + '</button>') + '</footer>') + '</form>';
    var m = { el: l, form: l.firstChild, tutup: function (paksa) { if (!l.isConnected) return; if (!paksa && l.dataset.sibuk) return; l.remove(); self.t = self.t.filter(function (x) { return x !== m; }); if (o.saatTutup) o.saatTutup(); if (lama && lama.isConnected) lama.focus({ preventScroll: true }); if (!self.t.length && Router.nanti) { Router.nanti = false; Router.segarkan(); } } };
    l.addEventListener('pointerdown', function (e) { if (e.target === l) l.dataset.luar = 1; else delete l.dataset.luar; }); l.addEventListener('click', function (e) { if ((e.target === l && l.dataset.luar && !o.tetap) || e.target.closest('[data-tutup]')) m.tutup(); });
    m.form.addEventListener('submit', function (e) { e.preventDefault(); if (!o.kirim || l.dataset.sibuk) return; $$('.salah', l).forEach(function (x) { x.classList.remove('salah'); }); $$('.er', l).forEach(function (x) { x.textContent = ''; }); var b = $('button[type=submit]', l), h; try { h = o.kirim(isiForm(m.form), m); } catch (x) { return self.salah(m, x); } if (h && h.then) { l.dataset.sibuk = 1; if (b) { b.disabled = true; b.classList.add('proses'); } h.then(function (r) { delete l.dataset.sibuk; if (r !== false) m.tutup(true); else if (b) { b.disabled = false; b.classList.remove('proses'); } }, function (x) { delete l.dataset.sibuk; if (b) { b.disabled = false; b.classList.remove('proses'); } self.salah(m, x); }); } else if (h !== false) m.tutup(true); });
    l.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); m.tutup(); } if (e.key === 'Tab') { var f = $$('button,input,select,textarea,a[href]', l).filter(function (x) { return !x.disabled && x.offsetParent; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
    document.body.appendChild(l); this.t.push(m); isiMedia(l); if (o.pasang) o.pasang(m.form, m); var f = $('[autofocus]', l) || (matchMedia('(hover:hover)').matches && $('.badan input:not([type=checkbox]),.badan textarea,.badan select', l)) || $('[data-tutup]', l); if (f) f.focus({ preventScroll: true }); return m;
  },
  salah: function (m, e) { var ada = false; Object.keys(e.fields || {}).forEach(function (k) { var i = $('[data-er="' + k + '"]', m.el); if (i) { i.textContent = e.fields[k]; i.closest('.is').classList.add('salah'); if (!ada) i.scrollIntoView({ block: 'center' }); ada = true; } }); if (!ada) toast(e.message, 'salah'); },
  tanya: function (j, t, tb, fn, bahaya) { return this.buka({ judul: j, isi: '<p>' + esc(t) + '</p>', tombol: tb, bahaya: bahaya !== false, kirim: fn }); },
  tutupSemua: function () { this.t.slice().forEach(function (m) { m.tutup(true); }); }
};
function isiForm(f) { var o = {}; $$('[name]', f).forEach(function (e) { if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else o[e.name] = e.type === 'checkbox' ? e.checked : e.value; }); return o; }
function isian(n, l, v, o) { o = o || {}; var id = 'f-' + n, a = ' id="' + id + '" name="' + n + '"' + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.maks ? ' maxlength="' + o.maks + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : ' autocomplete="off"') + (o.fokus ? ' autofocus' : ''), k = o.pilih ? '<select' + a + '>' + o.pilih.map(function (x) { x = Array.isArray(x) ? x : [x, x]; return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>' : o.area ? '<textarea' + a + ' rows="' + o.area + '">' + esc(v) + '</textarea>' : '<input type="' + (o.t || 'text') + '"' + a + ' value="' + esc(v) + '"' + (o.min !== undefined ? ' min="' + o.min + '"' : '') + (o.max !== undefined ? ' max="' + o.max + '"' : '') + (o.dl ? ' list="' + o.dl + '"' : '') + '>'; return '<div class="is"><label for="' + id + '">' + esc(l) + '</label>' + k + '<span class="er" data-er="' + n + '" role="alert"></span>' + (o.bantu ? '<small>' + esc(o.bantu) + '</small>' : '') + '</div>'; }
function toast(t, jenis, tb, fn) { var w = $('.toast-w'); if (!w) { w = document.createElement('div'); w.className = 'toast-w'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); } var e = document.createElement('div'); e.className = 'toast ' + (jenis || ''); e.textContent = t; if (tb) { var b = document.createElement('button'); b.textContent = tb; b.onclick = function () { e.remove(); fn(); }; e.appendChild(b); } w.appendChild(e); while (w.children.length > 3) w.firstChild.remove(); setTimeout(function () { e.remove(); }, jenis === 'salah' ? 6500 : tb ? 6000 : 3200); return e; }
var Menu = {
  buka: function (dekat, daftar) { this.tutup(); var m = document.createElement('div'), r = dekat.getBoundingClientRect(); m.className = 'menu'; m.setAttribute('role', 'menu'); daftar.filter(Boolean).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.className = x.bahaya ? 'bahaya' : ''; b.innerHTML = ik(x.ik) + esc(x.t); b.onclick = function () { Menu.tutup(); x.f(); }; m.appendChild(b); }); document.body.appendChild(m); var h = m.offsetHeight, w = m.offsetWidth; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; m.style.top = Math.max(8, r.bottom + h + 8 > innerHeight ? r.top - h - 6 : r.bottom + 6) + 'px'; this.el = m; m.firstChild.focus({ preventScroll: true }); this.asal = dekat; },
  tutup: function () { if (this.el) { this.el.remove(); this.el = null; } }
};
document.addEventListener('pointerdown', function (e) { if (Menu.el && !Menu.el.contains(e.target)) { Menu.tutup(); } }, true);
document.addEventListener('keydown', function (e) { if (!Menu.el) return; if (e.key === 'Escape') { Menu.tutup(); Menu.asal.focus(); } if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var b = $$('button', Menu.el), i = b.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); b[(i + b.length) % b.length].focus(); } });
document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && Aksi[b.dataset.a] && b.type !== 'checkbox') Aksi[b.dataset.a](b, e); });
document.addEventListener('change', function (e) { var b = e.target.closest('[data-u]'); if (b && Aksi[b.dataset.u]) Aksi[b.dataset.u](b, e); });
document.addEventListener('input', function (e) { var b = e.target.closest('[data-i]'); if (b && Aksi[b.dataset.i]) Aksi[b.dataset.i](b, e); });
/* ambil data lebih dulu saat kursor/jari mendekati menu */
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return; var H = Halaman[a.getAttribute('href').slice(2).split(/[?\/]/)[0]]; if (H && H.muat && !H.butuhArg && !(H.admin && !Sesi.admin())) Data.siapkan(H.muat({}), true); }, { passive: true }); });
Aksi.muatUlang = function () { Data.kosongkan(); Router.tampil(); };

/* ---------- alat bantu */
function salin(t, p) { var ok = function () { toast(p || 'Tersalin'); }, c = function () { var x = document.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(x); x.select(); try { document.execCommand('copy') ? ok() : 0; } catch (e) { toast('Tidak bisa menyalin otomatis', 'salah'); } x.remove(); }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, c); else c(); }
function linkUndangan(slug, kode) { return KONFIG.VERCEL ? location.origin + '/' + slug + (kode ? '/' + kode : '') : KONFIG.AKAR + 'u/?' + slug + (kode ? '/' + kode : ''); }
function waktu(v) { if (!v) return ''; var d = new Date(v); return isNaN(d) ? '' : d.getDate() + ' ' + U.BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear() + ', ' + ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2); }
function unduh(nama, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
/* Excel tanpa pustaka besar: berkas .xlsx adalah zip berisi XML */
var Excel = {
  muat: function () { return muatSkrip('vendor/fflate.min.js'); },
  tulis: function (nama, judul, baris) {
    return this.muat().then(function () {
      var x = function (v) { return esc(String(v === null || v === undefined ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')); }, kol = function (i) { var s = ''; i++; while (i) { s = String.fromCharCode(65 + (i - 1) % 26) + s; i = Math.floor((i - 1) / 26); } return s; }, e = fflate.strToU8, H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
      var lebar = baris[0].map(function (h, i) { return Math.min(60, Math.max.apply(null, baris.slice(0, 200).map(function (r) { return String(r[i] === undefined ? '' : r[i]).length; })) + 3); });
      var sh = H + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + lebar.map(function (l, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + l + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + baris.map(function (r, i) { return '<row r="' + (i + 1) + '">' + r.map(function (v, j) { var a = kol(j) + (i + 1), s = i ? '' : ' s="1"'; return typeof v === 'number' ? '<c r="' + a + '"' + s + '><v>' + v + '</v></c>' : '<c r="' + a + '" t="inlineStr"' + s + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; }).join('') + '</row>'; }).join('') + '</sheetData></worksheet>';
      var z = fflate.zipSync({ '[Content_Types].xml': e(H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'), '_rels/.rels': e(H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'), 'xl/workbook.xml': e(H + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + x(judul.slice(0, 30)) + '" sheetId="1" r:id="rId1"/></sheets></workbook>'), 'xl/_rels/workbook.xml.rels': e(H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'), 'xl/styles.xml': e(H + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>'), 'xl/worksheets/sheet1.xml': e(sh) });
      unduh(nama, new Blob([z], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    });
  },
  baca: function (f) {
    if (/\.xls$/i.test(f.name)) return Promise.reject(new Error('Format .xls lama belum didukung. Simpan sebagai .xlsx atau .csv.'));
    if (!/\.xlsx$/i.test(f.name)) return f.text().then(Excel.csv);
    return Promise.all([this.muat(), f.arrayBuffer()]).then(function (r) {
      var z; try { z = fflate.unzipSync(new Uint8Array(r[1])); } catch (e) { throw new Error('Berkas Excel tidak bisa dibaca.'); }
      var X = function (n) { return z[n] ? new DOMParser().parseFromString(fflate.strFromU8(z[n]), 'application/xml') : null; }, T = function (e) { return Array.from(e.getElementsByTagName('t')).filter(function (t) { return !t.closest || !t.closest('rPh'); }).map(function (t) { return t.textContent; }).join(''); };
      var ss = X('xl/sharedStrings.xml'), S = ss ? Array.from(ss.getElementsByTagName('si')).map(T) : [], n = Object.keys(z).filter(function (k) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(k); }).sort(function (a, b) { return parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]); })[0], d = X(n); if (!d) throw new Error('Berkas Excel tidak memiliki lembar data.');
      return Array.from(d.getElementsByTagName('row')).map(function (w) { var o = []; Array.from(w.getElementsByTagName('c')).forEach(function (c, i) { var a = /^([A-Z]+)/.exec(c.getAttribute('r') || ''), k = i; if (a) { k = 0; for (var q = 0; q < a[1].length; q++) k = k * 26 + a[1].charCodeAt(q) - 64; k--; } var t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], s = t === 'inlineStr' ? T(c) : v ? v.textContent : ''; if (t === 's') s = S[+s] || ''; else if (!t && /^\d+(\.\d+)?E\+?\d+$/i.test(s)) s = String(Number(s)); o[k] = s; }); for (var j = 0; j < o.length; j++) if (o[j] === undefined) o[j] = ''; return o; });
    });
  },
  csv: function (t) { t = t.replace(/^\ufeff/, ''); var p = t.split(/\r?\n/)[0] || '', d = p.indexOf('\t') > -1 ? '\t' : p.split(';').length > p.split(',').length ? ';' : ',', R = [], r = [], v = '', q = false; for (var i = 0; i < t.length; i++) { var c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; } else if (c === '"' && !v) q = true; else if (c === d) { r.push(v); v = ''; } else if (c === '\n') { r.push(v.replace(/\r$/, '')); R.push(r); r = []; v = ''; } else v += c; } if (v || r.length) { r.push(v); R.push(r); } return R; }
};

/* ---------- unggah berkas: diperiksa & dikecilkan di browser sebelum dikirim */
var Unggah = {
  TERIMA: { GAMBAR: '.jpg,.jpeg,.png,.webp,.gif,.svg,.json', FOTO: '.jpg,.jpeg,.png,.webp', LATAR: '.jpg,.jpeg,.png,.webp', ANIMASI: '.gif,.webp,.png,.svg,.json', BINGKAI: '.png,.webp,.svg', MUSIK: '.mp3', VIDEO: '.mp4,.webm', FONT: '.woff2,.woff,.ttf,.otf' }, MAKS: { FOTO: 1.5, LATAR: 1.5, ANIMASI: 2, BINGKAI: 1.5, MUSIK: 3, VIDEO: 3, FONT: 2 },
  pilih: function (jenis, banyak) { return new Promise(function (ok) { var i = document.createElement('input'); i.type = 'file'; i.accept = Unggah.TERIMA[jenis]; i.multiple = !!banyak; i.style.display = 'none'; document.body.appendChild(i); i.onchange = function () { ok(Array.from(i.files)); i.remove(); }; i.oncancel = function () { ok([]); i.remove(); }; i.click(); }); },
  siapkan: function (f, jenis) {
    var self = this; return f.arrayBuffer().then(function (ab) {
      var b = new Uint8Array(ab), t = String.fromCharCode.apply(null, b.slice(0, 16)), s = function (x) { return t.slice(0, x.length) === x; }, fmt = b[0] === 255 && b[1] === 216 ? 'jpg' : t.slice(1, 4) === 'PNG' ? 'png' : s('GIF8') ? 'gif' : s('RIFF') && t.slice(8, 12) === 'WEBP' ? 'webp' : t.slice(4, 8) === 'ftyp' && t.slice(8, 10) !== 'qt' ? 'mp4' : b[0] === 26 && b[1] === 69 && b[2] === 223 ? 'webm' : s('wOF2') ? 'woff2' : s('wOFF') ? 'woff' : s('OTTO') ? 'otf' : (b[0] === 0 && b[1] === 1 && !b[2] && !b[3]) || s('true') ? 'ttf' : s('ID3') || (b[0] === 255 && (b[1] & 224) === 224) ? 'mp3' : /\.svg$/i.test(f.name) ? 'svg' : /\.json$/i.test(f.name) ? 'json' : '';
      if (!fmt || (self.TERIMA[jenis] + ',').indexOf('.' + fmt + ',') < 0) throw new Error('"' + f.name + '" tidak didukung. Gunakan ' + self.TERIMA[jenis].replace(/\./g, '').toUpperCase().replace(/,/g, ', ') + '.');
      var cari = function (k) { var n = Math.min(b.length - 4, 400000); for (var i = 0; i < n; i++) if (b[i] === k[0] && b[i + 1] === k[1] && b[i + 2] === k[2] && b[i + 3] === k[3]) return true; return false; }, gerak = fmt === 'gif' || fmt === 'mp4' || fmt === 'webm' || fmt === 'json' || (fmt === 'webp' && cari([65, 78, 73, 77])) || (fmt === 'png' && cari([97, 99, 84, 76]));
      var hasil = { format: fmt, blob: new Blob([ab], { type: Media.MIME[fmt] }), gerak: gerak, nama: f.name.replace(/\.[^.]+$/, '') };
      if (fmt === 'svg') { hasil.blob = new Blob([self.svg(new TextDecoder().decode(b))], { type: 'image/svg+xml' }); if (/@keyframes|<animate/i.test(new TextDecoder().decode(b))) hasil.gerak = true; }
      if (fmt === 'json') { var j; try { j = JSON.parse(new TextDecoder().decode(b)); } catch (e) { } if (!j || !Array.isArray(j.layers)) throw new Error('Berkas JSON ini bukan animasi Lottie.'); }
      return /^(jpg|png|webp)$/.test(fmt) && !gerak ? self.kecilkan(hasil, jenis) : hasil;
    }).then(function (h) { if (jenis === 'VIDEO' && h.blob.size > self.MAKS.VIDEO * 1048576) throw new Error('Video ' + (h.blob.size / 1048576).toFixed(1) + ' MB. Maksimal 3 MB: potong jadi 5–12 detik, 720p, lalu kompres (mis. di CapCut).'); if (h.blob.size > self.MAKS[jenis] * 1048576) throw new Error('"' + f.name + '" terlalu besar (' + (h.blob.size / 1048576).toFixed(1) + ' MB). Maksimal ' + self.MAKS[jenis] + ' MB.'); return h; });
  },
  svg: function (t) { var d = new DOMParser().parseFromString(t, 'image/svg+xml'), r = d.documentElement; if (d.querySelector('parsererror') || r.nodeName.toLowerCase() !== 'svg') throw new Error('Berkas SVG tidak bisa dibaca.'); Array.from(d.querySelectorAll('script,foreignObject,iframe,embed,object,audio,video')).forEach(function (e) { e.remove(); }); Array.from(d.querySelectorAll('*')).forEach(function (e) { Array.from(e.attributes).forEach(function (a) { if (/^on/i.test(a.name) || (/href$/i.test(a.name) && !/^(#|data:image\/(png|jpe?g|webp);)/i.test(a.value.trim())) || /javascript:/i.test(a.value)) e.removeAttribute(a.name); }); }); if (!r.getAttribute('viewBox') && r.getAttribute('width')) r.setAttribute('viewBox', '0 0 ' + parseFloat(r.getAttribute('width')) + ' ' + parseFloat(r.getAttribute('height') || r.getAttribute('width'))); return new XMLSerializer().serializeToString(d); },
  kecilkan: function (h, jenis) {
    var url = URL.createObjectURL(h.blob), g = new Image(); return new Promise(function (ok, no) { g.onload = ok; g.onerror = function () { no(new Error('Gambar tidak bisa dibaca.')); }; g.src = url; }).then(function () {
      var maks = 1600, k = Math.min(1, maks / Math.max(g.naturalWidth, g.naturalHeight)), foto = jenis === 'FOTO' || jenis === 'LATAR';
      if (k === 1 && h.blob.size < 200000) { URL.revokeObjectURL(url); return h; }
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(g.naturalWidth * k)); c.height = Math.max(1, Math.round(g.naturalHeight * k)); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var coba = function (m, q) { return new Promise(function (ok) { c.toBlob(ok, m, q); }); }, turun = function (m, q) { return coba(m, q).then(function (b) { return b && b.type === m && b.size > 500000 && q > .5 ? turun(m, q - .12) : b; }); };
      return turun('image/webp', .84).then(function (b) { if (b && b.type === 'image/webp') return { b: b, f: 'webp' }; return foto && h.format === 'jpg' ? turun('image/jpeg', .84).then(function (y) { return { b: y, f: 'jpg' }; }) : coba('image/png').then(function (y) { if (y && y.size > 1900000 && Math.max(c.width, c.height) > 1100) { var n = 1100 / Math.max(c.width, c.height), c2 = document.createElement('canvas'); c2.width = Math.round(c.width * n); c2.height = Math.round(c.height * n); var x2 = c2.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(c, 0, 0, c2.width, c2.height); c = c2; return coba('image/png').then(function (r) { return { b: r, f: 'png' }; }); } return { b: y, f: 'png' }; }); }).then(function (r) { if (r.b && (r.b.size < h.blob.size || k < 1)) { h.blob = r.b; h.format = r.f; } return h; });
    });
  },
  kirim: function (h, jenis, o) {
    o = o || {}; return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(h.blob); }).then(function (b) { return Data.tulis('aset.unggah', { rid: h.rid || (h.rid = rid()), jenis: jenis, format: h.format, nama: o.nama || h.nama, gerak: h.gerak ? 1 : 0, b64: b, platform: o.platform ? 1 : 0, izin: o.izin ? 1 : 0, sumber: o.sumber || '', kategori: o.kategori || '' }, { batas: 90000, sesudah: [['aset.list', {}]] }); }).then(function (a) { var m = Media.urai(a.ref); Media.c[m.id] = Promise.resolve(URL.createObjectURL(h.blob)); return a; });
  },
  /* pilih → kecilkan → kirim, untuk foto & gambar. Mengembalikan daftar aset */
  langsung: function (jenis, banyak, o) { var self = this; return this.pilih(jenis, banyak).then(function (fs) { if (!fs.length) return []; var t = toast('Mengunggah ' + (fs.length > 1 ? fs.length + ' berkas' : fs[0].name) + '…'), h = [], jaga = setInterval(function () { if (!t.isConnected) t = toast('Mengunggah… ' + h.length + ' dari ' + fs.length); }, 3000); return fs.slice(0, 20).reduce(function (p, f) { return p.then(function () { var jn = jenis === 'GAMBAR' ? (/\.jpe?g$/i.test(f.name) ? 'FOTO' : 'ANIMASI') : jenis; return self.siapkan(f, jn).then(function (x) { return self.kirim(x, jn, o); }).then(function (a) { h.push(a); }).catch(function (e) { toast(e.message, 'salah'); }); }); }, Promise.resolve()).then(function () { clearInterval(jaga); t.remove(); if (h.length) toast(h.length > 1 ? h.length + ' berkas terunggah' : 'Berkas terunggah'); return h; }); }); }
};
