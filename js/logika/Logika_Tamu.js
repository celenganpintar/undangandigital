/* Logika_Tamu.gs — tamu, link pribadi, RSVP, ucapan, check-in, dan semua aksi halaman undangan publik. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};

CC.tamuDari = function (undanganId) { return CC.env.db.all('TAMU').filter(function (t) { return t.undangan_id === undanganId && t.status !== 'HAPUS'; }); };
/* Satu paket data untuk menu Ringkasan, Tamu, RSVP, Laporan, dan Check-in: pindah menu tidak perlu memanggil server lagi. */
CC.A['undangan.data'] = {
  fn: function (ctx, p) {
    var u = CC.milik(ctx, p.id), R = {}, N = {}, X = {}, AC = CC.acaraUndangan(u);
    CC.env.db.all('RSVP').forEach(function (r) { if (r.undangan_id !== u.id) return; if (r.acara) { var x = X[r.tamu_id] = X[r.tamu_id] || {}; (x[r.acara] = x[r.acara] || []).push(r); } else (R[r.tamu_id] = R[r.tamu_id] || []).push(r); });
    var tamu = CC.tamuDari(u.id).map(function (t) {
      var r = CC.gabungRsvp(R[t.id]); N[t.id] = 1;
      var o = { id: t.id, kode: t.kode, sapaan: t.sapaan, nama: t.nama, grup: t.grup, wa: t.nomor_wa, batas: t.batas_orang, kirim: t.status_kirim, buka: t.dibuka_pertama, status: t.status, hadir: r ? r.kehadiran : '', orang: r && r.kehadiran !== 'TIDAK' ? r.jumlah_orang : 0, jawab: r ? r.diperbarui_pada : '', masuk: t.hadir_pada, masuk_orang: t.hadir_jumlah, maks: CC.jatah(t), alat: CC.alatTamu(t).length, jawaban: r && r.banyak ? r.banyak : undefined };
      return AC ? CC.tamuPerAcara(o, t, X[t.id] || {}, AC) : o;
    });
    var ucapan = CC.env.db.all('UCAPAN').filter(function (x) { return x.undangan_id === u.id; }).reverse().map(function (x) { var o = { id: x.id, nama: x.nama, isi: x.isi, status: x.status, waktu: x.dibuat_pada }; if (x.acara) o.acara = x.acara; return o; });
    var uk = CC.undanganKeluar(u); if (AC) uk.acara = AC; return { undangan: uk, tamu: tamu, ucapan: ucapan };
  }
};
/* v2.13.0: pernikahan alur baru mencatat jawaban dan check-in per acara. RSVP lama yang belum merinci acara tetap disimpan apa adanya dengan label Gabungan. */
CC.acaraUndangan = function (u) { if (!CC.alurBaru(u) || u.jenis_acara_id !== 'pernikahan') return null; var j = CC.jenisDari(u), d = CC.bacaAcara(u).isi; return CC.acaraTujuan(j, d, 'GABUNGAN').map(function (e) { var r = CC.rincianAcara(j, d, e); return { id: e, judul: r.judul, tanggal: r.tanggal, jam: r.jam, zona: r.zona, tempat: r.tempat }; }); };
CC.TUJUAN_TAMU = ['AKAD', 'RESEPSI', 'KEDUANYA'];
CC.tamuPerAcara = function (o, t, X, AC) {
  var H = CC.util.json(t.hadir_acara, {}), lama = o.hadir ? { hadir: o.hadir, orang: o.orang, jawab: o.jawab } : null, semua = []; o.tujuan = t.tujuan || ''; o.acara = {}; if (lama) o.lama = lama;
  ['AKAD', 'RESEPSI'].forEach(function (e) {
    var undang = !o.tujuan || o.tujuan === 'KEDUANYA' || o.tujuan === e, r = CC.gabungRsvp(X[e]), m = H[e]; if (!r && !m && !(undang && AC.some(function (a) { return a.id === e; }))) return;
    var x = o.acara[e] = { hadir: r ? r.kehadiran : '', orang: r && r.kehadiran !== 'TIDAK' ? r.jumlah_orang : 0, jawab: r ? r.diperbarui_pada : '', masuk: m ? m.p : '', masuk_orang: m ? m.n : 0 }; if (r && r.banyak) x.jawaban = r.banyak; if (r) semua.push(x);
  });
  if (semua.length) { var P = ['HADIR', 'RAGU', 'TIDAK'], k = P.filter(function (h) { return semua.some(function (x) { return x.hadir === h; }); })[0]; o.hadir = k; o.orang = Math.max.apply(null, semua.map(function (x) { return x.hadir === k ? x.orang : 0; })); o.jawab = semua.map(function (x) { return x.jawab; }).sort().pop(); delete o.jawaban; }
  return o;
};
/* jatah perangkat satu link: 1 untuk link pribadi, lebih untuk link grup */
CC.jatah = function (t) { return Math.max(1, Math.floor(Number(t.maks_perangkat) || 1)); };
CC.alatTamu = function (t) { var a = CC.util.json(t.perangkat, []); return Array.isArray(a) ? a : []; };
CC.alatSah = function (v) { return typeof v === 'string' && /^[A-Za-z0-9]{16,32}$/.test(v) ? v : ''; };
/* link grup bisa berisi beberapa jawaban (satu per perangkat): yang hadir dijumlahkan */
CC.gabungRsvp = function (l) {
  if (!l || !l.length) return null; if (l.length === 1 && !l[0].nama) return l[0];
  var h = l.filter(function (r) { return r.kehadiran === 'HADIR'; }), a = l.slice().sort(function (x, y) { return x.diperbarui_pada < y.diperbarui_pada ? 1 : -1; }), k = h.length ? 'HADIR' : l.some(function (r) { return r.kehadiran === 'RAGU'; }) ? 'RAGU' : 'TIDAK';
  return { kehadiran: k, jumlah_orang: l.reduce(function (s, r) { return s + (r.kehadiran === k ? r.jumlah_orang : 0); }, 0), diperbarui_pada: a[0].diperbarui_pada, banyak: a.map(function (r) { return { nama: r.nama || '', hadir: r.kehadiran, orang: r.kehadiran === 'TIDAK' ? 0 : r.jumlah_orang, waktu: r.diperbarui_pada }; }) };
};
CC.cekTamu = function (p) {
  var U = CC.util, f = {}, nama = U.teks(p.nama, 100).replace(/\s+/g, ' '), wa = U.wa(p.wa), b = p.batas === undefined || p.batas === '' || p.batas === null ? 2 : Math.floor(Number(p.batas));
  if (!nama) f.nama = 'Nama wajib diisi';
  if (wa === null) f.wa = 'Nomor WA tidak valid';
  if (!(b >= 1 && b <= 50)) f.batas = 'Isi 1 sampai 50';
  var d = {}; if (p.maks !== undefined && p.maks !== '' && p.maks !== null) { d.maks_perangkat = Math.floor(Number(p.maks)); if (!(d.maks_perangkat >= 1 && d.maks_perangkat <= 1000)) f.maks = 'Isi 1 sampai 1000'; }
  if (p.tujuan !== undefined && p.tujuan !== null) { var tj = String(p.tujuan).toUpperCase().trim(); if (tj && CC.TUJUAN_TAMU.indexOf(tj) < 0) f.tujuan = 'Pilih Akad, Resepsi, atau Keduanya'; else d.tujuan = tj; }
  return { salah: Object.keys(f).length ? f : null, data: Object.assign(d, { sapaan: U.teks(p.sapaan, 30), nama: nama, grup: U.teks(p.grup, 40), nomor_wa: wa || '', batas_orang: b }) };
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
    var t = Object.assign({ id: CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), undangan_id: u.id, kode: CC.kodeBaru(CC.kodeDipakai()), status_kirim: 'BELUM', status: 'AKTIF', hadir_jumlah: 0, dibuat_pada: CC.env.sekarang(), tujuan: CC.alurBaru(u) ? 'KEDUANYA' : '' }, c.data);
    CC.env.db.insert('TAMU', t); return { id: t.id };
  }
};
/* tamu ganti HP: daftar perangkat dikosongkan, pembuka berikutnya terdaftar lagi */
CC.A['tamu.resetPerangkat'] = { tulis: true, fn: function (ctx, p) { var u = CC.milik(ctx, p.undangan_id), t = CC.tamuPunya(ctx, u, p.id); CC.env.db.update('TAMU', t.id, { perangkat: '' }); CC.catat(ctx, 'Reset perangkat tamu', CC.util.namaTamu(t), u.slug); return true; } };
CC.A['tamu.impor'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.undangan_id), rid = CC.util.uid(p.rid) ? p.rid : CC.env.uuid().slice(0, 18), baris = Array.isArray(p.baris) ? p.baris : [];
    if (!baris.length) throw CC.galat('VALIDASI', 'Tidak ada tamu untuk diimpor.');
    if (baris.length > 500) throw CC.galat('VALIDASI', 'Maksimal 500 tamu dalam satu kiriman.');
    if (CC.env.db.get('TAMU', rid + '-0')) return { masuk: baris.length, ulang: true };
    var q = CC.kuotaTamu(u), ada = CC.tamuDari(u.id).length, pakai = CC.kodeDipakai(), t = CC.env.sekarang(), salah = [], baru = [];
    baris.forEach(function (b, i) { var c = CC.cekTamu(b || {}); if (c.salah) salah.push(i + 1); else baru.push(Object.assign({ id: rid + '-' + baru.length, undangan_id: u.id, kode: CC.kodeBaru(pakai), status_kirim: 'BELUM', status: 'AKTIF', hadir_jumlah: 0, dibuat_pada: t, tujuan: CC.alurBaru(u) ? 'KEDUANYA' : '' }, c.data)); });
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
    if (CC.TUJUAN_TAMU.indexOf(p.tujuan) > -1) patch.tujuan = p.tujuan;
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
    var AC = CC.acaraUndangan(u);
    if (AC) {
      var ac = p.acara || (AC.length === 1 ? AC[0].id : ''), H = CC.util.json(t.hadir_acara, {}), nm = CC.util.namaTamu(t), simpan = function () { var K = Object.keys(H).map(function (k) { return H[k]; }).sort(function (a, b) { return a.p < b.p ? -1 : 1; }); CC.env.db.update('TAMU', t.id, { hadir_acara: K.length ? JSON.stringify(H) : '', hadir_pada: K.length ? K[0].p : '', hadir_jumlah: K.length ? K[0].n : 0 }); };
      if (!AC.some(function (x) { return x.id === ac; })) throw CC.galat('VALIDASI', 'Pilih acara: Akad atau Resepsi.'); if (p.batal) { delete H[ac]; simpan(); return { nama: nm, batal: true }; } if (t.status === 'DICABUT') throw CC.galat('DITOLAK', 'Link tamu ini sudah dicabut.');
      if (t.tujuan && t.tujuan !== 'KEDUANYA' && t.tujuan !== ac) throw CC.galat('DITOLAK', nm + ' tidak diundang ke acara ini.'); if (H[ac]) return { nama: nm, sudah: true, pada: H[ac].p, jumlah: H[ac].n, acara: ac };
      H[ac] = { p: CC.env.sekarang(), n: Math.max(1, Math.min(50, Math.floor(Number(p.jumlah)) || 1)) }; simpan(); return { nama: nm, jumlah: H[ac].n, acara: ac };
    }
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
/* pemilik undangan & admin yang sedang masuk boleh membuka tanpa mengurangi jatah tamu */
CC.pemilikMembuka = function (ctx, u) { var s = ctx && ctx.token ? CC.bacaSesi(ctx.token) : null; return !!s && (s.pengguna.id === u.pemilik_id || s.pengguna.peran === 'ADMIN'); };
CC.tamuPublik = function (p, ctx) {
  var q = CC.cariTempat(p.slug), u = q && q.u; if (!u || u.status !== 'TERBIT' || (CC.alurBaru(u) && !CC.tampilPenempatan(q.pn))) throw CC.galat('TIDAK_ADA', 'Undangan tidak tersedia.');
  var k = String(p.kode || ''), t = /^[A-Za-z0-9]{10}$/.test(k) ? CC.tamuDari(u.id).filter(function (x) { return x.kode === k && x.status === 'AKTIF'; })[0] : null;
  var hak = t && q.pn ? CC.hakTamu(q.pn, t) : null; if (!t || (hak && !hak.length)) throw CC.galat('TIDAK_ADA', 'Link undangan tidak dikenali.');
  if (CC.privat(u) && CC.alatTamu(t).indexOf(CC.alatSah(p.alat) || '-') < 0 && !CC.pemilikMembuka(ctx, u)) throw CC.galat('TERKUNCI', 'Undangan ini hanya bisa dibuka di perangkat penerimanya.');
  return { u: u, t: t, pn: q.pn, hak: hak };
};
CC.A['publik.desain'] = {
  publik: true, fn: function (ctx, p) {
    var q = CC.cariTempat(p.slug), u = q && q.u, x = q && q.pn;
    if (!u) return { keadaan: 'TIDAK_ADA' };
    if (u.status !== 'TERBIT') return { keadaan: u.status === 'NONAKTIF' ? 'BERAKHIR' : 'BELUM' };
    if (CC.alurBaru(u) && !CC.tampilPenempatan(x)) return { keadaan: x && x.status === 'ARSIP' && Number(x.versi_terbit) ? 'BERAKHIR' : 'BELUM' };
    var d = x ? CC.desainTamu(x, ctx && ctx.hak) : CC.env.desain.baca('UNDANGAN', u.id, 'TERBIT'); if (!d) return { keadaan: 'BELUM' };
    var o = x ? { keadaan: 'ADA', slug: x.slug || u.slug, judul: CC.judulTempat(u, x), gambar: x.gambar || u.gambar_pratinjau, tanggal: ((CC.util.json(x.ringkas, {}).acara || [])[0] || {}).tanggal || '', batas_rsvp: x.batas_rsvp || u.batas_rsvp, versi: Number(x.versi_terbit), tujuan: x.tujuan, desain: d.isi } : { keadaan: 'ADA', slug: u.slug, judul: u.judul_pratinjau || u.judul, gambar: CC.gambarWa(d.isi) || u.gambar_pratinjau, tanggal: u.tanggal_acara, batas_rsvp: u.batas_rsvp, versi: u.versi_terbit, desain: d.isi };
    if (CC.privat(u) && !(ctx && ctx.boleh)) { o.keadaan = 'PRIVAT'; o.muat = CC.util.muat(o.desain); delete o.desain; delete o.batas_rsvp; }        // isi undangan tidak pernah dikirim sebelum perangkatnya diperiksa
    return o;
  }
};
/* pintu undangan privat: memeriksa perangkat, mendaftarkannya bila jatah masih ada, lalu baru menyerahkan isi undangan */
CC.masukPrivat = function (ctx, p, tulis) {
  var q = CC.cariTempat(p.slug), u = q && q.u, hak = null; if (!u || u.status !== 'TERBIT' || (CC.alurBaru(u) && !CC.tampilPenempatan(q.pn))) return CC.A['publik.desain'].fn(ctx, p);
  var beri = function (pemilik) { var d = CC.A['publik.desain'].fn({ boleh: true, hak: hak }, p), t = CC.A['publik.tamu'].fn(ctx, p); return Object.assign(d, { pemilik: pemilik ? 1 : 0, masuk: t }); }, tolak = function (a) { return { keadaan: 'TERKUNCI', alasan: a, tampil: CC.util.json(u.layar_privat, null) }; };
  var k = String(p.kode || ''), t = /^[A-Za-z0-9]{10}$/.test(k) ? CC.tamuDari(u.id).filter(function (x) { return x.kode === k && x.status === 'AKTIF'; })[0] : null, alat = CC.alatSah(p.alat); if (t && q.pn) { hak = CC.hakTamu(q.pn, t); if (!hak.length) t = null; } if (!CC.privat(u)) return beri(false); if (CC.pemilikMembuka(ctx, u)) return beri(true); if (!t) return tolak('TANPA_KODE'); if (!alat) return tolak('TANPA_SIMPAN');
  var a = CC.alatTamu(t); if (a.indexOf(alat) > -1) return beri(false); if (a.length >= CC.jatah(t)) return tolak('PENUH'); if (!tulis) return undefined;
  a.push(alat); CC.env.db.update('TAMU', t.id, { perangkat: JSON.stringify(a) }); return beri(false);
};
CC.A['publik.masuk'] = { publik: true, tulis: true, tunggu: 10000, cepat: function (ctx, p) { return CC.masukPrivat(ctx, p, false); }, fn: function (ctx, p) { return CC.masukPrivat(ctx, p, true); } };
/* RSVP: link pribadi satu jawaban; link grup di undangan privat satu jawaban per perangkat */
CC.linkGrup = function (o) { return CC.privat(o.u) && CC.jatah(o.t) > 1; };
CC.idRsvp = function (o, p, acara) { return 'r-' + o.t.id + (acara && acara !== 'UTAMA' ? '-' + acara : '') + (CC.linkGrup(o) ? '-' + (CC.alatSah(p.alat) || 'pemilik') : ''); };
CC.ucapanPublik = function (id, pn) { return CC.env.db.all('UCAPAN').filter(function (x) { return x.undangan_id === id && x.status === 'TAMPIL' && (!pn || pn.tujuan === 'GABUNGAN' || !x.acara || x.acara === pn.tujuan); }).slice(-60).reverse().map(function (x) { return { nama: x.nama, isi: x.isi, waktu: x.dibuat_pada }; }); };
CC.A['publik.tamu'] = {
  publik: true, fn: function (ctx, p) {
    var o = null, u, pn = null;
    try { o = CC.tamuPublik(p, ctx); u = o.u; pn = o.pn; } catch (e) { if (e.code === 'TERKUNCI') return { tamu: null, ucapan: [] }; var q = CC.cariTempat(p.slug); u = q && q.u; pn = q && q.pn; if (!u || u.status !== 'TERBIT' || (CC.alurBaru(u) && !CC.tampilPenempatan(pn))) return { tamu: null, ucapan: [] }; }
    var r = null;
    if (!o && CC.privat(u) && !CC.pemilikMembuka(ctx, u)) return { tamu: null, ucapan: [] };
    if (o) r = CC.env.db.get('RSVP', CC.idRsvp(o, p, pn && o.hak.length === 1 ? o.hak[0] : ''));
    if (o && pn && o.hak.length > 1) r = null;
    var hasil = {
      tamu: o ? { nama: CC.util.namaTamu(o.t), batas: o.t.batas_orang, bersama: CC.linkGrup(o) ? 1 : 0, rsvp: r ? { kehadiran: r.kehadiran, jumlah: r.jumlah_orang, nama: r.nama || '' } : null } : null,
      ditutup: CC.lewatBatas(u, pn), ucapan: CC.ucapanPublik(u.id, pn)
    };
    if (o && pn) {
      var AR = CC.util.json(pn.ringkas, {}).acara || []; hasil.tamu.acara = o.hak.map(function (e) { var a = AR.filter(function (y) { return y.id === e; })[0] || {}, x = CC.env.db.get('RSVP', CC.idRsvp(o, p, e)); return { id: e, nama: a.judul || '', tanggal: a.tanggal || '', rsvp: x ? { kehadiran: x.kehadiran, jumlah: x.jumlah_orang, nama: x.nama || '' } : null }; });
      if (!CC.privat(u) && pn.tujuan === 'GABUNGAN' && o.hak.length < AR.length) { var ds = CC.desainTamu(pn, o.hak); if (ds) hasil.desain = ds.isi; }       // tamu satu acara tidak melihat jadwal acara lain
    }
    return hasil;
  }
};
CC.lewatBatas = function (u, pn) { var b = (pn && pn.batas_rsvp) || u.batas_rsvp; return !!(b && b < CC.env.hariIni()); };
CC.A['publik.dibuka'] = {
  publik: true, tulis: true, tunggu: 1500,       // hanya catatan: bila server sibuk, browser tamu mengirimnya lagi nanti
  cepat: function (ctx, p) { var o = CC.tamuPublik(p, ctx); return o.t.dibuka_pertama ? true : undefined; },
  fn: function (ctx, p) { var o = CC.tamuPublik(p, ctx); if (!o.t.dibuka_pertama) CC.env.db.update('TAMU', o.t.id, { dibuka_pertama: CC.env.sekarang(), status_kirim: 'TERKIRIM' }); return true; }
};
CC.A['publik.rsvp'] = {
  publik: true, tulis: true, fn: function (ctx, p) {
    var o = CC.tamuPublik(p, ctx), db = CC.env.db, grup = CC.linkGrup(o), nama = grup ? CC.util.teks(p.nama, 60).replace(/\s+/g, ' ') : '';
    var acara = ''; if (o.pn) { acara = p.acara ? String(p.acara) : o.hak.length === 1 ? o.hak[0] : ''; if (o.hak.indexOf(acara) < 0) throw CC.galat(p.acara ? 'DITOLAK' : 'VALIDASI', p.acara ? 'Link ini tidak berlaku untuk acara tersebut.' : 'Pilih acara yang dijawab.'); }
    if (!CC.env.batas('r_' + (grup ? CC.idRsvp(o, p, acara) : o.t.kode + acara), 12, 300)) throw CC.galat('BATAS', 'Terlalu sering mengubah jawaban. Coba lagi beberapa menit lagi.');
    if (CC.lewatBatas(o.u, o.pn)) throw CC.galat('DITUTUP', 'Batas waktu konfirmasi sudah lewat.');
    if (['HADIR', 'TIDAK', 'RAGU'].indexOf(p.kehadiran) < 0) throw CC.galat('VALIDASI', 'Pilih kehadiran Anda.');
    var n = p.kehadiran === 'TIDAK' ? 0 : Math.floor(Number(p.jumlah));
    if (p.kehadiran !== 'TIDAK' && !(n >= 1 && n <= o.t.batas_orang)) throw CC.galat('VALIDASI', 'Jumlah orang 1 sampai ' + o.t.batas_orang + '.');
    if (grup && !nama) throw CC.galat('VALIDASI', 'Tulis nama Anda.');
    var id = CC.idRsvp(o, p, acara), d = { kehadiran: p.kehadiran, jumlah_orang: n, diperbarui_pada: CC.env.sekarang() }; if (grup) d.nama = nama;
    if (db.get('RSVP', id)) db.update('RSVP', id, d); else db.insert('RSVP', Object.assign({ id: id, undangan_id: o.u.id, tamu_id: o.t.id, acara: acara === 'UTAMA' ? '' : acara }, d));
    return Object.assign({ kehadiran: d.kehadiran, jumlah: n, nama: nama }, acara ? { acara: acara } : {});
  }
};
CC.A['publik.ucapan'] = {
  publik: true, tulis: true, fn: function (ctx, p) {
    var o = CC.tamuPublik(p, ctx), isi = CC.util.teks(p.isi, 500), db = CC.env.db, grup = CC.linkGrup(o), jw = grup ? db.get('RSVP', CC.idRsvp(o, p, o.pn ? o.hak[0] : '')) || (o.pn && o.hak[1] && db.get('RSVP', CC.idRsvp(o, p, o.hak[1]))) : null;
    if (CC.util.uid(p.rid) && db.get('UCAPAN', p.rid)) return CC.ucapanPublik(o.u.id, o.pn);
    if (!isi) throw CC.galat('VALIDASI', 'Tulis ucapan terlebih dahulu.');
    if (db.all('UCAPAN').filter(function (x) { return x.tamu_id === o.t.id; }).length >= 5 * (grup ? CC.jatah(o.t) : 1)) throw CC.galat('BATAS', 'Maksimal 5 ucapan untuk setiap tamu.');
    db.insert('UCAPAN', { id: CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), undangan_id: o.u.id, tamu_id: o.t.id, nama: (jw && jw.nama) || CC.util.namaTamu(o.t), isi: isi, status: 'TAMPIL', dibuat_pada: CC.env.sekarang(), acara: o.pn && o.pn.tujuan !== 'GABUNGAN' ? o.pn.tujuan : '' });
    return CC.ucapanPublik(o.u.id, o.pn);
  }
};
CC.A['publik.draf'] = {
  publik: true, fn: function (ctx, p) {
    var o = CC.env.bukaToken(p.draf), u = o && o.d ? CC.env.db.get('UNDANGAN', o.d) : null;
    if (!u || u.status === 'HAPUS') return { keadaan: 'TIDAK_ADA' };
    if (o.p) { var x = CC.env.db.get('PENEMPATAN', o.p); if (!x || x.undangan_id !== u.id || CC.AKTIF.indexOf(x.status) < 0) return { keadaan: 'TIDAK_ADA' }; var jn = CC.jenisDari(u), dt = CC.bacaAcara(u).isi; return { keadaan: 'ADA', draf: true, slug: x.slug || u.slug, judul: CC.judulTempat(u, x), tujuan: x.tujuan, batas_rsvp: x.batas_rsvp || u.batas_rsvp, desain: CC.rakitPenempatan(x, jn, dt, CC.bacaDraf(x)) }; }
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
