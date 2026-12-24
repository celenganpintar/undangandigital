/* Logika_Tamu.gs — tamu, link pribadi, RSVP, ucapan, check-in, dan semua aksi halaman undangan publik. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};

CC.tamuDari = function (undanganId) { return CC.env.db.all('TAMU').filter(function (t) { return t.undangan_id === undanganId && t.status !== 'HAPUS'; }); };
/* Satu paket data untuk menu Ringkasan, Tamu, RSVP, Laporan, dan Check-in: pindah menu tidak perlu memanggil server lagi. */
CC.A['undangan.data'] = {
  fn: function (ctx, p) {
    var u = CC.milik(ctx, p.id), R = {}, N = {};
    CC.env.db.all('RSVP').forEach(function (r) { if (r.undangan_id === u.id) R[r.tamu_id] = r; });
    var tamu = CC.tamuDari(u.id).map(function (t) {
      var r = R[t.id]; N[t.id] = 1;
      return { id: t.id, kode: t.kode, sapaan: t.sapaan, nama: t.nama, grup: t.grup, wa: t.nomor_wa, batas: t.batas_orang, kirim: t.status_kirim, buka: t.dibuka_pertama, status: t.status, hadir: r ? r.kehadiran : '', orang: r && r.kehadiran !== 'TIDAK' ? r.jumlah_orang : 0, jawab: r ? r.diperbarui_pada : '', masuk: t.hadir_pada, masuk_orang: t.hadir_jumlah };
    });
    var ucapan = CC.env.db.all('UCAPAN').filter(function (x) { return x.undangan_id === u.id; }).reverse().map(function (x) { return { id: x.id, nama: x.nama, isi: x.isi, status: x.status, waktu: x.dibuat_pada }; });
    return { undangan: CC.undanganKeluar(u), tamu: tamu, ucapan: ucapan };
  }
};
CC.cekTamu = function (p) {
  var U = CC.util, f = {}, nama = U.teks(p.nama, 100).replace(/\s+/g, ' '), wa = U.wa(p.wa), b = p.batas === undefined || p.batas === '' || p.batas === null ? 2 : Math.floor(Number(p.batas));
  if (!nama) f.nama = 'Nama wajib diisi';
  if (wa === null) f.wa = 'Nomor WA tidak valid';
  if (!(b >= 1 && b <= 50)) f.batas = 'Isi 1 sampai 50';
  return { salah: Object.keys(f).length ? f : null, data: { sapaan: U.teks(p.sapaan, 30), nama: nama, grup: U.teks(p.grup, 40), nomor_wa: wa || '', batas_orang: b } };
};
CC.kodeBaru = function (dipakai) { var k; do { k = CC.env.acak(10); } while (dipakai[k]); dipakai[k] = 1; return k; };
CC.kodeDipakai = function () { var m = {}; CC.env.db.all('TAMU').forEach(function (t) { m[t.kode] = 1; }); return m; };
CC.kuotaTamu = function (u) { var o = CC.env.db.get('PENGGUNA', u.pemilik_id); return o ? o.kuota_tamu : 500; };
CC.tamuPunya = function (ctx, u, id) { var t = CC.env.db.get('TAMU', id); if (!t || t.undangan_id !== u.id || t.status === 'HAPUS') throw CC.galat('TIDAK_ADA', 'Tamu tidak ditemukan.'); return t; };

