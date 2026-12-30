/* Logika_Penempatan.gs — v2.13.0: akses jenis acara, kuota template aktif, data acara bersama, dan penempatan desain (gabungan / akad / resepsi).
   Satu penempatan = satu keluaran undangan dengan tautan sendiri. ID-nya tetap ("<undangan>-a"), jadi klik ganda dan kiriman ulang tidak pernah menambah pemakaian.
   Undangan lama tanpa kolom alur tidak disentuh dan dihitung sebagai satu pemakaian. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};
CC.alurBaru = function (u) { return String((u && u.alur) || '') === 'baru'; };
CC.sederhana = function (p) { return p.peran !== 'ADMIN' && String(p.alur || '') === 'sederhana'; };
CC.HURUF_TUJUAN = { GABUNGAN: 'g', AKAD: 'a', RESEPSI: 'r' };

/* ---------- akses jenis acara. Kolom kosong = belum disetel (perilaku lama, semua boleh); "[]" = sengaja dikosongkan */
CC.aksesJenis = function (p) { var s = p.akses_jenis; if (s === undefined || s === null || s === '') return null; var a = CC.util.json(s, []); return Array.isArray(a) ? a : []; };
CC.bolehJenis = function (p, id) { if (p.peran === 'ADMIN') return true; var a = CC.aksesJenis(p); return a === null || a.indexOf(id) > -1; };
CC.cekJenis = function (p, id, baru) {
  var j = CC.env.db.get('JENIS_ACARA', id); if (!j) throw CC.galat('VALIDASI', 'Pilih jenis acara.');
  if (!CC.bolehJenis(p, id)) throw CC.galat('AKSES', 'Akun ini belum mendapat akses ' + j.nama + '. Hubungi admin untuk membukanya.');
  if (baru && j.status !== 'AKTIF' && p.peran !== 'ADMIN') throw CC.galat('AKSES', 'Jenis acara ' + j.nama + ' sedang tidak tersedia. Hubungi admin.');
  return j;
};
CC.jenisUtama = function (p) { var a = CC.aksesJenis(p), J = CC.env.db.all('JENIS_ACARA').filter(function (j) { return j.status === 'AKTIF' && CC.bolehJenis(p, j.id); }), u = J.filter(function (j) { return j.id === p.jenis_utama; })[0]; return u ? u.id : a === null ? 'pernikahan' : J.length ? J[0].id : ''; };

/* ---------- kuota template aktif, selalu dihitung dari catatan penempatan */
CC.AKTIF = ['DRAF', 'TERBIT', 'NONAKTIF'];
CC.penempatanDari = function (id) { return CC.env.db.all('PENEMPATAN').filter(function (x) { return x.undangan_id === id && x.status !== 'HAPUS'; }); };
CC.kuotaTemplat = function (p) { var n = Math.floor(Number(p && p.maks_template)); return p && String(p.maks_template || '') !== '' && n >= 1 ? n : null; };
/* saat beralih gabungan ↔ terpisah kedua kelompok sempat ada bersamaan; yang dihitung kelompok terbesar, yaitu dampak bersihnya */
CC.hitungBaris = function (L) { var g = 0, p = 0; L.forEach(function (x) { if (CC.AKTIF.indexOf(x.status) < 0) return; if (x.tujuan === 'GABUNGAN') g++; else p++; }); return Math.max(g, p); };
CC.pakaiTemplat = function (pid) { var P = {}, n = 0; CC.env.db.all('PENEMPATAN').forEach(function (x) { (P[x.undangan_id] = P[x.undangan_id] || []).push(x); }); CC.env.db.all('UNDANGAN').forEach(function (u) { if (u.pemilik_id === pid && u.status !== 'HAPUS') n += CC.alurBaru(u) ? CC.hitungBaris(P[u.id] || []) : 1; }); return n; };
CC.pesanKuota = function (n, m) { return 'Anda sudah menggunakan ' + n + ' dari ' + m + ' template. Ganti salah satu desain atau hubungi admin untuk menambah kuota.'; };
CC.cekKuota = function (pid, tambah) { var p = CC.env.db.get('PENGGUNA', pid), m = CC.kuotaTemplat(p), n = CC.pakaiTemplat(pid); if (tambah > 0 && m !== null && n + tambah > m) throw CC.galat('KUOTA_TEMPLAT', CC.pesanKuota(n, m), { pakai: n, maks: m }); return { pakai: n, maks: m }; };
CC.cekKuotaBaris = function (u, sesudah) { return CC.cekKuota(u.pemilik_id, CC.hitungBaris(sesudah) - CC.hitungBaris(CC.penempatanDari(u.id))); };
CC.kuotaKeluar = function (p) { return { pakai: CC.pakaiTemplat(p.id), maks: CC.kuotaTemplat(p) }; };
CC.rincianKuota = function (pid) {
  var o = []; CC.env.db.all('UNDANGAN').forEach(function (u) {
    if (u.pemilik_id !== pid || u.status === 'HAPUS') return; if (!CC.alurBaru(u)) return o.push({ undangan_id: u.id, judul: u.judul, tujuan: 'Undangan lama', nama: CC.namaTemplat(u.template_asal_id) || 'Desain sendiri', status: u.status, dihitung: 1, slug: u.slug });
    CC.penempatanDari(u.id).forEach(function (x) { o.push({ id: x.id, undangan_id: u.id, judul: u.judul, tujuan: CC.NAMA_TUJUAN[x.tujuan], nama: x.template_nama, status: x.status, dihitung: CC.AKTIF.indexOf(x.status) > -1 ? 1 : 0, slug: x.slug || u.slug }); });
  }); return o;
};
CC.namaTemplat = function (id) { if (!id) return ''; var t = CC.env.db.get('TEMPLATE', id) || CC.env.db.get('TEMPLATE', 'bawaan-' + id), k = CC.kodeBawaan(id) || (CC.KODE_BAWAAN.indexOf(id) > -1 ? id : ''); return (t && t.nama) || (k && typeof Templat !== 'undefined' ? Templat.TEMA[k].nama : ''); };
CC.A['kuota.rincian'] = { fn: function (ctx, p) { var id = p.id && ctx.me.peran === 'ADMIN' ? p.id : ctx.me.id, u = CC.env.db.get('PENGGUNA', id); if (!u) throw CC.galat('TIDAK_ADA', 'Pengguna tidak ditemukan.'); return Object.assign(CC.kuotaKeluar(u), { rincian: CC.rincianKuota(id) }); } };
/* dampak perubahan akses, kuota, atau alur dihitung sebelum admin menyimpan */
CC.A['pengguna.dampak'] = { admin: true, fn: function (ctx, p) {
  var u = CC.env.db.get('PENGGUNA', p.id); if (!u) throw CC.galat('TIDAK_ADA', 'Pengguna tidak ditemukan.'); var a = Array.isArray(p.akses_jenis) ? p.akses_jenis : null, m = Math.floor(Number(p.maks_template)) || null, J = {}, L = CC.env.db.all('UNDANGAN').filter(function (x) { return x.pemilik_id === u.id && x.status !== 'HAPUS'; }), n = CC.pakaiTemplat(u.id);
  CC.env.db.all('JENIS_ACARA').forEach(function (j) { J[j.id] = j.nama; });
  return { pakai: n, maks: m, lebih: m ? Math.max(0, n - m) : 0, undangan: L.length, lama: L.filter(function (x) { return !CC.alurBaru(x); }).length, luar: a === null ? [] : L.filter(function (x) { return a.indexOf(x.jenis_acara_id) < 0; }).map(function (x) { return { judul: x.judul, jenis: J[x.jenis_acara_id] || '-', status: x.status, slug: x.slug }; }), rincian: CC.rincianKuota(u.id) };
} };

