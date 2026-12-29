/* demo.js — mode coba tanpa server. Memakai logika bisnis yang sama dengan backend; data hanya tersimpan di browser ini. */
var Demo = (function () {
  'use strict';
  var TAB = ['PENGGUNA', 'JENIS_ACARA', 'TEMPLATE', 'UNDANGAN', 'PENEMPATAN', 'TAMU', 'RSVP', 'UCAPAN', 'ASET', 'LOG', 'PENGATURAN', 'DIAGNOSTIK'], D = null, janji = null, idb = null;
  function buka() { return new Promise(function (ok, no) { var r = indexedDB.open('undangan-demo', 1); r.onupgradeneeded = function () { r.result.createObjectStore('d'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function op(mode, f) { return new Promise(function (ok, no) { var t = idb.transaction('d', mode), r = f(t.objectStore('d')); t.oncomplete = function () { ok(r && r.result); }; t.onerror = function () { no(t.error); }; }); }
  function simpan() { return idb ? op('readwrite', function (s) { return s.put(D, 'data'); }).catch(function () { throw new Error('Data demo gagal disimpan. Periksa ruang penyimpanan browser.'); }) : Promise.resolve(); }
  function acak(n) { var h = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', s = ''; while (s.length < n) crypto.getRandomValues(new Uint8Array(32)).forEach(function (b) { if (b < 224 && s.length < n) s += h[b % 56]; }); return s; }
  function b64(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  var db = {
    all: function (t) { return D.tab[t].slice(); }, get: function (t, id) { return D.tab[t].filter(function (r) { return r.id === id; })[0] || null; },
    insert: function (t, r) { [].concat(r).forEach(function (x) { D.tab[t].push(Object.assign({}, x)); }); }, update: function (t, id, p) { return Object.assign(db.get(t, id), p); }
  };
  function env() {
    CC.env = {
      teksDari: function (b) { return new TextDecoder().decode(Uint8Array.from(atob(b), function (c) { return c.charCodeAt(0); })); }, b64Dari: function (s) { var a = new TextEncoder().encode(s), o = ''; for (var i = 0; i < a.length; i += 8192) o += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(o); },
      db: db, acak: acak, uuid: function () { return acak(20); }, sekarang: function () { return new Date().toISOString(); }, hariIni: function () { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); },
      desain: { baca: function (a, b, c) { var x = D.desain[a + b + c]; return x ? JSON.parse(JSON.stringify(x)) : null; }, tulis: function (a, b, c, v, r, i) { D.desain[a + b + c] = JSON.parse(JSON.stringify({ versi: v, rid: r, isi: i })); } },
      berkas: { simpan: function (n, f, b) { var id = 'demo' + acak(16); D.berkas[id] = b; return id; }, baca: function (id) { return D.berkas[id]; }, buang: function (id) { delete D.berkas[id]; } },
      kunci: function (f) { var s = JSON.stringify(D.tab); try { return f(); } catch (e) { D.tab = JSON.parse(s); throw e; } },
      tanda: function (o) { return 'demo.' + b64(o); }, bukaToken: function (t) { try { var o = JSON.parse(decodeURIComponent(escape(atob(String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); return o.x > Date.now() ? o : null; } catch (e) { return null; } },
      verifGoogle: function (k) { return { email: k, nama: '' }; }, cekDarurat: function () { return true; }, setDarurat: function () { }, clientId: function () { return ''; }, setClientId: function () { }, adminEmail: function () { return 'admin@demo'; },
      batas: function () { return true; }, info: function () { return { spreadsheet: '', folder: '', backup: '' }; }, segarkan: function () { }, sumberMigrasi: function () { throw CC.galat('VALIDASI', 'Migrasi hanya tersedia setelah aplikasi dipasang.'); }, catatGalat: function (e) { console.error(e); }
    };
  }
  /* akun contoh alur baru: 1 undangan, 2 template aktif, akses Pernikahan */
  function pelanggan() { return { id: 'demo-pelanggan', email: 'pelanggan@demo', nama: 'Nadia & Rizky', peran: 'PENGGUNA', status: 'AKTIF', paket: 'UJICOBA', kuota_undangan: 1, kuota_tamu: 500, masa_aktif: '', sesi_min: 0, dibuat_pada: new Date().toISOString(), login_terakhir: '', akses_jenis: '["pernikahan"]', jenis_utama: 'pernikahan', maks_template: '2', alur: 'sederhana' }; }
  function lengkap(d) { TAB.forEach(function (t) { if (!d.tab[t]) d.tab[t] = []; }); if (!d.tab.PENGGUNA.some(function (u) { return u.id === 'demo-pelanggan'; })) d.tab.PENGGUNA.push(pelanggan()); return d; }      // data demo dari versi lama belum punya tab baru
  function awal() {
    D = { tab: {}, desain: {}, berkas: {} }; TAB.forEach(function (t) { D.tab[t] = []; }); D.tab.JENIS_ACARA = CC.JENIS_BAWAAN.map(CC.barisJenis);
    var u = function (id, e, n, p) { return { id: id, email: e, nama: n, peran: p, status: 'AKTIF', paket: p === 'ADMIN' ? 'ADMIN' : 'UJICOBA', kuota_undangan: p === 'ADMIN' ? 1000 : 3, kuota_tamu: 500, masa_aktif: '', sesi_min: 0, dibuat_pada: CC.env.sekarang(), login_terakhir: '' }; };
    D.tab.PENGGUNA = [u('demo-admin', 'admin@demo', 'Admin Demo', 'ADMIN'), u('demo-pengguna', 'pengguna@demo', 'Pengguna Demo', 'PENGGUNA'), pelanggan()];
  }
  function siap() {
    if (janji) return janji;
    return (janji = ['Inti', 'Undangan', 'Tamu', 'Data', 'Diag', 'Rakit', 'Kontrak', 'Penempatan', 'TemplatAI'].reduce(function (p, f) { return p.then(function () { return muatSkrip('js/logika/Logika_' + f + '.js'); }); }, Promise.resolve()).then(function () { env(); return buka().then(function (x) { idb = x; }).catch(function () { }); }).then(function () { return idb ? op('readonly', function (s) { return s.get('data'); }) : null; }).then(function (d) { if (d && d.tab && d.desain) D = lengkap(d); else { awal(); return simpan(); } }));
  }
  function satu(r) { return JSON.parse(JSON.stringify(CC.handle(JSON.parse(JSON.stringify(r))))); }
  // Satukan baca-ubah-simpan demo, termasuk saat dua tab terbuka.
  var antre = Promise.resolve();
  function panggil(req) {
    var kerja = function () { return proses(req); };
    if (navigator.locks && navigator.locks.request) return navigator.locks.request('undangan-demo-data',kerja);
    var hasil = antre.then(kerja); antre = hasil.catch(function () {}); return hasil;
  }
  function baca(aksi,payload,token) {
    var a = CC.A[aksi];
    return a && !a.tulis ? satu({action:aksi,payload:payload||{},token:token}) :
      {ok:false,error:{code:'VALIDASI',message:'Hanya aksi baca yang boleh digabung.'}};
  }
  function proses(req) {
    return siap().then(function () { return idb ? op('readonly', function (s) { return s.get('data'); }).then(function (d) { if (d) D = lengkap(d); }) : null; }).then(function () {      // tab lain (tamu) bisa saja sudah mengubah data
      var sesudah = req.payload && req.payload._sesudah, res; if (sesudah) { req = Object.assign({}, req, { payload: Object.assign({}, req.payload) }); delete req.payload._sesudah; }
      if (req.action === 'batch') return { ok: true, data: (Array.isArray(req.payload.calls)?req.payload.calls:[]).slice(0,10).map(function (c) { return baca(c && c.action,c && c.payload,req.token); }) };
      res = satu(req); if (res.ok && Array.isArray(sesudah)) res.sesudah = sesudah.slice(0,8).map(function (c) { return baca(c && c[0],c && c[1],res.tokenBaru || (res.data && res.data.token) || req.token); });
      var a = CC.A[req.action]; return a && a.tulis ? simpan().then(function () { return res; }) : res;
    });
  }
  return { siap: siap, panggil: panggil, reset: function () { awal(); return simpan(); } };
})();