CC.A['tamu.simpan'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.undangan_id), c = CC.cekTamu(p);
    if (c.salah) throw CC.galat('VALIDASI', 'Periksa isian yang ditandai.', c.salah);
    if (p.id) { CC.tamuPunya(ctx, u, p.id); CC.env.db.update('TAMU', p.id, c.data); return { id: p.id }; }
    if (CC.util.uid(p.rid) && CC.env.db.get('TAMU', p.rid)) return { id: p.rid };
    var q = CC.kuotaTamu(u); if (CC.tamuDari(u.id).length >= q) throw CC.galat('KUOTA', 'Kuota tamu untuk undangan ini sudah penuh (' + q + ').');
    var t = Object.assign({ id: CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), undangan_id: u.id, kode: CC.kodeBaru(CC.kodeDipakai()), status_kirim: 'BELUM', status: 'AKTIF', hadir_jumlah: 0, dibuat_pada: CC.env.sekarang() }, c.data);
    CC.env.db.insert('TAMU', t); return { id: t.id };
  }
};
CC.A['tamu.impor'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.undangan_id), rid = CC.util.uid(p.rid) ? p.rid : CC.env.uuid().slice(0, 18), baris = Array.isArray(p.baris) ? p.baris : [];
    if (!baris.length) throw CC.galat('VALIDASI', 'Tidak ada tamu untuk diimpor.');
    if (baris.length > 500) throw CC.galat('VALIDASI', 'Maksimal 500 tamu dalam satu kiriman.');
    if (CC.env.db.get('TAMU', rid + '-0')) return { masuk: baris.length, ulang: true };
    var q = CC.kuotaTamu(u), ada = CC.tamuDari(u.id).length, pakai = CC.kodeDipakai(), t = CC.env.sekarang(), salah = [], baru = [];
    baris.forEach(function (b, i) { var c = CC.cekTamu(b || {}); if (c.salah) salah.push(i + 1); else baru.push(Object.assign({ id: rid + '-' + baru.length, undangan_id: u.id, kode: CC.kodeBaru(pakai), status_kirim: 'BELUM', status: 'AKTIF', hadir_jumlah: 0, dibuat_pada: t }, c.data)); });
    if (salah.length) throw CC.galat('VALIDASI', 'Baris ' + salah.slice(0, 5).join(', ') + ' belum benar. Tidak ada tamu yang disimpan.');
    if (ada + baru.length > q) throw CC.galat('KUOTA', 'Sisa kuota tamu ' + Math.max(0, q - ada) + ', sedangkan yang diimpor ' + baru.length + '.');
    CC.env.db.insert('TAMU', baru); CC.catat(ctx, 'Impor tamu', u.judul, baru.length + ' tamu');
    return { masuk: baru.length };
  }
};
CC.A['tamu.ubahBanyak'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.undangan_id), ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 5000), patch = {};
    if (['BELUM', 'DIBUKA_WA', 'TERKIRIM'].indexOf(p.kirim) > -1) patch.status_kirim = p.kirim;
    if (['AKTIF', 'DICABUT', 'HAPUS'].indexOf(p.status) > -1) patch.status = p.status;
    if (typeof p.grup === 'string') patch.grup = CC.util.teks(p.grup, 40);
    if (!ids.length || !Object.keys(patch).length) throw CC.galat('VALIDASI', 'Tidak ada yang diubah.');
    ids.forEach(function (id) { CC.tamuPunya(ctx, u, id); });
    ids.forEach(function (id) { CC.env.db.update('TAMU', id, patch); });
    if (patch.status === 'HAPUS') CC.catat(ctx, 'Hapus tamu', u.judul, ids.length + ' tamu');
    return { jumlah: ids.length };
  }
};
CC.A['ucapan.status'] = { tulis: true, fn: function (ctx, p) { var u = CC.milik(ctx, p.undangan_id), x = CC.env.db.get('UCAPAN', p.id); if (!x || x.undangan_id !== u.id) throw CC.galat('TIDAK_ADA', 'Ucapan tidak ditemukan.'); CC.env.db.update('UCAPAN', x.id, { status: p.status === 'SEMBUNYI' ? 'SEMBUNYI' : 'TAMPIL' }); return true; } };
CC.A['checkin.catat'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.undangan_id), t = p.id ? CC.tamuPunya(ctx, u, p.id) : CC.tamuDari(u.id).filter(function (x) { return x.kode === p.kode; })[0];
    if (!t) throw CC.galat('TIDAK_ADA', 'Kode ini bukan tamu undangan ini.');
    if (p.batal) { CC.env.db.update('TAMU', t.id, { hadir_pada: '', hadir_jumlah: 0 }); return { nama: CC.util.namaTamu(t), batal: true }; }
    if (t.status === 'DICABUT') throw CC.galat('DITOLAK', 'Link tamu ini sudah dicabut.');
    if (t.hadir_pada) return { nama: CC.util.namaTamu(t), sudah: true, pada: t.hadir_pada, jumlah: t.hadir_jumlah };
    var n = Math.max(1, Math.min(50, Math.floor(Number(p.jumlah)) || 1));
    CC.env.db.update('TAMU', t.id, { hadir_pada: CC.env.sekarang(), hadir_jumlah: n });
    return { nama: CC.util.namaTamu(t), jumlah: n };
  }
};