/* ---------- hak pakai berkas: milik pemilik undangan atau pustaka bersama. Berkas yang sudah tersimpan sebelumnya tetap boleh. */
CC.cekAset = function (ctx, u, baru, lama) {
  var L = {}; CC.refDi(lama).forEach(function (r) { L[r] = 1; }); var B = CC.refDi(baru).filter(function (r) { return !L[r]; }); if (!B.length) return; var A = {}; CC.env.db.all('ASET').forEach(function (a) { A[a.berkas_id] = a; });
  B.forEach(function (r) { var m = /^drv:([\w-]+):(\w+):/.exec(r), a = A[m[1]]; if (!a || a.status !== 'AKTIF' || /^(TEMPLATE|PRATINJAU)$/.test(a.jenis) || a.format !== m[2] || !(!a.pemilik_id || a.pemilik_id === u.pemilik_id || (ctx.me.peran === 'ADMIN' && a.pemilik_id === ctx.me.id))) throw CC.galat('DILARANG', 'Salah satu foto atau musik bukan milik akun ini.'); });
};

/* ---------- data acara */
CC.pemilikDari = function (u) { return CC.env.db.get('PENGGUNA', u.pemilik_id) || { id: u.pemilik_id, peran: 'PENGGUNA' }; };
CC.jenisDari = function (u) { var j = CC.env.db.get('JENIS_ACARA', u.jenis_acara_id); if (!j) throw CC.galat('TIDAK_ADA', 'Jenis acara undangan ini sudah tidak ada. Hubungi admin.'); return CC.jenisKeluar(j); };
CC.milikBaru = function (ctx, id) { var u = CC.milik(ctx, id); if (!CC.alurBaru(u)) throw CC.galat('VALIDASI', 'Undangan ini memakai editor lama.'); return u; };
CC.bacaAcara = function (u) { var d = CC.env.desain.baca('ACARA', u.id, 'DRAF'); return d || { versi: 0, rid: '', isi: CC.acaraKosong(CC.jenisDari(u)) }; };
CC.penempatanKeluar = function (x, u) { var r = CC.util.json(x.ringkas, {}); return { id: x.id, undangan_id: x.undangan_id, tujuan: x.tujuan, slug: x.slug || u.slug, template_id: x.template_id, template_versi: Number(x.template_versi) || 0, nama: x.template_nama, varian: x.varian || 'foto', status: x.status, versi_terbit: Number(x.versi_terbit) || 0, berubah: Number(x.versi_terbit) ? (x.sidik_data !== x.sidik_terbit ? 'data' : String(x.beda) === '1' ? 'desain' : '') : '', gambar: x.gambar || '', batas_rsvp: x.batas_rsvp || '', acara: r.acara || [], ai: String(x.ai) === '1' ? 1 : 0, pembaruan: CC.versiTemplat(x.template_id) > (Number(x.template_versi) || 0) ? 1 : 0 }; };
CC.versiTemplat = function (id) { var t = CC.env.db.get('TEMPLATE', id); return t && t.status === 'TERBIT' ? Number(t.versi) || 0 : 0; };
CC.paketAcara = function (u) { var d = CC.bacaAcara(u), j = CC.jenisDari(u); return { undangan: CC.undanganKeluar(u), data: d.isi, versi: d.versi, jenis: j, kelengkapan: CC.kelengkapan(j, d.isi), kuota: CC.kuotaKeluar(CC.pemilikDari(u)) }; };
CC.A['acara.ambil'] = { fn: function (ctx, p) { return CC.paketAcara(CC.milikBaru(ctx, p.id)); } };
CC.LANGKAH = /^(NANTI:)?[1-5]$|^SELESAI$/;
CC.A['acara.simpan'] = { tulis: true, fn: function (ctx, p) {
  var db = CC.env.db, u = null, jenis, t = CC.env.sekarang(), baru = false, kini = null;
  if (p.id) u = CC.milikBaru(ctx, p.id);
  else {
    if (!CC.sederhana(ctx.me) && ctx.me.peran !== 'ADMIN') throw CC.galat('DILARANG', 'Alur pengisian ini belum diaktifkan untuk akun Anda.');
    if (CC.util.uid(p.rid)) { u = db.get('UNDANGAN', p.rid); if (u) u = CC.milikBaru(ctx, p.rid); }
    /* tab kedua atau kiriman ulang melanjutkan draf yang sama, kecuali pelanggan memang meminta acara tambahan */
    if (!u && !p.tambahan) u = db.all('UNDANGAN').filter(function (x) { return x.pemilik_id === ctx.me.id && x.status !== 'HAPUS' && CC.alurBaru(x) && x.jenis_acara_id === (p.jenis || CC.jenisUtama(ctx.me)); })[0] || null;
    if (u) { kini = CC.bacaAcara(u); if (kini.versi && !(CC.util.uid(p.rid) && kini.rid === p.kirim)) throw CC.galat('KONFLIK', 'Data ini sudah mulai diisi di tab atau perangkat lain.', { id: u.id }); }
  }
  if (!u) {
    var jid = p.jenis || CC.jenisUtama(ctx.me); if (!jid) throw CC.galat('AKSES', 'Akun Anda belum mendapat akses jenis acara. Hubungi admin.'); jenis = CC.jenisKeluar(CC.cekJenis(ctx.me, jid, true));
    var punya = db.all('UNDANGAN').filter(function (x) { return x.pemilik_id === ctx.me.id && x.status !== 'HAPUS'; }).length; if (punya >= ctx.me.kuota_undangan) throw CC.galat('KUOTA', 'Kuota undangan Anda sudah penuh (' + ctx.me.kuota_undangan + '). Hubungi admin untuk menambah.');
    baru = true; u = { id: CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), slug: '', slug_lama: '[]', pemilik_id: ctx.me.id, jenis_acara_id: jid, template_asal_id: '', judul: jenis.nama, tanggal_acara: '', status: 'DRAF', versi_terbit: 0, warna: '', gambar_pratinjau: '', dibuat_pada: t, diperbarui_pada: t, alur: 'baru', mode: 'GABUNGAN', mode_draf: '', langkah: '1' };
  } else { jenis = CC.jenisDari(u); CC.cekJenis(ctx.me, u.jenis_acara_id); }
  kini = kini || (baru ? null : CC.bacaAcara(u)); var v = kini ? kini.versi : 0;
  if (v && Number(p.versi) !== v && !p.paksa && !(p.kirim && kini.rid === p.kirim)) throw CC.galat('KONFLIK', 'Data acara sudah diubah di tab atau perangkat lain.', { id: u.id });
  if (kini && p.kirim && kini.rid === p.kirim) return CC.hasilAcara(u, jenis, kini.isi, v);
  var d = CC.bersihAcara(jenis, p.data); CC.cekAset(ctx, u, d, kini ? kini.isi : null);
  var judul = CC.judulDari(jenis, d.acara) || jenis.nama, ubah = { judul: judul, tanggal_acara: CC.tanggalTerdekat(jenis, d), gambar_pratinjau: d.foto === 'tanpa' ? '' : d.acara.foto_utama || d.acara.foto_pria || '' }; if (CC.LANGKAH.test(p.langkah || '')) ubah.langkah = p.langkah;
  if (baru) { u.slug = CC.slugBaru(judul); Object.assign(u, ubah); CC.env.desain.tulis('ACARA', u.id, 'DRAF', 1, CC.util.teks(p.kirim, 48), d); db.insert('UNDANGAN', u); CC.catat(ctx, 'Mulai undangan', judul, u.slug); return CC.hasilAcara(db.get('UNDANGAN', u.id), jenis, d, 1); }
  CC.env.desain.tulis('ACARA', u.id, 'DRAF', v + 1, CC.util.teks(p.kirim, 48), d);
  if (!u.versi_terbit && judul !== u.judul && u.slug !== CC.slugDasar(judul)) { var pr = CC.slugDasar(u.judul); if (u.slug === pr || u.slug.indexOf(pr + '-') === 0) ubah.slug = CC.slugBaru(judul, u.id); }
  if (Object.keys(ubah).some(function (k) { return ubah[k] !== u[k]; })) { ubah.diperbarui_pada = t; db.update('UNDANGAN', u.id, ubah); }
  CC.penempatanDari(u.id).forEach(function (x) { var s = CC.sidikData(jenis, d, x), y = { sidik_data: s }; if (!Number(x.versi_terbit)) y.ringkas = JSON.stringify(CC.ringkasAcara(jenis, d, x.tujuan)); if (s !== x.sidik_data || (y.ringkas && y.ringkas !== x.ringkas)) db.update('PENEMPATAN', x.id, y); });
  return CC.hasilAcara(db.get('UNDANGAN', u.id), jenis, d, v + 1);
} };
CC.hasilAcara = function (u, jenis, d, v) { return { id: u.id, versi: v, undangan: CC.undanganKeluar(u), kelengkapan: CC.kelengkapan(jenis, d) }; };
CC.tanggalTerdekat = function (jenis, d) { return CC.acaraTujuan(jenis, d, 'GABUNGAN').map(function (e) { return CC.rincianAcara(jenis, d, e).tanggal; }).filter(CC.util.tanggalSah).sort()[0] || ''; };
CC.sidikData = function (jenis, d, x) { return CC.sidik(CC.lingkup(jenis, d, x.tujuan, x.varian)); };
CC.A['acara.langkah'] = { tulis: true, fn: function (ctx, p) { var u = CC.milikBaru(ctx, p.id); if (!CC.LANGKAH.test(p.langkah || '')) throw CC.galat('VALIDASI', 'Langkah tidak dikenal.'); CC.env.db.update('UNDANGAN', u.id, { langkah: p.langkah }); return true; } };

