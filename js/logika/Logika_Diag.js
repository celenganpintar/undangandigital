/* Logika_Diag.gs — v2.12.0: mode diagnostik HP. Mati secara bawaan. Laporan hanya masuk lewat link uji yang masih berlaku dan setelah pengguna menyetujui. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};
CC.DIAG_JAM = [1, 6, 24, 72, 168]; CC.DIAG_MAKS = 60; CC.DIAG_HURUF = 40000;

CC.diagAktif = function () { return CC.setelan('diag_aktif') === '1'; };
CC.diagSemua = function () { return CC.env.db.all('DIAGNOSTIK').filter(function (r) { return r.status !== 'HAPUS'; }); };
/* Penyaring kedua di server. Yang pertama ada di js/diag.js. Link pribadi, tanda pengenal, nomor telepon, dan email tidak pernah disimpan. */
CC.samarkan = function (s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
    .replace(/https?:\/\/[^\s"'\\<>)]+/g, function (u) { var m = /^https?:\/\/[^\/]+(\/(?:js|css|vendor|api|musik|ikon)\/[\w.\/-]*)/.exec(u); return m ? m[1] : '[alamat]'; })
    .replace(/[\/?][a-z0-9][a-z0-9-]{1,48}[a-z0-9]\/[A-Za-z0-9]{10}(?![A-Za-z0-9])/g, '/[link]')
    .replace(/(^|[^\d.])(?:\+?62|\(?0)[\s.()-]*8[\d\s().-]{7,16}\d/g, '$1[nomor]')
    .replace(/[A-Za-z0-9_-]{18,}/g, function (t) { return /\d/.test(t) && /[A-Za-z]/.test(t) ? '[id]' : t; });
};
CC.A['diag.ambil'] = { admin: true, fn: function () {
  return { aktif: CC.diagAktif() ? 1 : 0, maks: CC.DIAG_MAKS, jam: CC.DIAG_JAM, daftar: CC.diagSemua().slice(-CC.DIAG_MAKS).reverse().map(function (r) { return { id: r.id, waktu: r.waktu, versi: r.versi, perangkat: r.perangkat, ringkas: r.ringkas }; }) };
} };
CC.A['diag.atur'] = { admin: true, tulis: true, fn: function (ctx, p) {
  var v = p.aktif ? '1' : '0', db = CC.env.db; if (db.get('PENGATURAN', 'diag_aktif')) db.update('PENGATURAN', 'diag_aktif', { nilai: v }); else db.insert('PENGATURAN', { id: 'diag_aktif', nilai: v });
  CC.catat(ctx, (p.aktif ? 'Nyalakan' : 'Matikan') + ' mode diagnostik', 'Aplikasi', ''); return { aktif: p.aktif ? 1 : 0 };
} };
/* tanda uji: hanya memuat jenis dan masa berlaku, ditandatangani server. Tidak bisa dipakai untuk masuk ke dashboard atau membuka draf */
CC.A['diag.link'] = { admin: true, fn: function (ctx, p) {
  if (!CC.diagAktif()) throw CC.galat('DITOLAK', 'Nyalakan mode diagnostik dulu.'); var jam = Number(p.jam); if (CC.DIAG_JAM.indexOf(jam) < 0) throw CC.galat('VALIDASI', 'Pilih masa berlaku.');
  if (p.slug) { var u = CC.cariPublik(p.slug); if (!u || u.status !== 'TERBIT') throw CC.galat('TIDAK_ADA', 'Undangan itu belum terbit atau tidak ditemukan.'); if (p.kode && !CC.tamuDari(u.id).some(function (t) { return t.kode === p.kode && t.status === 'AKTIF'; })) throw CC.galat('TIDAK_ADA', 'Kode tamu pada link itu tidak dikenali.'); }
  var x = Date.now() + jam * 36e5; return { token: CC.env.tanda({ g: 1, x: x }), sampai: x };
} };
CC.A['diag.isi'] = { admin: true, fn: function (ctx, p) { var r = CC.env.db.get('DIAGNOSTIK', p.id); if (!r || r.status === 'HAPUS') throw CC.galat('TIDAK_ADA', 'Laporan tidak ditemukan.'); return { id: r.id, waktu: r.waktu, isi: r.isi }; } };
CC.A['diag.hapus'] = { admin: true, tulis: true, fn: function (ctx, p) { CC.diagSemua().forEach(function (r) { if (p.semua || r.id === p.id) CC.env.db.update('DIAGNOSTIK', r.id, { status: 'HAPUS', isi: '', ringkas: '', perangkat: '' }); }); return true; } };
CC.A['diag.kirim'] = {
  publik: true, tulis: true,
  pra: function (ctx, p) {
    var o = CC.env.bukaToken(p.token); if (!o || o.g !== 1) throw CC.galat('DITOLAK', 'Link uji sudah tidak berlaku. Salin laporannya lalu kirim lewat WhatsApp.');
    if (p.setuju !== 1) throw CC.galat('DITOLAK', 'Laporan hanya dikirim setelah disetujui.');
    if (typeof p.isi !== 'string' || p.isi.length > CC.DIAG_HURUF) throw CC.galat('VALIDASI', 'Laporan terlalu besar.');
    var j = CC.util.json(p.isi, null); if (!j || j.format !== 'diagnostik-undangan/1') throw CC.galat('VALIDASI', 'Format laporan tidak dikenal.');
    var s = CC.samarkan(p.isi); if (s.length > 48000) throw CC.galat('VALIDASI', 'Laporan terlalu besar.'); var k = CC.util.json(s, null); if (!k || ['terdeteksi', 'dugaan', 'tahapan', 'gambar', 'galat', 'lapisan'].some(function (n) { return k[n] !== undefined && !Array.isArray(k[n]); })) throw CC.galat('VALIDASI', 'Laporan tidak terbaca.'); return { s: s, j: k };
  },
  fn: function (ctx, p, q) {
    if (!CC.diagAktif()) throw CC.galat('DITOLAK', 'Mode diagnostik sedang dimatikan admin. Laporan tetap bisa disalin atau diunduh.'); var db = CC.env.db, U = CC.util;
    if (U.uid(p.rid) && db.get('DIAGNOSTIK', p.rid)) return { id: p.rid };
    if (!CC.env.batas('diag', 30, 3600)) throw CC.galat('BATAS', 'Terlalu banyak laporan masuk. Coba lagi nanti atau salin laporannya.');
    var L = CC.diagSemua(), v = q.j.versi || {}, g = q.j.perangkat || {}; L.slice(0, Math.max(0, L.length - CC.DIAG_MAKS + 1)).forEach(function (r) { db.update('DIAGNOSTIK', r.id, { status: 'HAPUS', isi: '', ringkas: '', perangkat: '' }); });
    var id = U.uid(p.rid) ? p.rid : CC.env.uuid(); db.insert('DIAGNOSTIK', { id: id, waktu: CC.env.sekarang(), versi: U.teks((v.frontend || '?') + ' / ' + (v.backend || '?'), 40), perangkat: U.teks(g.ringkas, 120), ringkas: U.teks((q.j.terdeteksi || []).map(function (x) { return x && x.kode; }).join(', ') || 'Tidak ada masalah terdeteksi', 200), status: 'BARU', isi: q.s });
    return { id: id };
  }
};