/* ============ HALAMAN PUBLIK (tanpa login) ============ */
CC.cariPublik = function (slug) {
  slug = String(slug || '').toLowerCase();
  var semua = CC.env.db.all('UNDANGAN').filter(function (u) { return u.status !== 'HAPUS'; });
  return semua.filter(function (u) { return u.slug === slug; })[0] || semua.filter(function (u) { return CC.util.json(u.slug_lama, []).indexOf(slug) > -1; })[0] || null;
};
/* Kode hanya berlaku untuk undangannya sendiri: slug DAN kode harus cocok. */
CC.tamuPublik = function (p) {
  var u = CC.cariPublik(p.slug); if (!u || u.status !== 'TERBIT') throw CC.galat('TIDAK_ADA', 'Undangan tidak tersedia.');
  var k = String(p.kode || ''), t = /^[A-Za-z0-9]{10}$/.test(k) ? CC.tamuDari(u.id).filter(function (x) { return x.kode === k && x.status === 'AKTIF'; })[0] : null;
  if (!t) throw CC.galat('TIDAK_ADA', 'Link undangan tidak dikenali.');
  return { u: u, t: t };
};
CC.A['publik.desain'] = {
  publik: true, fn: function (ctx, p) {
    var u = CC.cariPublik(p.slug);
    if (!u) return { keadaan: 'TIDAK_ADA' };
    if (u.status !== 'TERBIT') return { keadaan: u.status === 'NONAKTIF' ? 'BERAKHIR' : 'BELUM' };
    var d = CC.env.desain.baca('UNDANGAN', u.id, 'TERBIT'); if (!d) return { keadaan: 'BELUM' };
    return { keadaan: 'ADA', slug: u.slug, judul: u.judul_pratinjau || u.judul, gambar: u.gambar_pratinjau, tanggal: u.tanggal_acara, batas_rsvp: u.batas_rsvp, versi: u.versi_terbit, desain: d.isi };
  }
};
CC.ucapanPublik = function (id) { return CC.env.db.all('UCAPAN').filter(function (x) { return x.undangan_id === id && x.status === 'TAMPIL'; }).slice(-60).reverse().map(function (x) { return { nama: x.nama, isi: x.isi, waktu: x.dibuat_pada }; }); };
CC.A['publik.tamu'] = {
  publik: true, fn: function (ctx, p) {
    var o = null, u;
    try { o = CC.tamuPublik(p); u = o.u; } catch (e) { u = CC.cariPublik(p.slug); if (!u || u.status !== 'TERBIT') return { tamu: null, ucapan: [] }; }
    var r = null;
    if (o) r = CC.env.db.all('RSVP').filter(function (x) { return x.tamu_id === o.t.id; })[0];
    return {
      tamu: o ? { nama: CC.util.namaTamu(o.t), batas: o.t.batas_orang, rsvp: r ? { kehadiran: r.kehadiran, jumlah: r.jumlah_orang } : null } : null,
      ditutup: !!(u.batas_rsvp && u.batas_rsvp < CC.env.hariIni()), ucapan: CC.ucapanPublik(u.id)
    };
  }
};
CC.A['publik.dibuka'] = {
  publik: true, tulis: true,
  cepat: function (ctx, p) { var o = CC.tamuPublik(p); return o.t.dibuka_pertama ? true : undefined; },
  fn: function (ctx, p) { var o = CC.tamuPublik(p); if (!o.t.dibuka_pertama) CC.env.db.update('TAMU', o.t.id, { dibuka_pertama: CC.env.sekarang(), status_kirim: 'TERKIRIM' }); return true; }
};
CC.A['publik.rsvp'] = {
  publik: true, tulis: true, fn: function (ctx, p) {
    var o = CC.tamuPublik(p), db = CC.env.db;
    if (!CC.env.batas('r_' + o.t.kode, 12, 300)) throw CC.galat('BATAS', 'Terlalu sering mengubah jawaban. Coba lagi beberapa menit lagi.');
    if (o.u.batas_rsvp && o.u.batas_rsvp < CC.env.hariIni()) throw CC.galat('DITUTUP', 'Batas waktu konfirmasi sudah lewat.');
    if (['HADIR', 'TIDAK', 'RAGU'].indexOf(p.kehadiran) < 0) throw CC.galat('VALIDASI', 'Pilih kehadiran Anda.');
    var n = p.kehadiran === 'TIDAK' ? 0 : Math.floor(Number(p.jumlah));
    if (p.kehadiran !== 'TIDAK' && !(n >= 1 && n <= o.t.batas_orang)) throw CC.galat('VALIDASI', 'Jumlah orang 1 sampai ' + o.t.batas_orang + '.');
    var id = 'r-' + o.t.id, d = { kehadiran: p.kehadiran, jumlah_orang: n, diperbarui_pada: CC.env.sekarang() };
    if (db.get('RSVP', id)) db.update('RSVP', id, d); else db.insert('RSVP', Object.assign({ id: id, undangan_id: o.u.id, tamu_id: o.t.id }, d));
    return { kehadiran: d.kehadiran, jumlah: n };
  }
};
CC.A['publik.ucapan'] = {
  publik: true, tulis: true, fn: function (ctx, p) {
    var o = CC.tamuPublik(p), isi = CC.util.teks(p.isi, 500), db = CC.env.db;
    if (CC.util.uid(p.rid) && db.get('UCAPAN', p.rid)) return CC.ucapanPublik(o.u.id);
    if (!isi) throw CC.galat('VALIDASI', 'Tulis ucapan terlebih dahulu.');
    if (db.all('UCAPAN').filter(function (x) { return x.tamu_id === o.t.id; }).length >= 5) throw CC.galat('BATAS', 'Maksimal 5 ucapan untuk setiap tamu.');
    db.insert('UCAPAN', { id: CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), undangan_id: o.u.id, tamu_id: o.t.id, nama: CC.util.namaTamu(o.t), isi: isi, status: 'TAMPIL', dibuat_pada: CC.env.sekarang() });
    return CC.ucapanPublik(o.u.id);
  }
};
CC.A['publik.draf'] = {
  publik: true, fn: function (ctx, p) {
    var o = CC.env.bukaToken(p.draf), u = o && o.d ? CC.env.db.get('UNDANGAN', o.d) : null;
    if (!u || u.status === 'HAPUS') return { keadaan: 'TIDAK_ADA' };
    return { keadaan: 'ADA', draf: true, slug: u.slug, judul: u.judul, batas_rsvp: u.batas_rsvp, desain: CC.env.desain.baca('UNDANGAN', u.id, 'DRAF').isi };
  }
};
/* Hanya berkas yang tercatat di tabel ASET yang bisa diambil; berkas Drive lain tidak terjangkau. */
CC.A['publik.berkas'] = {
  publik: true, fn: function (ctx, p) {
    var a = CC.env.db.all('ASET').filter(function (x) { return x.berkas_id === p.id; })[0];
    if (!a) throw CC.galat('TIDAK_ADA', 'Berkas tidak ditemukan.');
    return { format: a.format, b64: CC.env.berkas.baca(a.berkas_id) };
  }
};