/* ---------- katalog menurut hak akun pemilik undangan */
CC.cocokPaket = function (t, o) { var L = String(t.paket || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean); return !L.length || L.indexOf(String(o.paket || '').trim().toLowerCase()) > -1; };
CC.cakupanTemplat = function (t) { var c = CC.util.json(t && t.cakupan, null); return Array.isArray(c) && c.length ? c.filter(function (x) { return CC.TUJUAN.indexOf(x) > -1; }) : CC.TUJUAN.slice(); };
CC.aiTemplat = function (t) { return String((t && t.jenis_templat) || '') === 'AI'; };
CC.bolehTemplat = function (o, jid, t) { return !!t && !CC.kodeBawaan(t.id) && t.status === 'TERBIT' && t.jenis_acara_id === jid && (!t.pemilik_id || t.pemilik_id === o.id) && Number(t.versi) > 0 && CC.cocokPaket(t, o); };
CC.templatPilihan = function (o, jid) {
  var L = CC.KODE_BAWAAN.map(function (k) { var T = Templat.TEMA[k], t = CC.env.db.get('TEMPLATE', 'bawaan-' + k), ubah = t && Number(t.versi) > 0 && t.jenis_acara_id === jid; if (t && (t.status !== 'TERBIT' || !CC.cocokPaket(t, o))) return null; return { id: 'bawaan-' + k, kode: k, nama: (t && t.nama) || T.nama, kategori: (t && t.kategori) || T.kategori, warna: ubah ? CC.util.json(t.warna, T.tema.warna) : Object.assign({ templat: k }, T.tema.warna), gambar: (t && t.gambar) || '', versi: ubah ? Number(t.versi) : 0, cakupan: CC.cakupanTemplat(t), foto: (t && t.foto) || 'keduanya', ai: 0 }; }).filter(Boolean);
  return CC.env.db.all('TEMPLATE').filter(function (t) { return CC.bolehTemplat(o, jid, t); }).reverse().map(function (t) { return { id: t.id, kode: '', nama: t.nama, kategori: t.kategori, warna: CC.util.json(t.warna, null), gambar: t.gambar || '', versi: Number(t.versi) || 0, cakupan: CC.cakupanTemplat(t), foto: t.foto || 'keduanya', ai: CC.aiTemplat(t) ? 1 : 0, sendiri: t.pemilik_id ? 1 : 0 }; }).concat(L);
};
/* desain dasar sebuah template. Izin diperiksa ulang di sini untuk setiap jalur: coba, pakai, ganti, duplikat */
CC.dasarTemplat = function (o, jenis, id) {
  var t = CC.templatPilihan(o, jenis.id).filter(function (x) { return x.id === id; })[0]; if (!t) throw CC.galat('TIDAK_ADA', 'Template ini tidak tersedia untuk akun Anda.'); var r = CC.env.db.get('TEMPLATE', id), d;
  if (t.ai) { d = CC.env.desain.baca('TEMPLATE', id, 'V' + t.versi); if (!d || !d.isi.ai) throw CC.galat('TIDAK_ADA', 'Berkas template tidak ditemukan.'); d = d.isi; }
  else if (t.kode && !t.versi) d = CC.dasarBawaan(t.kode, jenis); else { d = CC.env.desain.baca('TEMPLATE', id, 'TERBIT'); if (!d || !d.isi.bagian) throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.'); d = CC.salin(d.isi); d.acara = {}; delete d.disimpan; }
  d.izin = CC.util.json(r && r.izin, {}); return { t: t, dasar: d };
};
CC.konteksKatalog = function (ctx, p) { var u = p.undangan_id ? CC.milikBaru(ctx, p.undangan_id) : null, o = u ? CC.pemilikDari(u) : ctx.me, jid = u ? u.jenis_acara_id : p.jenis || CC.jenisUtama(ctx.me); var j = CC.cekJenis(ctx.me, jid); return { u: u, o: o, jenis: CC.jenisKeluar(j) }; };
CC.A['katalog.list'] = { fn: function (ctx, p) { var k = CC.konteksKatalog(ctx, p); return { jenis: k.jenis.id, templat: CC.templatPilihan(k.o, k.jenis.id) }; } };
CC.A['katalog.ambil'] = { fn: function (ctx, p) { var k = CC.konteksKatalog(ctx, p), h = CC.dasarTemplat(k.o, k.jenis, p.id); return { templat: h.t, dasar: h.dasar }; } };

/* ---------- penempatan */
CC.penempatanMilik = function (ctx, id) { var x = CC.env.db.get('PENEMPATAN', id); if (!x || x.status === 'HAPUS') throw CC.galat('TIDAK_ADA', 'Desain undangan tidak ditemukan.'); return { x: x, u: CC.milikBaru(ctx, x.undangan_id) }; };
CC.kunciUbah = function (d) { return d.t + '@' + d.tv + '@' + (d.varian || 'foto'); };
CC.saringUbahan = function (dasar, ubah) { var o = {}; Object.keys(ubah || {}).forEach(function (id) { var s = {}; s[id] = ubah[id]; try { Object.assign(o, CC.bersihUbahan(dasar, s)); } catch (e) { } }); return o; };
CC.ubahanAwal = function (draf, dasar) { var k = CC.kunciUbah(draf), U = draf.ubah || {}; if (U[k]) return U[k]; var a = Object.keys(U).filter(function (x) { return x.indexOf(draf.t + '@') === 0 && x.split('@').pop() === draf.varian; }).sort(function (x, y) { return Number(y.split('@')[1]) - Number(x.split('@')[1]); })[0]; return a ? CC.saringUbahan(dasar, U[a]) : {}; };
CC.bacaDraf = function (x) { var d = CC.env.desain.baca('PENEMPATAN', x.id, 'DRAF'), b = CC.env.desain.baca('PENEMPATAN', x.id, 'DASAR'); if (!d || !b) throw CC.galat('TIDAK_ADA', 'Desain belum tersimpan. Pilih template lagi.'); return { versi: d.versi, rid: d.rid, isi: d.isi, dasar: b.isi }; };
CC.rakitPenempatan = function (x, jenis, data, f, tujuan) { var d = CC.rakit(f.dasar, jenis, data, { tujuan: tujuan || x.tujuan, varian: f.isi.varian, ubahan: f.isi.ubah[CC.kunciUbah(f.isi)] || {}, musik: f.isi.musik || null }); return d.ai ? d : CC.peranBuang(d); };
CC.namaAlamat = function (u, tujuan) { return CC.slugBaru((u.slug || CC.slugDasar(u.judul)).slice(0, 40).replace(/-+$/, '') + '-' + tujuan.toLowerCase()); };
CC.A['penempatan.pakai'] = { tulis: true, fn: function (ctx, p) {
  var u = CC.milikBaru(ctx, p.undangan_id), db = CC.env.db, tuj = String(p.tujuan || 'GABUNGAN'), o = CC.pemilikDari(u); CC.cekJenis(ctx.me, u.jenis_acara_id); var jenis = CC.jenisDari(u);
  if (CC.TUJUAN.indexOf(tuj) < 0 || (tuj !== 'GABUNGAN' && !CC.nikah(jenis))) throw CC.galat('VALIDASI', 'Tujuan undangan tidak dikenal.');
  var klp = CC.kelompok(tuj), mode = u.mode || 'GABUNGAN'; if (klp !== mode && klp !== u.mode_draf) throw CC.galat('VALIDASI', klp === 'TERPISAH' ? 'Tekan Pisahkan Akad dan Resepsi terlebih dahulu.' : 'Tekan Gabungkan terlebih dahulu.');
  var h = CC.dasarTemplat(o, jenis, p.template_id); if (h.t.cakupan.indexOf(tuj) < 0) throw CC.galat('VALIDASI', 'Template ini tidak mendukung undangan ' + CC.NAMA_TUJUAN[tuj] + '.');
  var L = CC.penempatanDari(u.id), id = u.id + '-' + CC.HURUF_TUJUAN[tuj], ada = db.get('PENEMPATAN', id), aktif = ada && CC.AKTIF.indexOf(ada.status) > -1, varian = h.t.foto === 'tanpa' ? 'tanpa' : h.t.foto === 'wajib' ? 'foto' : p.varian === 'tanpa' ? 'tanpa' : 'foto', data = CC.bacaAcara(u).isi;
  if (!aktif) CC.cekKuotaBaris(u, L.filter(function (x) { return x.id !== id; }).concat([{ tujuan: tuj, status: 'DRAF' }]));       // sebelum apa pun ditulis
  var f = ada ? CC.env.desain.baca('PENEMPATAN', id, 'DRAF') : null, d = f ? CC.salin(f.isi) : { ubah: {}, musik: null };
  if (aktif && d.t === h.t.id && Number(d.tv) === h.t.versi && d.varian === varian) return CC.penempatanKeluar(ada, u);          // klik ganda atau template yang sama
  d.t = h.t.id; d.tv = h.t.versi; d.varian = varian; var k = CC.kunciUbah(d), aw = CC.ubahanAwal(d, h.dasar); delete d.ubah[k]; d.ubah[k] = aw; var K = Object.keys(d.ubah); while (K.length > 30) delete d.ubah[K.shift()];
  var lamaD = f && CC.env.desain.baca('PENEMPATAN', id, 'DASAR'); if (lamaD && lamaD.isi.kustom) CC.riwayatTulis({ id: id }, { versi: f.versi, isi: { bagian: [], draf: f.isi, dasar: lamaD.isi } }, 'sendiri', 'Sebelum ganti template');
  CC.env.desain.tulis('PENEMPATAN', id, 'DASAR', (f ? f.versi : 0) + 1, '', h.dasar); CC.env.desain.tulis('PENEMPATAN', id, 'DRAF', (f ? f.versi : 0) + 1, CC.util.teks(p.rid, 48), d);
  var r = { template_id: h.t.id, template_versi: h.t.versi, template_nama: h.t.nama, varian: varian, ai: h.t.ai ? '1' : '', beda: '1', diperbarui_pada: CC.env.sekarang() }; r.sidik_data = CC.sidikData(jenis, data, { tujuan: tuj, varian: varian });
  if (ada) { if (!aktif) r.status = Number(ada.versi_terbit) && ada.status === 'ARSIP' && klp === mode ? 'TERBIT' : 'DRAF'; db.update('PENEMPATAN', id, r); }
  else db.insert('PENEMPATAN', Object.assign({ id: id, undangan_id: u.id, pemilik_id: u.pemilik_id, tujuan: tuj, slug: tuj === 'GABUNGAN' ? '' : CC.namaAlamat(u, tuj), slug_lama: '[]', status: 'DRAF', versi_terbit: 0, gambar: '', batas_rsvp: '', sidik_terbit: '', ringkas: JSON.stringify(CC.ringkasAcara(jenis, data, tuj)), dibuat_pada: CC.env.sekarang() }, r));
  var uu = { warna: h.dasar.ai ? '' : CC.warnaDari(h.dasar) }; if (!/^(SELESAI)$/.test(u.langkah || '')) uu.langkah = 'SELESAI'; db.update('UNDANGAN', u.id, uu);
  CC.catat(ctx, ada && aktif ? 'Ganti template' : 'Pakai template', u.judul, CC.NAMA_TUJUAN[tuj] + ': ' + h.t.nama); return CC.penempatanKeluar(db.get('PENEMPATAN', id), db.get('UNDANGAN', u.id));
} };
CC.A['penempatan.ambil'] = { fn: function (ctx, p) { var h = CC.penempatanMilik(ctx, p.id), f = CC.bacaDraf(h.x), a = CC.bacaAcara(h.u); return { penempatan: CC.penempatanKeluar(h.x, h.u), undangan: CC.undanganKeluar(h.u), jenis: CC.jenisDari(h.u), data: a.isi, versi_data: a.versi, dasar: f.dasar, versi: f.versi, varian: f.isi.varian, musik: f.isi.musik || null, ubahan: f.isi.ubah[CC.kunciUbah(f.isi)] || {} }; } };
/* mode sederhana: hanya posisi, ukuran, gambar pengganti, dan visibilitas yang diizinkan. Struktur desain tidak pernah diterima dari browser. */
CC.A['penempatan.ubah'] = { tulis: true, fn: function (ctx, p) {
  var h = CC.penempatanMilik(ctx, p.id), f = CC.bacaDraf(h.x); CC.cekJenis(ctx.me, h.u.jenis_acara_id); if (p.desain !== undefined || p.dasar !== undefined || p.bagian !== undefined) throw CC.galat('DILARANG', 'Struktur desain tidak bisa diubah dari mode ini.');
  if (p.rid && f.rid === p.rid) return { versi: f.versi }; if (Number(p.versi) !== f.versi && !p.paksa) throw CC.galat('KONFLIK', 'Tampilan ini sudah diubah di tab atau perangkat lain.');
  if (p.templat && p.templat !== f.isi.t) throw CC.galat('KONFLIK', 'Template sudah diganti di tab lain. Muat ulang halaman ini.');
  var d = CC.salin(f.isi), k = CC.kunciUbah(d); if (p.ubahan !== undefined) { var b = CC.bersihUbahan(f.dasar, p.ubahan); CC.cekAset(ctx, h.u, b, d.ubah[k]); d.ubah[k] = b; } if (p.musik !== undefined) { d.musik = CC.bersihMusik(p.musik); CC.cekAset(ctx, h.u, d.musik, f.isi.musik); }
  CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DRAF', f.versi + 1, CC.util.teks(p.rid, 48), d); if (String(h.x.beda) !== '1') CC.env.db.update('PENEMPATAN', h.x.id, { beda: '1' }); return { versi: f.versi + 1 };
} };
/* memasang versi template terbaru pada draf. Yang sudah terbit tidak berubah sampai pemilik menerbitkannya. */
CC.A['penempatan.perbarui'] = { tulis: true, fn: function (ctx, p) {
  var h = CC.penempatanMilik(ctx, p.id), f = CC.bacaDraf(h.x), jenis = CC.jenisDari(h.u); CC.cekJenis(ctx.me, h.u.jenis_acara_id); var b = CC.dasarTemplat(CC.pemilikDari(h.u), jenis, h.x.template_id); if (p.jalankan && f.dasar.kustom && !p.timpa) throw CC.galat('KUSTOM', 'Desain ini sudah diubah di Editor Penuh. Memasang versi terbaru akan mengganti perubahan itu.'); var d = CC.salin(f.isi), lama = d.ubah[CC.kunciUbah(d)] || {}, E = function (x) { var o = {}; (x.ai ? x.ai.elemen || [] : CC.elemenDesain(x, {})).forEach(function (e) { o[e.id] = 1; }); return o; }, a = E(f.dasar), z = E(b.dasar), baru = CC.saringUbahan(b.dasar, lama);
  var lap = { dari: Number(d.tv) || 0, ke: b.t.versi, ditambah: Object.keys(z).filter(function (k) { return !a[k]; }), dihapus: Object.keys(a).filter(function (k) { return !z[k]; }), dilepas: Object.keys(lama).filter(function (k) { return !baru[k]; }), kustom: f.dasar.kustom ? 1 : 0 }; if (!p.jalankan) return lap;
  CC.riwayatTulis({ id: h.x.id }, { versi: f.versi, isi: { bagian: [], draf: f.isi, dasar: f.dasar } }, 'sendiri', 'Sebelum pembaruan template'); d.tv = b.t.versi; d.ubah[CC.kunciUbah(d)] = baru;
  CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DASAR', f.versi + 1, '', b.dasar); CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DRAF', f.versi + 1, '', d); CC.env.db.update('PENEMPATAN', h.x.id, { template_versi: b.t.versi, beda: '1' }); return lap;
} };
CC.A['penempatan.riwayat'] = { fn: function (ctx, p) { return CC.riwayat(CC.penempatanMilik(ctx, p.id).x.id).slice().reverse().map(function (x) { return { s: x.s, c: x.c, w: x.w, j: x.j, n: x.n }; }); } };
CC.A['penempatan.kembali'] = { tulis: true, fn: function (ctx, p) {
  var h = CC.penempatanMilik(ctx, p.id), f = CC.bacaDraf(h.x), x = CC.riwayat(h.x.id).filter(function (y) { return y.s === p.s && y.c === Number(p.c); })[0], r = x && CC.env.desain.baca('RIWAYAT', h.x.id, x.s); if (!r || r.versi !== x.c || !r.isi.draf) throw CC.galat('TIDAK_ADA', 'Versi ini sudah tidak tersimpan.'); CC.cekJenis(ctx.me, h.u.jenis_acara_id);
  var d = CC.salin(r.isi.draf), k = CC.kunciUbah(d); d.ubah[k] = CC.bersihUbahan(r.isi.dasar, d.ubah[k] || {}); Object.keys(f.isi.ubah).forEach(function (q) { if (!d.ubah[q]) d.ubah[q] = f.isi.ubah[q]; });
  CC.riwayatTulis({ id: h.x.id }, { versi: f.versi, isi: { bagian: [], draf: f.isi, dasar: f.dasar } }, 'oto', ''); CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DASAR', f.versi + 1, '', r.isi.dasar); CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DRAF', f.versi + 1, '', d);
  CC.env.db.update('PENEMPATAN', h.x.id, { template_id: d.t, template_versi: d.tv, template_nama: CC.namaTemplat(d.t) || h.x.template_nama, varian: d.varian, ai: r.isi.dasar.ai ? '1' : '', beda: '1' }); return CC.penempatanKeluar(CC.env.db.get('PENEMPATAN', h.x.id), h.u);
} };
/* gabungan ↔ terpisah. Bila belum ada yang terbit perpindahan langsung; bila sudah, desain tujuan disiapkan dulu dan tautan lama tetap hidup sampai diterbitkan. */
CC.A['penempatan.mode'] = { tulis: true, fn: function (ctx, p) {
  var u = CC.milikBaru(ctx, p.undangan_id), db = CC.env.db, m = p.mode === 'TERPISAH' ? 'TERPISAH' : 'GABUNGAN', kini = u.mode || 'GABUNGAN', L = CC.penempatanDari(u.id); if (m === 'TERPISAH' && !CC.nikah({ id: u.jenis_acara_id })) throw CC.galat('VALIDASI', 'Pemisahan hanya untuk pernikahan.');
  if (m === kini) { if (u.mode_draf) { L.forEach(function (x) { if (CC.kelompok(x.tujuan) === u.mode_draf && CC.AKTIF.indexOf(x.status) > -1) db.update('PENEMPATAN', x.id, { status: Number(x.versi_terbit) ? 'WARISAN' : 'ARSIP' }); }); db.update('UNDANGAN', u.id, { mode_draf: '' }); CC.catat(ctx, 'Batalkan peralihan', u.judul, ''); } }
  else if (L.some(function (x) { return CC.kelompok(x.tujuan) === kini && CC.AKTIF.indexOf(x.status) > -1 && Number(x.versi_terbit); })) db.update('UNDANGAN', u.id, { mode_draf: m });
  else { L.forEach(function (x) { if (CC.kelompok(x.tujuan) === kini && CC.AKTIF.indexOf(x.status) > -1) db.update('PENEMPATAN', x.id, { status: 'ARSIP' }); }); db.update('UNDANGAN', u.id, { mode: m, mode_draf: '' }); }
  return CC.undanganKeluar(db.get('UNDANGAN', u.id));
} };
CC.A['penempatan.terbit'] = { tulis: true, fn: function (ctx, p) {
  var u = CC.milikBaru(ctx, p.undangan_id), db = CC.env.db, jenis = CC.jenisDari(u), data = CC.bacaAcara(u).isi, L = CC.penempatanDari(u.id), ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 10), G = p.gambar && typeof p.gambar === 'object' ? p.gambar : {}, kini = u.mode || 'GABUNGAN'; CC.cekJenis(ctx.me, u.jenis_acara_id);
  var X = ids.map(function (id) { var x = L.filter(function (y) { return y.id === id; })[0]; if (!x || CC.AKTIF.indexOf(x.status) < 0) throw CC.galat('TIDAK_ADA', 'Desain yang dipilih tidak aktif.'); return x; }); if (!X.length) throw CC.galat('VALIDASI', 'Pilih desain yang akan diterbitkan.');
  var alih = X.some(function (x) { return CC.kelompok(x.tujuan) !== kini; }), lamaL = L.filter(function (x) { return CC.kelompok(x.tujuan) === kini && CC.AKTIF.indexOf(x.status) > -1; });
  if (alih) { var siap = L.filter(function (x) { return CC.kelompok(x.tujuan) === u.mode_draf && CC.AKTIF.indexOf(x.status) > -1; }); if (!u.mode_draf || X.some(function (x) { return CC.kelompok(x.tujuan) !== u.mode_draf; }) || siap.length !== X.length) throw CC.galat('VALIDASI', 'Peralihan harus diterbitkan bersama untuk semua desain yang disiapkan.'); if (!p.konfirmasi) throw CC.galat('KONFIRMASI', 'Konfirmasi peralihan tautan terlebih dahulu.', { tautan: lamaL.map(function (x) { return x.slug || u.slug; }), tamu: CC.tamuDari(u.id).length, tanpa_tujuan: CC.tamuDari(u.id).filter(function (t) { return !t.tujuan; }).length }); }
  var salah = {}; X.forEach(function (x) { var k = CC.kurangAcara(jenis, data, x.tujuan); if (k.length) salah[x.tujuan] = k.map(function (y) { return y.label; }); }); if (Object.keys(salah).length) throw CC.galat('BELUM_LENGKAP', Object.keys(salah).map(function (t) { return CC.NAMA_TUJUAN[t] + ': lengkapi ' + salah[t].join(', '); }).join('. ') + '.', { kurang: salah });
  var siapTulis = X.map(function (x) {       // semua disusun dan diperiksa dulu, baru ditulis bersama
    var f = CC.bacaDraf(x), g = typeof G[x.id] === 'string' && /^drv:[\w-]{5,80}:jpg:0$/.test(G[x.id]) ? G[x.id] : ''; if (g && !db.all('ASET').some(function (a) { return a.berkas_id === g.split(':')[1] && a.jenis === 'PRATINJAU' && (a.pemilik_id === ctx.me.id || a.pemilik_id === u.pemilik_id); })) g = '';
    var susun = function (t) { var d = CC.rakitPenempatan(x, jenis, data, f, t); if (d.ai) delete d.ai.elemen; if (g) d.pratinjau = { ref: g }; if (!d.ai) d = CC.bersihDesain(d); return d; }, o = { x: x, f: f, g: g, d: susun(), sisi: [] };
    if (x.tujuan === 'GABUNGAN' && CC.nikah(jenis) && CC.acaraTujuan(jenis, data, 'GABUNGAN').length > 1) o.sisi = ['AKAD', 'RESEPSI'].map(function (t) { return { m: 'TERBIT_' + t, d: susun(t) }; }); return o;
  });
  siapTulis.forEach(function (o) {
    var x = o.x, v = (Number(x.versi_terbit) || 0) + 1, t = CC.env.sekarang(); CC.env.desain.tulis('PENEMPATAN', x.id, 'TERBIT', v, '', o.d); o.sisi.forEach(function (s) { CC.env.desain.tulis('PENEMPATAN', x.id, s.m, v, '', s.d); });
    CC.riwayatTulis({ id: x.id }, { versi: o.f.versi, isi: { bagian: [], draf: o.f.isi, dasar: o.f.dasar } }, 'terbit', '');
    db.update('PENEMPATAN', x.id, { status: 'TERBIT', versi_terbit: v, gambar: o.g || x.gambar || '', beda: '', sidik_data: CC.sidikData(jenis, data, x), sidik_terbit: CC.sidikData(jenis, data, x), ringkas: JSON.stringify(CC.ringkasAcara(jenis, data, x.tujuan)), diperbarui_pada: t });
  });
  var uu = { versi_terbit: (u.versi_terbit || 0) + 1, status: 'TERBIT', judul_pratinjau: CC.judulDari(jenis, data.acara) || u.judul, diperbarui_pada: CC.env.sekarang() };
  if (alih) { lamaL.forEach(function (x) { db.update('PENEMPATAN', x.id, { status: Number(x.versi_terbit) ? 'WARISAN' : 'ARSIP' }); }); uu.mode = u.mode_draf; uu.mode_draf = ''; }
  db.update('UNDANGAN', u.id, uu); CC.catat(ctx, 'Terbitkan undangan', u.judul, X.map(function (x) { return CC.NAMA_TUJUAN[x.tujuan]; }).join(', ')); return CC.undanganKeluar(db.get('UNDANGAN', u.id));
} };
CC.A['penempatan.arsip'] = { tulis: true, fn: function (ctx, p) { var h = CC.penempatanMilik(ctx, p.id); if (h.x.status === 'ARSIP') return CC.undanganKeluar(h.u); if (Number(h.x.versi_terbit) && !p.konfirmasi) throw CC.galat('KONFIRMASI', 'Tautan ini akan berhenti berfungsi.', { tautan: [h.x.slug || h.u.slug] }); CC.env.db.update('PENEMPATAN', h.x.id, { status: 'ARSIP', diperbarui_pada: CC.env.sekarang() }); CC.catat(ctx, 'Arsipkan desain', h.u.judul, CC.NAMA_TUJUAN[h.x.tujuan]); return CC.undanganKeluar(h.u); } };
CC.A['penempatan.pulihkan'] = { tulis: true, fn: function (ctx, p) {
  var h = CC.penempatanMilik(ctx, p.id), x = h.x, k = CC.kelompok(x.tujuan); if (CC.AKTIF.indexOf(x.status) > -1) return CC.undanganKeluar(h.u); if (k !== (h.u.mode || 'GABUNGAN') && k !== h.u.mode_draf) throw CC.galat('VALIDASI', k === 'TERPISAH' ? 'Tekan Pisahkan Akad dan Resepsi terlebih dahulu.' : 'Tekan Gabungkan terlebih dahulu.'); CC.cekJenis(ctx.me, h.u.jenis_acara_id);
  CC.cekKuotaBaris(h.u, CC.penempatanDari(h.u.id).map(function (y) { return y.id === x.id ? { tujuan: y.tujuan, status: 'DRAF' } : y; })); CC.env.db.update('PENEMPATAN', x.id, { status: Number(x.versi_terbit) && x.status === 'ARSIP' && k === (h.u.mode || 'GABUNGAN') ? 'TERBIT' : 'DRAF', diperbarui_pada: CC.env.sekarang() }); CC.catat(ctx, 'Pulihkan desain', h.u.judul, CC.NAMA_TUJUAN[x.tujuan]); return CC.undanganKeluar(h.u);
} };
CC.A['penempatan.atur'] = { tulis: true, fn: function (ctx, p) {
  var h = CC.penempatanMilik(ctx, p.id), s = CC.util.teks(p.slug, 60).toLowerCase(), f = {}, kini = h.x.slug || h.u.slug; if (s !== kini) { var g = CC.cekSlug(s, h.x.slug ? h.x.id : h.u.id); if (g) f.slug = g; } if (p.batas_rsvp && !CC.util.tanggalSah(p.batas_rsvp)) f.batas_rsvp = 'Tanggal tidak valid'; if (Object.keys(f).length) throw CC.galat('VALIDASI', 'Periksa isian yang ditandai.', f);
  var y = { batas_rsvp: p.batas_rsvp || '' }, T = h.x.slug ? 'PENEMPATAN' : 'UNDANGAN', r = h.x.slug ? h.x : h.u; if (s !== kini) { var l = CC.util.json(r.slug_lama, []).filter(function (q) { return q !== s; }); l.push(kini); var z = { slug: s, slug_lama: JSON.stringify(l.slice(-10)) }; CC.env.db.update(T, r.id, z); } CC.env.db.update('PENEMPATAN', h.x.id, y); return CC.undanganKeluar(CC.env.db.get('UNDANGAN', h.u.id));
} };
CC.duplikatBaru = function (ctx, u, p) {
  var db = CC.env.db, rid = CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), o = CC.pemilikDari(u); if (db.get('UNDANGAN', rid)) return CC.undanganKeluar(CC.milik(ctx, rid)); CC.cekJenis(ctx.me, u.jenis_acara_id); var L = CC.penempatanDari(u.id).filter(function (x) { return CC.kelompok(x.tujuan) === (u.mode || 'GABUNGAN') && CC.AKTIF.indexOf(x.status) > -1; });
  if (db.all('UNDANGAN').filter(function (x) { return x.pemilik_id === u.pemilik_id && x.status !== 'HAPUS'; }).length >= o.kuota_undangan) throw CC.galat('KUOTA', 'Kuota undangan sudah penuh (' + o.kuota_undangan + '). Hubungi admin untuk menambah.'); CC.cekKuota(u.pemilik_id, CC.hitungBaris(L));
  var t = CC.env.sekarang(), n = Object.assign({}, u, { id: rid, slug: CC.slugBaru(u.judul), slug_lama: '[]', status: 'DRAF', versi_terbit: 0, privat: '', mode_draf: '', dibuat_pada: t, diperbarui_pada: t }), a = CC.bacaAcara(u), siap = L.map(function (x) { return { x: x, f: CC.bacaDraf(x) }; }); CC.env.desain.tulis('ACARA', rid, 'DRAF', 1, '', a.isi); db.insert('UNDANGAN', n);
  siap.forEach(function (y) { var id = rid + '-' + CC.HURUF_TUJUAN[y.x.tujuan]; CC.env.desain.tulis('PENEMPATAN', id, 'DASAR', 1, '', y.f.dasar); CC.env.desain.tulis('PENEMPATAN', id, 'DRAF', 1, '', y.f.isi); db.insert('PENEMPATAN', Object.assign({}, y.x, { id: id, undangan_id: rid, slug: y.x.tujuan === 'GABUNGAN' ? '' : CC.namaAlamat(n, y.x.tujuan), slug_lama: '[]', status: 'DRAF', versi_terbit: 0, sidik_terbit: '', gambar: '', dibuat_pada: t })); }); CC.catat(ctx, 'Duplikat undangan', u.judul, n.slug); return CC.undanganKeluar(db.get('UNDANGAN', rid));
};
/* undangan lama → alur baru, hanya atas permintaan admin. Desain lama tetap utuh di tempatnya, jadi bisa dikembalikan. */
CC.A['acara.alihkan'] = { admin: true, tulis: true, fn: function (ctx, p) {
  var u = CC.milik(ctx, p.id), db = CC.env.db; if (CC.alurBaru(u)) return CC.undanganKeluar(u); if (CC.penempatanDari(u.id).length && !p.ulang) { db.update('UNDANGAN', u.id, { alur: 'baru' }); return CC.undanganKeluar(db.get('UNDANGAN', u.id)); }
  var f = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF'), tb = CC.env.desain.baca('UNDANGAN', u.id, 'TERBIT'), jenis = CC.jenisDari(u); if (!f) throw CC.galat('TIDAK_ADA', 'Desain undangan tidak ditemukan.'); var s = f.isi, x = CC.acaraKosong(jenis), cari = function (t) { return s.bagian.filter(function (b) { return b.tipe === t && !b.sembunyi; })[0]; }, isi = function (t) { return (cari(t) || {}).isi || {}; };
  x.acara = Object.assign(x.acara, s.acara); if (CC.nikah(jenis)) { x.acara.zona_resepsi = s.acara.zona || 'WITA'; x.ada = { akad: s.acara.tanggal || s.acara.tempat ? 1 : 0, resepsi: s.acara.tanggal_resepsi || s.acara.tempat_resepsi ? 1 : 0 }; } x.galeri = isi('galeri').foto || []; x.cerita = isi('cerita').item || []; x.rekening = isi('amplop').item || []; x.alamat_kado = isi('amplop').alamat || ''; x.kutipan = isi('pembuka').teks || ''; x.sumber = isi('pembuka').sumber || ''; x.video = isi('video').url || ''; x.dresscode = { teks: isi('dresscode').teks || '', warna: isi('dresscode').warna || [] }; x.musik = s.musik || null; x = CC.bersihAcara(jenis, x);
  var id = u.id + '-g', dasar = CC.salin(s); dasar.acara = {}; delete dasar.pratinjau; delete dasar.disimpan; var d = { t: 'milik-' + u.id.slice(0, 40), tv: 1, varian: 'foto', musik: null, ubah: {} }; d.ubah[CC.kunciUbah(d)] = {}; CC.env.desain.tulis('ACARA', u.id, 'DRAF', 1, '', x); CC.env.desain.tulis('PENEMPATAN', id, 'DASAR', 1, '', dasar); CC.env.desain.tulis('PENEMPATAN', id, 'DRAF', 1, '', d); if (tb) CC.env.desain.tulis('PENEMPATAN', id, 'TERBIT', u.versi_terbit || 1, '', tb.isi);
  var sd = CC.sidikData(jenis, x, { tujuan: 'GABUNGAN', varian: 'foto' }); if (!db.get('PENEMPATAN', id)) db.insert('PENEMPATAN', { id: id, undangan_id: u.id, pemilik_id: u.pemilik_id, tujuan: 'GABUNGAN', slug: '', slug_lama: '[]', template_id: d.t, template_versi: 1, template_nama: 'Desain lama', varian: 'foto', status: u.versi_terbit ? 'TERBIT' : 'DRAF', versi_terbit: u.versi_terbit || 0, gambar: CC.gambarWa(tb ? tb.isi : s), batas_rsvp: '', sidik_data: sd, sidik_terbit: sd, beda: '', ai: '', ringkas: JSON.stringify(CC.ringkasAcara(jenis, x, 'GABUNGAN')), dibuat_pada: CC.env.sekarang(), diperbarui_pada: CC.env.sekarang() });
  db.update('UNDANGAN', u.id, { alur: 'baru', mode: 'GABUNGAN', mode_draf: '', langkah: 'SELESAI' }); CC.catat(ctx, 'Alihkan ke alur baru', u.judul, u.slug); return CC.undanganKeluar(db.get('UNDANGAN', u.id));
} };

/* ---------- halaman publik: alamat → undangan + penempatan, lalu hak tamu */
CC.cariTempat = function (slug) {
  slug = String(slug || '').toLowerCase(); if (!slug) return null; var u = CC.cariPublik(slug); if (u && !CC.alurBaru(u)) return { u: u, pn: null }; if (u) return { u: u, pn: CC.penempatanDari(u.id).filter(function (x) { return x.tujuan === 'GABUNGAN'; })[0] || null };
  var P = CC.env.db.all('PENEMPATAN').filter(function (x) { return x.slug && x.status !== 'HAPUS'; }), x = P.filter(function (y) { return y.slug === slug; })[0] || P.filter(function (y) { return CC.util.json(y.slug_lama, []).indexOf(slug) > -1; })[0]; u = x && CC.env.db.get('UNDANGAN', x.undangan_id); return u && u.status !== 'HAPUS' && CC.alurBaru(u) ? { u: u, pn: x } : null;
};
CC.tampilPenempatan = function (x) { return !!x && Number(x.versi_terbit) > 0 && x.status !== 'ARSIP'; };
/* acara yang boleh dilihat seorang tamu pada penempatan ini. Tamu tanpa tujuan hanya mendapat undangan gabungan (termasuk versi gabungan lama). */
CC.hakTamu = function (x, t) { var E = (CC.util.json(x.ringkas, {}).acara || []).map(function (e) { return e.id; }), k = String((t && t.tujuan) || ''); if (x.tujuan !== 'GABUNGAN') return (k === 'KEDUANYA' || k === x.tujuan) ? E : []; if (k === 'AKAD' || k === 'RESEPSI') return E[0] === 'UTAMA' ? E : E.filter(function (e) { return e === k; }); return E; };
CC.desainTamu = function (x, hak) { var E = CC.util.json(x.ringkas, {}).acara || []; if (x.tujuan === 'GABUNGAN' && E.length > 1 && hak && hak.length === 1) return CC.env.desain.baca('PENEMPATAN', x.id, 'TERBIT_' + hak[0]); return CC.env.desain.baca('PENEMPATAN', x.id, 'TERBIT'); };
CC.judulTempat = function (u, x) { var r = CC.util.json(x.ringkas, {}), a = r.acara || []; return (r.judul || u.judul) + (x.tujuan !== 'GABUNGAN' && a[0] ? ' · ' + a[0].judul : ''); };

/* ---------- v2.15.0: Editor Penuh dan template sendiri. Setiap aksi memeriksa ulang hak akun saat ini, jadi pencabutan langsung berlaku.
   Yang disimpan hanya data desain yang sudah disaring; tidak pernah HTML atau JavaScript dari pelanggan. */
CC.wajibEditor = function (ctx, tingkat) {
  var h = CC.hakEditor(ctx.me); if (!h || (tingkat === 'buat' && h !== 'buat')) throw CC.galat('DILARANG', tingkat === 'buat' ? 'Akun Anda belum mendapat izin membuat template.' : 'Akun Anda memakai Editor Terbatas.');
};
/* rujukan berkas milik paket sebuah Template AI yang boleh dipakai akun ini */
CC.asetTemplatAI = function (ctx, o, id) {
  var t = id && CC.env.db.get('TEMPLATE', id), L = []; if (!t || !CC.aiTemplat(t) || t.status === 'HAPUS') return L;
  if (ctx.me.peran !== 'ADMIN' && !CC.bolehTemplat(o, t.jenis_acara_id, t)) return L;
  for (var v = 1; v <= Math.max(Number(t.versi) || 0, Number(t.versi_draf) || 0); v++) { var d = CC.env.desain.baca('TEMPLATE', t.id, 'V' + v); if (d && d.isi.ai) Object.keys(d.isi.ai.aset || {}).forEach(function (k) { L.push(d.isi.ai.aset[k]); }); }
  return L;
};
/* gambar, video, dan musik dalam desain harus milik sendiri, milik bersama, sudah ada di desain sebelumnya, atau berasal dari template asalnya */
CC.cekAsetDesain = function (ctx, pemilikId, baru, lama, boleh) { CC.cekAset(ctx, { pemilik_id: pemilikId }, baru, [lama || {}, boleh || []]); };
CC.A['templatAI.salin'] = { fn: function (ctx, p) {
  CC.wajibEditor(ctx);
  if (p.daftar) return CC.env.db.all('TEMPLATE').filter(function (t) { return CC.aiTemplat(t) && t.status !== 'HAPUS' && Number(t.versi) && (ctx.me.peran === 'ADMIN' || (t.status === 'TERBIT' && CC.bolehJenis(ctx.me, t.jenis_acara_id) && CC.bolehTemplat(ctx.me, t.jenis_acara_id, t))); }).map(function (t) { return { id: t.id, nama: t.nama, jenis_acara_id: t.jenis_acara_id }; });
  var t = CC.env.db.get('TEMPLATE', p.id); if (!t || !CC.aiTemplat(t) || t.status === 'HAPUS' || (ctx.me.peran !== 'ADMIN' && !(CC.bolehJenis(ctx.me, t.jenis_acara_id) && CC.bolehTemplat(ctx.me, t.jenis_acara_id, t)))) throw CC.galat('TIDAK_ADA', 'Template ini tidak tersedia untuk akun Anda.');
  var v = ctx.me.peran === 'ADMIN' ? Number(t.versi) || Number(t.versi_draf) : Number(t.versi), d = CC.env.desain.baca('TEMPLATE', t.id, 'V' + v); if (!d || !d.isi.ai) throw CC.galat('TIDAK_ADA', 'Berkas template tidak ditemukan.');
  return { id: t.id, nama: t.nama, kategori: t.kategori, jenis_acara_id: t.jenis_acara_id, isi: d.isi };
} };
CC.simpanTemplatBaru = function (ctx, p, desain) {
  var U = CC.util, admin = ctx.me.peran === 'ADMIN', platform = admin && !!p.platform, nama = U.teks(p.nama, 60); if (!nama) throw CC.galat('VALIDASI', 'Nama template wajib diisi.', { nama: 'Wajib diisi' });
  var id = U.uid(p.rid) ? p.rid : CC.env.uuid(), ada = CC.env.db.get('TEMPLATE', id); if (ada) { if (ada.pemilik_id !== (platform ? '' : ctx.me.id)) throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.'); return { id: id }; }
  if (!platform && CC.env.db.all('TEMPLATE').filter(function (t) { return t.pemilik_id === ctx.me.id && t.status !== 'HAPUS'; }).length >= 30) throw CC.galat('KUOTA', 'Maksimal 30 template pribadi.');
  var jid = p.jenis_acara_id || CC.jenisUtama(ctx.me) || 'pernikahan'; if (!CC.env.db.get('JENIS_ACARA', jid)) jid = 'pernikahan'; if (!admin) CC.cekJenis(ctx.me, jid);
  desain.acara = {}; delete desain.pratinjau; delete desain.disimpan; delete desain.izin;
  CC.env.desain.tulis('TEMPLATE', id, 'TERBIT', 1, '', desain);
  CC.env.db.insert('TEMPLATE', { id: id, nama: nama, jenis_acara_id: jid, pemilik_id: platform ? '' : ctx.me.id, kategori: U.teks(p.kategori, 30) || 'Lainnya', warna: CC.warnaDari(desain), status: 'TERBIT', versi: 1, diperbarui_pada: CC.env.sekarang(), gambar: /^drv:[\w-]{5,80}:(jpg|png|webp):0$/.test(p.gambar || '') ? p.gambar : '', depan: '' });
  CC.catat(ctx, 'Buat template', nama, platform ? 'untuk semua' : 'pribadi'); return { id: id };
};
CC.A['template.baru'] = { tulis: true, fn: function (ctx, p) {
  CC.wajibEditor(ctx, 'buat'); var d = CC.bersihDesain(p.desain);
  CC.cekAsetDesain(ctx, ctx.me.id, d, null, CC.asetTemplatAI(ctx, ctx.me, p.dari_ai)); return CC.simpanTemplatBaru(ctx, p, d);
} };
/* salinan dibuat di server dari desain yang tersimpan; template asal tidak disentuh */
CC.A['template.duplikat'] = { tulis: true, fn: function (ctx, p) {
  CC.wajibEditor(ctx, 'buat'); var jid = p.jenis_acara_id || CC.jenisUtama(ctx.me) || 'pernikahan', bw = CC.kodeBawaan(p.id), t = CC.env.db.get('TEMPLATE', p.id), d;
  if (bw && !(t && Number(t.versi) > 0)) { if (t && t.status !== 'TERBIT' && ctx.me.peran !== 'ADMIN') throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.'); var j = CC.env.db.get('JENIS_ACARA', jid); if (!j) throw CC.galat('TIDAK_ADA', 'Jenis acara tidak ditemukan.'); d = CC.dasarBawaan(bw, CC.jenisKeluar(j)); }
  else { t = CC.templatBoleh(ctx, p.id); if (CC.aiTemplat(t)) throw CC.galat('VALIDASI', 'Template AI disalin lewat tombol Jadikan bisa diedit.'); var x = CC.env.desain.baca('TEMPLATE', p.id, 'TERBIT'); if (!x || !x.isi.bagian) throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.'); d = x.isi; jid = t.jenis_acara_id; }
  return CC.simpanTemplatBaru(ctx, Object.assign({}, p, { jenis_acara_id: jid }), CC.bersihDesain(d));
} };
/* Editor Penuh untuk desain alur sederhana: yang disunting adalah desain dasar milik undangan itu sendiri, bukan template induknya. */
/* sebelum disunting pertama kali, isian yang selama ini diisi otomatis dari Data Acara dibuat terikat ke data */
CC.siapEdit = function (dasar, jenis) {
  var d = CC.salin(dasar); d.bagian.forEach(function (b) { var i = b.isi = b.isi || {}, isi = function (k, v) { if (i[k] !== undefined && !/\{\{/.test(i[k] || '')) i[k] = v; };
    if (/^(sampul|utama)$/.test(b.tipe)) { isi('judul', jenis.format_judul); if (b.tipe === 'sampul') isi('tanggal', '{{tanggal|angka}}'); else isi('sub', '{{tanggal}}'); if (i.foto) i.foto = 'acara:foto_utama'; }
    else if (b.tipe === 'tokoh') (i.item || []).forEach(function (x) { if (x.foto && !/^acara:/.test(x.foto)) x.foto = ''; });
    else if (b.tipe === 'penutup') { isi('nama', jenis.format_judul); if (i.foto) i.foto = 'acara:foto_utama'; } });
  return d;
};
CC.A['penempatan.desain'] = { fn: function (ctx, p) {
  CC.wajibEditor(ctx); var h = CC.penempatanMilik(ctx, p.id), f = CC.bacaDraf(h.x), a = CC.bacaAcara(h.u);
  return { penempatan: CC.penempatanKeluar(h.x, h.u), undangan: CC.undanganKeluar(h.u), jenis: CC.jenisDari(h.u), data: a.isi, dasar: f.dasar.kustom || f.dasar.ai ? f.dasar : CC.siapEdit(f.dasar, CC.jenisDari(h.u)), versi: f.versi, t: f.isi.t };
} };
CC.A['penempatan.simpanDesain'] = { tulis: true, fn: function (ctx, p) {
  CC.wajibEditor(ctx); var h = CC.penempatanMilik(ctx, p.id), f = CC.bacaDraf(h.x); CC.cekJenis(ctx.me, h.u.jenis_acara_id);
  if (p.rid && f.rid === p.rid) return { versi: f.versi }; if (Number(p.versi) !== f.versi && !p.paksa && !(p.rid_lalu && f.rid === p.rid_lalu)) throw CC.galat('KONFLIK', 'Desain ini sudah diubah di tab atau perangkat lain.');
  var d = CC.bersihDesain(p.desain); d.acara = {}; delete d.pratinjau; delete d.disimpan; d.izin = f.dasar.izin || {}; d.kustom = 1;
  CC.cekAsetDesain(ctx, h.u.pemilik_id, d, f.dasar, CC.asetTemplatAI(ctx, CC.pemilikDari(h.u), h.x.template_id));
  var draf = CC.salin(f.isi); if (!f.dasar.kustom) { CC.riwayatTulis({ id: h.x.id }, { versi: f.versi, isi: { bagian: [], draf: f.isi, dasar: f.dasar } }, 'sendiri', 'Sebelum Editor Penuh'); }
  if (f.dasar.ai) draf.ubah = {};                       // hak edit lama merujuk elemen Template AI; desain baru diedit langsung
  CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DASAR', f.versi + 1, '', d); CC.env.desain.tulis('PENEMPATAN', h.x.id, 'DRAF', f.versi + 1, CC.util.teks(p.rid, 48), draf);
  CC.env.db.update('PENEMPATAN', h.x.id, { ai: '', beda: '1' }); return { versi: f.versi + 1 };
} };
