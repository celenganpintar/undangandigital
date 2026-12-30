/* Logika_Undangan.gs — undangan, desain, template, dan pustaka aset (foto, gambar bergerak, musik, font). */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};

CC.milik = function (ctx, id) {
  var u = CC.env.db.get('UNDANGAN', id);
  if (!u || u.status === 'HAPUS' || (ctx.me.peran !== 'ADMIN' && u.pemilik_id !== ctx.me.id)) throw CC.galat('TIDAK_ADA', 'Undangan tidak ditemukan.');
  return u;
};
/* aksi milik editor penuh hanya untuk undangan lama. ubah = periksa juga akses jenis acara */
CC.milikLama = function (ctx, id, ubah) { var u = CC.milik(ctx, id); if (CC.alurBaru(u)) throw CC.galat('ALUR_BARU', 'Undangan ini diatur lewat Data Acara dan Sesuaikan Tampilan.'); if (ubah && !CC.bolehJenis(ctx.me, u.jenis_acara_id)) CC.cekJenis(ctx.me, u.jenis_acara_id); return u; };
CC.undanganKeluar = function (u) { return { id: u.id, slug: u.slug, pemilik_id: u.pemilik_id, jenis_acara_id: u.jenis_acara_id, judul: u.judul, tanggal_acara: u.tanggal_acara, status: u.status, versi_terbit: u.versi_terbit, gambar_pratinjau: u.gambar_pratinjau, batas_rsvp: u.batas_rsvp, pesan_wa: u.pesan_wa, privat: CC.privat(u) ? 1 : 0, layar_privat: CC.util.json(u.layar_privat, null), alur: CC.alurBaru(u) ? 'baru' : '', mode: CC.alurBaru(u) ? u.mode || 'GABUNGAN' : '', mode_draf: u.mode_draf || '', langkah: u.langkah || '', penempatan: CC.alurBaru(u) ? CC.penempatanDari(u.id).map(function (x) { return CC.penempatanKeluar(x, u); }) : undefined, warna: CC.util.json(u.warna, null), diperbarui_pada: u.diperbarui_pada }; };
CC.slugDipakai = function (s, kecuali) { return CC.env.db.all('UNDANGAN').some(function (u) { return u.id !== kecuali && u.status !== 'HAPUS' && (u.slug === s || CC.util.json(u.slug_lama, []).indexOf(s) > -1); }) || CC.env.db.all('PENEMPATAN').some(function (x) { return x.id !== kecuali && x.status !== 'HAPUS' && x.slug && (x.slug === s || CC.util.json(x.slug_lama, []).indexOf(s) > -1); }); };
CC.slugDasar = function (dasar) { var s = CC.util.slug(dasar); if (s.length < 3 || CC.util.SLUG_SISTEM.indexOf(s) > -1) s = ('undangan-' + s).replace(/-+$/, ''); return s === 'undangan' ? 'undangan-baru' : s; };
CC.slugBaru = function (dasar, kecuali) { var s = CC.slugDasar(dasar), hasil = s, n = 2; while (CC.slugDipakai(hasil, kecuali)) { hasil = s.slice(0, 44).replace(/-+$/, '') + '-' + n; n++; } return hasil; };
CC.cekSlug = function (s, kecuali) {
  if (!/^[a-z0-9](?:[a-z0-9-]{1,48})[a-z0-9]$/.test(s) || s.indexOf('--') > -1) return 'Gunakan 3–50 huruf kecil, angka, atau tanda hubung';
  if (CC.util.SLUG_SISTEM.indexOf(s) > -1) return 'Alamat ini dipakai sistem';
  return CC.slugDipakai(s, kecuali) ? 'Alamat ini sudah dipakai undangan lain' : '';
};

/* Menyaring desain dari browser: hanya struktur & ukuran wajar yang diterima. Nilai CSS dan tautan diperiksa lagi saat ditampilkan. */
CC.BATAS_HIASAN = 80;
CC.bersihDesain = function (d) {
  var n = 0;
  function saring(v, dalam) {
    if (++n > 30000 || dalam > 9) throw CC.galat('VALIDASI', 'Desain terlalu rumit. Kurangi jumlah bagian atau hiasan.');
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'string') { if (v.length > 6000) throw CC.galat('VALIDASI', 'Ada teks yang terlalu panjang (maksimal 6000 karakter).'); return v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }
    if (Array.isArray(v)) return v.slice(0, 200).map(function (x) { return saring(x, dalam + 1); });
    if (typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { if (/^[A-Za-z0-9_]{1,40}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') o[k] = saring(v[k], dalam + 1); }); return o; }
    return null;
  }
  if (!d || typeof d !== 'object' || !Array.isArray(d.bagian) || !d.tema || typeof d.tema !== 'object' || Array.isArray(d.tema)) throw CC.galat('VALIDASI', 'Format desain tidak valid.');
  var o = saring(d, 0);
  if (!o.bagian.length || o.bagian.length > 40) throw CC.galat('VALIDASI', 'Undangan harus memiliki 1 sampai 40 bagian.');
  if (!o.tema.warna || typeof o.tema.warna !== 'object' || Array.isArray(o.tema.warna)) o.tema.warna = {};
  var l = o.latarTetap;
  if (l != null) {
    var gambar = function (r) {
      return typeof r === 'string' && /^(drv:[\w-]{5,80}:(jpg|png|webp|gif|svg):[01]|acara:[\w-]+|contoh:[\w-]+)$/.test(r);
    };
    if (typeof l !== 'object' || Array.isArray(l) ||
        (l.mode !== undefined && (typeof l.mode !== 'string' || !/^(|gambar|jalan|slide|video)$/.test(l.mode))) ||
        (l.foto != null && (!Array.isArray(l.foto) || l.foto.length > 10 || !l.foto.every(gambar))) ||
        [l.gambar,l.poster].some(function (r) { return r != null && r !== '' && !gambar(r); }) ||
        (l.video != null && l.video !== '' && (typeof l.video !== 'string' || !/^drv:[\w-]{5,80}:(mp4|webm):[01]$/.test(l.video)))) {
      throw CC.galat('VALIDASI','Periksa mode dan berkas latar bersama. Gunakan maksimal 10 foto.');
    }
  }
  var id = Object.create(null), sampul = false;
  o.bagian.forEach(function (b, urutan) {
    if (!b || CC.TIPE_BAGIAN.indexOf(b.tipe) < 0) throw CC.galat('VALIDASI', 'Ada bagian yang tidak dikenal.');
    if (b.tipe === 'sampul') {
      if (sampul) throw CC.galat('VALIDASI','Gunakan satu sampul agar undangan dapat dibuka.');
      sampul = true;
    }
    if (b.isi != null && (typeof b.isi !== 'object' || Array.isArray(b.isi))) b.isi = {};
    if (typeof b.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(b.id) || id[b.id]) b.id = 'b' + CC.env.acak(8); id[b.id] = 1;
    b.hiasan = Array.isArray(b.hiasan) ? b.hiasan : [];
    if (b.hiasan.length > CC.BATAS_HIASAN) throw CC.galat('VALIDASI','Bagian ' + (urutan+1) + ' melebihi batas ' + CC.BATAS_HIASAN + ' hiasan. Kurangi sebelum menyimpan. Draf lama tetap utuh.');
    var unik = Object.create(null);
    b.hiasan.forEach(function (h) {
      if (!h || typeof h !== 'object' || Array.isArray(h)) throw CC.galat('VALIDASI','Periksa elemen yang tidak lengkap.');
      if (typeof h.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(h.id) || unik[h.id]) h.id = 'h' + CC.env.acak(10);
      unik[h.id] = true;
    });
  });
  o.acara = o.acara && typeof o.acara === 'object' && !Array.isArray(o.acara) ? o.acara : {};
  if (JSON.stringify(o).length > 400000) throw CC.galat('VALIDASI', 'Desain terlalu besar.');
  return o;
};
CC.judulDari = function (jenis, acara) { return CC.util.teks(CC.util.isi(jenis ? jenis.format_judul : '', acara).replace(/^[\s&]+|[\s&]+$/g, ''), 120); };
CC.warnaDari = function (d) { var w = d.tema.warna || {}; return JSON.stringify({ latar: w.latar, utama: w.utama, aksen: w.aksen, templat: d.tema.templat || '' }); };

CC.A['undangan.list'] = { fn: function (ctx) {
  var daftar = CC.env.db.all('UNDANGAN').filter(function (u) { return u.status !== 'HAPUS' && u.pemilik_id === ctx.me.id; });
  if (!daftar.length) return [];
  var jumlah = Object.create(null);
  CC.env.db.all('TAMU').forEach(function (t) {
    if (t.status !== 'HAPUS') jumlah[t.undangan_id] = (jumlah[t.undangan_id] || 0) + 1;
  });
  return daftar.sort(function (a,b) { return a.dibuat_pada < b.dibuat_pada ? 1 : a.dibuat_pada > b.dibuat_pada ? -1 : 0; })
    .map(function (u) { var o = CC.undanganKeluar(u); o.jumlah_tamu = jumlah[u.id] || 0; return o; });
} };
CC.A['undangan.semua'] = { admin: true, fn: function () { var P = {}; CC.env.db.all('PENGGUNA').forEach(function (x) { P[x.id] = x.nama || x.email; }); return CC.env.db.all('UNDANGAN').filter(function (u) { return u.status !== 'HAPUS'; }).reverse().map(function (u) { var o = CC.undanganKeluar(u); o.pemilik = P[u.pemilik_id] || '-'; return o; }); } };
CC.A['undangan.buat'] = {
  tulis: true, fn: function (ctx, p) {
    var db = CC.env.db, U = CC.util;
    if (U.uid(p.rid)) { var ada = db.get('UNDANGAN', p.rid); if (ada) return CC.undanganKeluar(CC.milik(ctx, p.rid)); }     // klik ganda / kirim ulang
    var punya = db.all('UNDANGAN').filter(function (u) { return u.pemilik_id === ctx.me.id && u.status !== 'HAPUS'; }).length;
    if (punya >= ctx.me.kuota_undangan) throw CC.galat('KUOTA', 'Kuota undangan Anda sudah penuh (' + ctx.me.kuota_undangan + '). Hubungi admin untuk menambah.');
    if (CC.sederhana(ctx.me)) throw CC.galat('DILARANG', 'Isi data acara lalu pilih template dari katalog.');
    var jenis = CC.cekJenis(ctx.me, p.jenis_acara_id); if (ctx.me.peran !== 'ADMIN') CC.cekKuota(ctx.me.id, 1);
    var desain = p.desain;
    if (p.template_id) { CC.templatBoleh(ctx, p.template_id); var dt = CC.env.desain.baca('TEMPLATE', p.template_id, 'TERBIT'); if (!dt) throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.'); desain = JSON.parse(JSON.stringify(dt.isi)); }
    if (desain && p.acara && typeof p.acara === 'object') desain.acara = Object.assign({}, p.acara);
    desain = CC.bersihDesain(desain);
    var judul = CC.judulDari(jenis, desain.acara) || U.teks(p.judul, 120) || jenis.nama, t = CC.env.sekarang();
    var u = { id: U.uid(p.rid) ? p.rid : CC.env.uuid(), slug: CC.slugBaru(judul), slug_lama: '[]', pemilik_id: ctx.me.id, jenis_acara_id: jenis.id, template_asal_id: U.teks(p.template_id || p.templat, 48), judul: judul, tanggal_acara: U.tanggalSah(desain.acara.tanggal) ? desain.acara.tanggal : '', status: 'DRAF', versi_terbit: 0, warna: CC.warnaDari(desain), gambar_pratinjau: CC.sampulDari(desain), dibuat_pada: t, diperbarui_pada: t };
    CC.env.desain.tulis('UNDANGAN', u.id, 'DRAF', 1, '', desain);
    db.insert('UNDANGAN', u); CC.catat(ctx, 'Buat undangan', judul, u.slug);
    return CC.undanganKeluar(db.get('UNDANGAN', u.id));
  }
};
CC.sampulDari = function (d) {
  var a = d.acara || {}, r = '';
  d.bagian.forEach(function (b) { if (!r && (b.tipe === 'sampul' || b.tipe === 'utama') && b.isi && typeof b.isi.foto === 'string') r = b.isi.foto; });
  if (/^acara:/.test(r)) r = a[r.slice(6)] || '';
  if (!r) r = a.foto_utama || a.foto_pria || '';
  return typeof r === 'string' && /^drv:/.test(r) ? r : '';
};
/* gambar untuk pratinjau link WhatsApp, dibuat dari undangan milik pengguna saat diterbitkan */
CC.gambarWa = function (d) { var r = d && d.pratinjau && d.pratinjau.ref; return typeof r === 'string' && /^drv:[\w-]+:(jpg|png|webp):0$/.test(r) ? r : ''; };
CC.A['undangan.ambil'] = {
  fn: function (ctx, p) {
    var u = CC.milikLama(ctx, p.id), d = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF');
    if (!d) throw CC.galat('TIDAK_ADA', 'Desain undangan tidak ditemukan.');
    var j = CC.env.db.get('JENIS_ACARA', u.jenis_acara_id);
    delete d.isi.disimpan; return { undangan: CC.undanganKeluar(u), desain: d.isi, versi: d.versi, jenis: j ? CC.jenisKeluar(j) : null };
  }
};
/* Simpan otomatis. Versi dibandingkan agar dua tab tidak saling menimpa; rid mengenali kiriman ulang yang sebenarnya sudah tersimpan. */
CC.A['desain.simpan'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milikLama(ctx, p.id, true), kini = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF'), v = kini ? kini.versi : 0;
    if (kini && Number(p.versi) !== v && !p.paksa && !(p.rid_lalu && kini.rid === p.rid_lalu)) throw CC.galat('KONFLIK', 'Undangan ini sudah diubah di tab atau perangkat lain.');
    var d = CC.bersihDesain(p.desain), j = CC.env.db.get('JENIS_ACARA', u.jenis_acara_id);
    if (kini) CC.riwayatOtomatis(u, kini);
    d.disimpan = CC.env.sekarang();
    CC.env.desain.tulis('UNDANGAN', u.id, 'DRAF', v + 1, CC.util.teks(p.rid, 48), d);
    var baru = { judul: CC.judulDari(j, d.acara) || u.judul, tanggal_acara: CC.util.tanggalSah(d.acara.tanggal) ? d.acara.tanggal : '', warna: CC.warnaDari(d), gambar_pratinjau: CC.sampulDari(d) };
    /* selama belum pernah terbit dan alamatnya belum diganti manual, alamat mengikuti nama di judul */
    var otomatis = function (t) { var x = CC.slugDasar(t); return u.slug === x || (u.slug.indexOf(x + '-') === 0 && /^\d+$/.test(u.slug.slice(x.length + 1))); };
    if (!u.versi_terbit && baru.judul !== u.judul && otomatis(u.judul)) baru.slug = CC.slugBaru(baru.judul, u.id);
    if (Object.keys(baru).some(function (k) { return baru[k] !== u[k]; }) || Date.now() - Date.parse(u.diperbarui_pada) > 600000) { baru.diperbarui_pada = CC.env.sekarang(); CC.env.db.update('UNDANGAN', u.id, baru); }
    return { versi: v + 1, slug: baru.slug || u.slug };
  }
};
/* ---------- riwayat versi: salinan desain di tab DESAIN (induk RIWAYAT). Tempatnya tetap 15 per undangan dan dipakai bergantian,
   jadi tidak menumpuk. Setiap jenis punya jatah sendiri supaya simpan otomatis tidak menggusur versi yang disimpan sendiri. */
CC.JATAH_RIWAYAT = { oto: 6, terbit: 4, sendiri: 5 };
CC.riwayat = function (id) { var d = CC.env.desain.baca('RIWAYAT', id, 'INDEKS'); return d && Array.isArray(d.isi.daftar) ? d.isi.daftar : []; };
CC.riwayatTulis = function (u, d, jenis, nama) {
  var L = CC.riwayat(u.id), kini = CC.env.sekarang(), sama = L.filter(function (x) { return x.v === d.versi; })[0], i, tempat, isiL, buang;
  if (sama && (jenis === 'oto' || sama.j === jenis) && !nama) return;                          // isi yang sama tidak disalin dua kali
  isiL = L.filter(function (x) { return x.j === jenis; }); buang = isiL.length >= CC.JATAH_RIWAYAT[jenis] ? isiL[0] : null;
  if (buang) tempat = buang.s; else for (i = 0; i < 15 && !tempat; i++) if (!L.some(function (x) { return x.s === 'V' + i; })) tempat = 'V' + i;
  if (!tempat) { buang = L[0]; tempat = buang.s; }
  var cap = Math.max(Date.now(), L.length ? L[L.length - 1].c + 1 : 0);
  CC.env.desain.tulis('RIWAYAT', u.id, tempat, cap, '', d.isi);
  L = L.filter(function (x) { return x !== buang; }).concat([{ s: tempat, c: cap, v: d.versi, w: jenis === 'terbit' ? kini : d.isi.disimpan || u.diperbarui_pada || kini, j: jenis, n: nama || '', b: d.isi.bagian.length }]);
  CC.env.desain.tulis('RIWAYAT', u.id, 'INDEKS', cap, '', { daftar: L });
};
/* salinan otomatis paling cepat tiap 10 menit, berisi keadaan sebelum perubahan ini */
CC.riwayatOtomatis = function (u, kini) { var L = CC.riwayat(u.id), z = L[L.length - 1]; if (kini.versi > 1 && (!z || Date.now() - z.c > 600000)) CC.riwayatTulis(u, kini, 'oto', ''); };
CC.A['riwayat.list'] = { fn: function (ctx, p) { return CC.riwayat(CC.milikLama(ctx, p.id).id).slice().reverse().map(function (x) { return { s: x.s, c: x.c, w: x.w, j: x.j, n: x.n, b: x.b }; }); } };
CC.A['riwayat.ambil'] = { fn: function (ctx, p) {
  var u = CC.milikLama(ctx, p.id), x = CC.riwayat(u.id).filter(function (y) { return y.s === p.s && y.c === Number(p.c); })[0], d = x && CC.env.desain.baca('RIWAYAT', u.id, x.s);
  if (!d || d.versi !== x.c) throw CC.galat('TIDAK_ADA', 'Versi ini sudah tidak tersimpan.'); delete d.isi.disimpan; return d.isi;
} };
CC.A['riwayat.simpan'] = { tulis: true, fn: function (ctx, p) {
  var u = CC.milikLama(ctx, p.id, true), d = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF'); if (!d) throw CC.galat('TIDAK_ADA', 'Desain tidak ditemukan.');
  CC.riwayatTulis(u, d, p.oto ? 'oto' : 'sendiri', CC.util.teks(p.nama, 60) || 'Disimpan sendiri'); return true;
} };

/* ---------- adegan 3D yang bisa dipakai lagi: milik sendiri (induk = id pengguna) atau untuk semua (induk SEMUA, hanya admin) */
CC.ADEGAN_MAKS = 24;
CC.adegan = function (induk) { var d = CC.env.desain.baca('ADEGAN', induk, 'INDEKS'); return d && Array.isArray(d.isi.daftar) ? d.isi.daftar : []; };
CC.adeganInduk = function (ctx, p, ubah) { if (!p.semua) return ctx.me.id; if (ubah && ctx.me.peran !== 'ADMIN') throw CC.galat('DILARANG', 'Hanya admin yang bisa mengubah adegan untuk semua pengguna.'); return 'SEMUA'; };
CC.A['adegan.list'] = { fn: function (ctx) { var f = function (induk, semua) { return CC.adegan(induk).slice().reverse().map(function (x) { return { s: x.s, c: x.c, n: x.n, p: x.p, d: x.d, g: x.g, semua: semua }; }); }; return f(ctx.me.id, 0).concat(f('SEMUA', 1)); } };
CC.A['adegan.ambil'] = { fn: function (ctx, p) {
  var k = CC.adeganInduk(ctx, p), x = CC.adegan(k).filter(function (y) { return y.s === p.s && y.c === Number(p.c); })[0], d = x && CC.env.desain.baca('ADEGAN', k, x.s);
  if (!d || d.versi !== x.c) throw CC.galat('TIDAK_ADA', 'Adegan ini sudah tidak ada.'); return d.isi;
} };
CC.A['adegan.simpan'] = { tulis: true, fn: function (ctx, p) {
  var k = CC.adeganInduk(ctx, p, true), L = CC.adegan(k), nama = CC.util.teks(p.nama, 40), i, t, b, cap; if (!nama) throw CC.galat('VALIDASI', 'Nama adegan wajib diisi.', { nama: 'Wajib diisi' });
  if (L.length >= CC.ADEGAN_MAKS) throw CC.galat('KUOTA', 'Maksimal ' + CC.ADEGAN_MAKS + ' adegan. Hapus yang tidak dipakai.');
  var q = p.isi && typeof p.isi === 'object' ? p.isi : {}; b = CC.bersihDesain({ tema: {}, bagian: [{ id: 'b1', tipe: 'bebas', kam: q.kam, hiasan: q.hiasan, latar: q.latar }] }).bagian[0];
  if (!b.kam || !Array.isArray(b.kam.pos) || !b.kam.pos.length || !b.hiasan.length) throw CC.galat('VALIDASI', 'Adegan masih kosong.');
  for (i = 0; i < CC.ADEGAN_MAKS && !t; i++) if (!L.some(function (x) { return x.s === 'A' + i; })) t = 'A' + i;
  cap = Math.max(Date.now(), L.length ? L[L.length - 1].c + 1 : 0); CC.env.desain.tulis('ADEGAN', k, t, cap, '', { kam: b.kam, hiasan: b.hiasan, latar: b.latar || null });
  /* gambar kecil di daftar: beberapa lapisan pertama saja */
  var g = b.hiasan.filter(function (h) { return h && /^(orn|drv|bawaan):/.test(h.aset || ''); }).sort(function (x, y) { return (x.z || 0) - (y.z || 0); }).slice(0, 8).map(function (h) { return { a: h.aset, w: h.warna || null, x: h.x, y: h.y, l: h.lebar, r: h.rot || 0, b: h.balik ? 1 : 0, d: h.dasar ? 1 : 0 }; });
  CC.env.desain.tulis('ADEGAN', k, 'INDEKS', cap, '', { daftar: L.concat([{ s: t, c: cap, n: nama, p: b.kam.pos.length, d: Math.round(b.kam.pos.reduce(function (n, x, y) { return n + (y ? Number(x.d) || 0 : 0) + (Number(x.t) || 0); }, 0)), g: g }]) }); return { s: t, c: cap };
} };
CC.A['adegan.hapus'] = { tulis: true, fn: function (ctx, p) {
  var k = CC.adeganInduk(ctx, p, true), L = CC.adegan(k), sisa = L.filter(function (x) { return !(x.s === p.s && x.c === Number(p.c)); }); if (sisa.length === L.length) return true;
  CC.env.desain.tulis('ADEGAN', k, 'INDEKS', Date.now(), '', { daftar: sisa }); CC.env.desain.tulis('ADEGAN', k, p.s, 0, '', {}); return true;
} };
CC.kurangLengkap = function (jenis, d) {
  return CC.util.json(jenis ? jenis.skema_isian : '[]', []).filter(function (s) { var v = d.acara[s.k]; return s.wajib && !(typeof v === 'string' && v.trim() && (s.tipe !== 'tanggal' || CC.util.tanggalSah(v))); }).map(function (s) { return s.label; });
};
CC.A['undangan.terbit'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milikLama(ctx, p.id, true), d = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF'), j = CC.env.db.get('JENIS_ACARA', u.jenis_acara_id);
    if (!d) throw CC.galat('TIDAK_ADA', 'Desain tidak ditemukan.');
    var k = CC.kurangLengkap(j, d.isi);
    if (k.length) throw CC.galat('BELUM_LENGKAP', 'Lengkapi dulu: ' + k.join(', ') + '.', { kurang: k });
    var v = (u.versi_terbit || 0) + 1;
    CC.env.desain.tulis('UNDANGAN', u.id, 'TERBIT', v, '', d.isi);
    CC.riwayatTulis(u, d, 'terbit', '');
    CC.env.db.update('UNDANGAN', u.id, { status: 'TERBIT', versi_terbit: v, judul: CC.judulDari(j, d.isi.acara) || u.judul, tanggal_acara: d.isi.acara.tanggal || '', judul_pratinjau: CC.judulDari(j, d.isi.acara) || u.judul, gambar_pratinjau: CC.sampulDari(d.isi), diperbarui_pada: CC.env.sekarang() });
    CC.catat(ctx, 'Terbitkan undangan', u.judul, 'versi ' + v);
    return CC.undanganKeluar(CC.env.db.get('UNDANGAN', u.id));
  }
};
CC.A['undangan.status'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.id);
    if (['TERBIT', 'NONAKTIF'].indexOf(p.status) < 0) throw CC.galat('VALIDASI', 'Status tidak dikenal.');
    if (!u.versi_terbit) throw CC.galat('VALIDASI', 'Terbitkan undangan dari editor terlebih dahulu.');
    CC.env.db.update('UNDANGAN', u.id, { status: p.status, diperbarui_pada: CC.env.sekarang() });
    CC.catat(ctx, p.status === 'TERBIT' ? 'Aktifkan undangan' : 'Nonaktifkan undangan', u.judul, ''); return true;
  }
};
CC.A['undangan.atur'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.id), s = CC.util.teks(p.slug, 60).toLowerCase(), f = {}, pw = CC.util.teks(p.pesan_wa, 2000), g = s === u.slug ? '' : CC.cekSlug(s, u.id);
    if (g) f.slug = g;
    if (p.batas_rsvp && !CC.util.tanggalSah(p.batas_rsvp)) f.batas_rsvp = 'Tanggal tidak valid';
    if (pw && pw.indexOf('{link}') < 0) f.pesan_wa = 'Pesan harus memuat {link}';
    if (Object.keys(f).length) throw CC.galat('VALIDASI', 'Periksa isian yang ditandai.', f);
    var lama = CC.util.json(u.slug_lama, []).filter(function (x) { return x !== s; });
    if (s !== u.slug) lama.push(u.slug);                                   // link lama yang sudah terkirim tetap berfungsi
    CC.env.db.update('UNDANGAN', u.id, { slug: s, slug_lama: JSON.stringify(lama.slice(-10)), batas_rsvp: p.batas_rsvp || '', pesan_wa: pw, diperbarui_pada: CC.env.sekarang() });
    return CC.undanganKeluar(CC.env.db.get('UNDANGAN', u.id));
  }
};
CC.A['undangan.duplikat'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milik(ctx, p.id); if (CC.alurBaru(u)) return CC.duplikatBaru(ctx, u, p); var d = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF');
    return CC.A['undangan.buat'].fn(ctx, { rid: p.rid, jenis_acara_id: u.jenis_acara_id, desain: d.isi, templat: u.template_asal_id });
  }
};
/* undangan privat: setiap link hanya bisa dibuka di sejumlah perangkat. Bawaannya mati. */
CC.privat = function (u) { return String(u.privat || '') === '1'; };
CC.A['undangan.privat'] = { tulis: true, fn: function (ctx, p) { var u = CC.milik(ctx, p.id); CC.env.db.update('UNDANGAN', u.id, { privat: p.aktif ? '1' : '', diperbarui_pada: CC.env.sekarang() }); CC.catat(ctx, p.aktif ? 'Nyalakan undangan privat' : 'Matikan undangan privat', u.judul, u.slug); return CC.undanganKeluar(CC.env.db.get('UNDANGAN', u.id)); } };
/* tampilan halaman yang dilihat orang di perangkat lain. Isian kosong = tampilan bawaan. */
CC.A['undangan.layarPrivat'] = { tulis: true, fn: function (ctx, p) {
  var u = CC.milik(ctx, p.id), x = p.tampil || {}, o = {}, T = CC.util.teks, w = function (v) { return /^#[0-9a-f]{6}$/i.test(v || '') ? String(v).toUpperCase() : ''; }, g = function (v) { return typeof v === 'string' && /^drv:[\w-]{5,80}:(jpg|png|webp|gif|svg):[01]$/.test(v) ? v : ''; }, isi = function (k, v) { if (v) o[k] = v; };
  isi('judul', T(x.judul, 80)); isi('pesan', T(x.pesan, 400)); isi('logo', x.logo === 'tanpa' || /^orn:[a-z-]{2,30}$/.test(x.logo || '') ? x.logo : g(x.logo)); isi('ukuran', Math.round(Number(x.ukuran)) ? Math.max(40, Math.min(260, Math.round(Number(x.ukuran)))) : 0);
  isi('warna', w(x.warna)); isi('latar', w(x.latar)); isi('kotak', w(x.kotak)); isi('foto', g(x.foto));
  CC.env.db.update('UNDANGAN', u.id, { layar_privat: Object.keys(o).length ? JSON.stringify(o) : '', diperbarui_pada: CC.env.sekarang() }); CC.catat(ctx, 'Ubah tampilan halaman privat', u.judul, u.slug); return CC.undanganKeluar(CC.env.db.get('UNDANGAN', u.id));
} };
CC.A['undangan.hapus'] = { tulis: true, fn: function (ctx, p) { var u = CC.milik(ctx, p.id); CC.env.db.update('UNDANGAN', u.id, { status: 'HAPUS', diperbarui_pada: CC.env.sekarang() }); CC.penempatanDari(u.id).forEach(function (x) { CC.env.db.update('PENEMPATAN', x.id, { status: 'HAPUS' }); }); CC.catat(ctx, 'Hapus undangan', u.judul, u.slug); return true; } };
CC.A['undangan.tautanDraf'] = { fn: function (ctx, p) { var u = CC.milik(ctx, p.id), o = { d: u.id, x: Date.now() + 864e5 }; if (CC.alurBaru(u)) o.p = CC.penempatanMilik(ctx, p.penempatan).x.id; return { draf: CC.env.tanda(o) }; } };

/* ---------- template buatan pengguna / admin (empat template bawaan ada di frontend) */
CC.templatBoleh = function (ctx, id, ubah) {
  var t = CC.env.db.get('TEMPLATE', id), admin = ctx.me.peran === 'ADMIN'; if (t && !admin && !CC.bolehJenis(ctx.me, t.jenis_acara_id) && !CC.kodeBawaan(id)) throw CC.galat('AKSES', 'Akun Anda belum mendapat akses untuk template ini.');
  if (!t || t.status === 'HAPUS' || !(t.pemilik_id === ctx.me.id || (!t.pemilik_id && (admin || (!ubah && t.status === 'TERBIT'))))) throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.');
  if (ubah && !admin && CC.sederhana(ctx.me) && CC.hakEditor(ctx.me) !== 'buat') throw CC.galat('DILARANG', 'Akun Anda belum mendapat izin membuat atau menyunting template.');
  return t;
};
/* Empat template bawaan ada di kode frontend. Barisnya di tabel TEMPLATE baru dibuat saat admin mengubahnya:
   versi 0 = desain asli, status ARSIP = disembunyikan, BUANG = dihapus tetapi bisa dipulihkan. */
CC.KODE_BAWAAN = ['zaitun', 'biru', 'malam', 'mawar'];
CC.kodeBawaan = function (id) { var m = /^bawaan-([a-z]+)$/.exec(id || ''); return m && CC.KODE_BAWAAN.indexOf(m[1]) > -1 ? m[1] : ''; };
CC.templatUbah = function (ctx, id) {
  if (CC.kodeBawaan(id) && !CC.env.db.get('TEMPLATE', id)) {
    if (ctx.me.peran !== 'ADMIN') throw CC.galat('DILARANG', 'Hanya admin yang bisa mengubah template bawaan.');
    var J = CC.env.db.all('JENIS_ACARA'), j = J.filter(function (x) { return x.id === 'pernikahan'; })[0] || J[0];
    CC.env.db.insert('TEMPLATE', { id: id, nama: '', jenis_acara_id: j.id, pemilik_id: '', kategori: '', warna: '', status: 'TERBIT', versi: 0, diperbarui_pada: CC.env.sekarang(), gambar: '', depan: '' });
  }
  return CC.templatBoleh(ctx, id, true);
};
CC.templatKeluar = function (t) { return { id: t.id, kode: CC.kodeBawaan(t.id), nama: t.nama, jenis_acara_id: t.jenis_acara_id, platform: !t.pemilik_id, kategori: t.kategori, warna: CC.util.json(t.warna, null), status: t.status, versi: t.versi, gambar: t.gambar || '', depan: t.depan === undefined ? '' : String(t.depan) }; };
CC.A['template.list'] = { fn: function (ctx) { var admin = ctx.me.peran === 'ADMIN'; return CC.env.db.all('TEMPLATE').filter(function (t) { return t.status !== 'HAPUS' && !CC.aiTemplat(t) && (admin || CC.kodeBawaan(t.id) || CC.bolehJenis(ctx.me, t.jenis_acara_id)) && (t.pemilik_id === ctx.me.id || (!t.pemilik_id && (t.status === 'TERBIT' || admin || CC.kodeBawaan(t.id)))); }).reverse().map(CC.templatKeluar); } };
/* template yang bisa dicoba pengunjung: bawaan tampil kecuali dimatikan, buatan sendiri tampil bila dinyalakan */
CC.tampilDepan = function (t) { return !t.pemilik_id && t.status === 'TERBIT' && (CC.kodeBawaan(t.id) ? String(t.depan) !== '0' : String(t.depan) === '1'); };
CC.templatDepan = function () { var a = CC.env.db.all('TEMPLATE').filter(function (t) { return !t.pemilik_id && (CC.kodeBawaan(t.id) || CC.tampilDepan(t)); }), n = 0; return a.reverse().filter(function (t) { return CC.kodeBawaan(t.id) || ++n <= 12; }).map(function (t) { var o = CC.templatKeluar(t); o.depan = CC.tampilDepan(t) ? '1' : '0'; o.ai = CC.aiTemplat(t) ? 1 : 0; return o; }); };
CC.A['publik.templat'] = { publik: true, fn: function (ctx, p) { var t = CC.env.db.get('TEMPLATE', p.id), d = t && CC.tampilDepan(t) && t.versi > 0 && CC.env.desain.baca('TEMPLATE', t.id, 'TERBIT'), j; if (t && CC.aiTemplat(t) && CC.tampilDepan(t) && t.versi > 0) d = CC.env.desain.baca('TEMPLATE', t.id, 'V' + t.versi); if (!d || !d.isi.bagian && !d.isi.ai) throw CC.galat('TIDAK_ADA', 'Template ini tidak tersedia lagi.'); j = CC.env.db.get('JENIS_ACARA', t.jenis_acara_id); return { desain: d.isi, jenis: j ? CC.jenisKeluar(j) : null }; } };
CC.A['template.ambil'] = { fn: function (ctx, p) { CC.templatBoleh(ctx, p.id); var d = CC.env.desain.baca('TEMPLATE', p.id, 'TERBIT'); if (!d || !d.isi.bagian) throw CC.galat('TIDAK_ADA', 'Template tidak ditemukan.'); return d.isi; } };
CC.A['template.simpan'] = {
  tulis: true, fn: function (ctx, p) {
    var u = CC.milikLama(ctx, p.undangan_id, true), d = CC.env.desain.baca('UNDANGAN', u.id, 'DRAF'), nama = CC.util.teks(p.nama, 60), lama = p.id ? CC.templatBoleh(ctx, p.id, true) : null;
    if (!nama) throw CC.galat('VALIDASI', 'Nama template wajib diisi.', { nama: 'Wajib diisi' });
    if (p.platform && ctx.me.peran !== 'ADMIN') throw CC.galat('DILARANG', 'Hanya admin yang bisa membuat template untuk semua orang.');
    if (!lama && !p.platform && CC.env.db.all('TEMPLATE').filter(function (t) { return t.pemilik_id === ctx.me.id && t.status !== 'HAPUS'; }).length >= 30) throw CC.galat('KUOTA', 'Maksimal 30 template pribadi.');
    var isi = JSON.parse(JSON.stringify(d.isi)); isi.acara = {}; delete isi.pratinjau;             // data pribadi pasangan & gambar WhatsApp-nya tidak ikut ke template
    var t = { nama: nama, jenis_acara_id: u.jenis_acara_id, kategori: CC.util.teks(p.kategori, 30), warna: CC.warnaDari(isi), gambar: /^drv:[\w-]{5,80}:(jpg|png|webp):0$/.test(p.gambar || '') ? p.gambar : '', diperbarui_pada: CC.env.sekarang() }, id = lama ? lama.id : (CC.util.uid(p.rid) ? p.rid : CC.env.uuid());
    if (!lama && CC.env.db.get('TEMPLATE', id)) return { id: id };
    CC.env.desain.tulis('TEMPLATE', id, 'TERBIT', lama ? lama.versi + 1 : 1, '', isi); if (lama) CC.buangDraf(id);
    if (lama) { t.versi = lama.versi + 1; CC.env.db.update('TEMPLATE', id, t); }
    else { t.depan = ''; t.id = id; t.versi = 1; t.pemilik_id = p.platform ? '' : ctx.me.id; t.status = 'TERBIT'; CC.env.db.insert('TEMPLATE', t); }
    CC.catat(ctx, 'Simpan template', nama, p.platform ? 'untuk semua' : 'pribadi');
    return { id: id };
  }
};
CC.A['template.ubah'] = { tulis: true, fn: function (ctx, p) {
  var t = CC.templatUbah(ctx, p.id), bw = CC.kodeBawaan(t.id); if (CC.aiTemplat(t) && p.status === 'TERBIT' && !Number(t.versi)) throw CC.galat('VALIDASI', 'Terbitkan versi template ini dari menu Template AI.'); var s = ['TERBIT', 'ARSIP', 'HAPUS'].indexOf(p.status) > -1 ? p.status : t.status, u = { status: bw && s === 'HAPUS' ? 'BUANG' : s, nama: CC.util.teks(p.nama, 60) || t.nama, diperbarui_pada: CC.env.sekarang() };
  if (p.depan !== undefined) { if (t.pemilik_id || ctx.me.peran !== 'ADMIN') throw CC.galat('DILARANG', 'Hanya template untuk semua pengguna yang bisa tampil di halaman depan.'); u.depan = p.depan ? '1' : '0'; }
  if (CC.refGambar(p.gambar)) u.gambar = p.gambar;
  CC.env.db.update('TEMPLATE', t.id, u); CC.catat(ctx, 'Ubah template', t.nama || t.id, u.status); return true;
} };
/* menyunting template di editor: perubahan masuk ke draf dulu, baru dipakai orang lain setelah disimpan sebagai template */
CC.buangDraf = function (id) { if (CC.env.desain.baca('TEMPLATE', id, 'DRAF')) CC.env.desain.tulis('TEMPLATE', id, 'DRAF', Date.now(), '', {}); };
CC.A['template.buka'] = { tulis: true, fn: function (ctx, p) {
  var t = CC.templatUbah(ctx, p.id), d = CC.env.desain.baca('TEMPLATE', t.id, 'DRAF'), v = d ? d.versi : 0, dr = !!(d && d.isi.bagian), j = CC.env.db.get('JENIS_ACARA', t.jenis_acara_id) || CC.env.db.all('JENIS_ACARA')[0];
  if (!dr) d = t.versi > 0 ? CC.env.desain.baca('TEMPLATE', t.id, 'TERBIT') : null;
  return { templat: CC.templatKeluar(t), desain: d && d.isi.bagian ? d.isi : null, versi: v, draf: dr, jenis: CC.jenisKeluar(j) };
} };
CC.A['template.draf'] = { tulis: true, fn: function (ctx, p) {
  var t = CC.templatUbah(ctx, p.id); if (p.buang) { CC.buangDraf(t.id); return true; }
  var kini = CC.env.desain.baca('TEMPLATE', t.id, 'DRAF'), v = kini ? kini.versi : 0; if (kini && Number(p.versi) !== v && !p.paksa && !(p.rid_lalu && kini.rid === p.rid_lalu)) throw CC.galat('KONFLIK', 'Template ini sudah diubah di tab atau perangkat lain.');
  var d = CC.bersihDesain(p.desain); d.acara = {}; delete d.pratinjau; CC.env.desain.tulis('TEMPLATE', t.id, 'DRAF', v + 1, CC.util.teks(p.rid, 48), d); return { versi: v + 1 };
} };
CC.A['template.terbit'] = { tulis: true, fn: function (ctx, p) {
  var t = CC.templatUbah(ctx, p.id), d = CC.env.desain.baca('TEMPLATE', t.id, 'DRAF'); if (!d || !d.isi.bagian) d = CC.env.desain.baca('TEMPLATE', t.id, 'TERBIT'); if (!d || !d.isi.bagian) throw CC.galat('VALIDASI', 'Belum ada perubahan untuk disimpan.');
  var nama = CC.util.teks(p.nama, 60), g = /^drv:[\w-]{5,80}:(jpg|png|webp):0$/.test(p.gambar || '') ? p.gambar : '', n = (t.versi || 0) + 1; if (!nama) throw CC.galat('VALIDASI', 'Nama template wajib diisi.', { nama: 'Wajib diisi' });
  CC.env.desain.tulis('TEMPLATE', t.id, 'TERBIT', n, '', d.isi); CC.env.db.update('TEMPLATE', t.id, { nama: nama, kategori: CC.util.teks(p.kategori, 30), warna: CC.warnaDari(d.isi), gambar: g, versi: n, diperbarui_pada: CC.env.sekarang() }); CC.buangDraf(t.id); CC.catat(ctx, 'Simpan template', nama, t.pemilik_id ? 'pribadi' : 'untuk semua'); return { id: t.id };
} };
CC.A['template.asli'] = { admin: true, tulis: true, fn: function (ctx, p) {
  if (!CC.kodeBawaan(p.id)) throw CC.galat('VALIDASI', 'Hanya template bawaan yang punya desain asli.'); var t = CC.templatUbah(ctx, p.id); CC.buangDraf(t.id);
  CC.env.db.update('TEMPLATE', t.id, { nama: '', kategori: '', warna: '', gambar: '', versi: 0, status: 'TERBIT', diperbarui_pada: CC.env.sekarang() }); CC.catat(ctx, 'Kembalikan template asli', p.id, ''); return true;
} };

/* ---------- pustaka aset */
CC.ASET = {
  FOTO: { f: ['jpg', 'png', 'webp'], maks: 1.5 }, LATAR: { f: ['jpg', 'png', 'webp', 'svg'], maks: 1.5 }, ANIMASI: { f: ['gif', 'webp', 'png', 'svg', 'json'], maks: 2 },
  PRATINJAU: { f: ['jpg'], maks: 1 }, BINGKAI: { f: ['png', 'webp', 'svg'], maks: 1.5 }, MUSIK: { f: ['mp3'], maks: 3 }, VIDEO: { f: ['mp4', 'webm'], maks: 3 }, FONT: { f: ['woff2', 'woff', 'ttf', 'otf'], maks: 2 }
};
CC.b64awal = function (s, n) {
  var h = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', o = [], buf = 0, bit = 0;
  for (var i = 0; i < s.length && o.length < n; i++) { var v = h.indexOf(s[i]); if (v < 0) break; buf = (buf << 6) | v; bit += 6; if (bit >= 8) { bit -= 8; o.push((buf >> bit) & 255); } }
  return o;
};
/* Isi berkas dicek dari byte awalnya, bukan dari nama berkas. */
CC.formatCocok = function (fmt, b64) {
  var b = CC.b64awal(b64, 16), t = b.map(function (x) { return String.fromCharCode(x); }).join('');
  switch (fmt) {
    case 'jpg': return b[0] === 255 && b[1] === 216 && b[2] === 255;
    case 'png': return t.slice(1, 4) === 'PNG' && b[0] === 137;
    case 'gif': return t.slice(0, 4) === 'GIF8';
    case 'webp': return t.slice(0, 4) === 'RIFF' && t.slice(8, 12) === 'WEBP';
    case 'mp3': return t.slice(0, 3) === 'ID3' || (b[0] === 255 && (b[1] & 224) === 224);
    case 'mp4': return t.slice(4, 8) === 'ftyp' && t.slice(8, 10) !== 'qt';
    case 'webm': return b[0] === 26 && b[1] === 69 && b[2] === 223 && b[3] === 163;
    case 'woff2': return t.slice(0, 4) === 'wOF2';
    case 'woff': return t.slice(0, 4) === 'wOFF';
    case 'ttf': return (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0) || t.slice(0, 4) === 'true';
    case 'otf': return t.slice(0, 4) === 'OTTO';
    case 'svg': return /^(\ufeff|ï»¿)?\s*</.test(t);
    case 'json': return /^(\ufeff|ï»¿)?\s*\{/.test(t);
  }
  return false;
};
CC.asetKeluar = function (a) { return { id: a.id, jenis: a.jenis, format: a.format, nama: a.nama, ref: 'drv:' + a.berkas_id + ':' + a.format + ':' + (a.gerak === '1' ? 1 : 0), ukuran: a.ukuran, platform: !a.pemilik_id, sumber: a.sumber_lisensi, kategori: a.kategori || '' }; };
CC.A['aset.list'] = { fn: function (ctx) { return CC.env.db.all('ASET').filter(function (a) { return a.status === 'AKTIF' && a.jenis !== 'PRATINJAU' && a.jenis !== 'TEMPLATE' && (!a.pemilik_id || a.pemilik_id === ctx.me.id); }).reverse().map(CC.asetKeluar); } };
// Periksa ulang setelah memperoleh lock: dua upload dapat selesai bersamaan.
CC.cekUnggah = function (ctx,p,ukuran) {
  if (p.platform && ctx.me.peran !== 'ADMIN') throw CC.galat('DILARANG','Hanya admin yang bisa mengisi pustaka bersama.');
  var a = CC.util.uid(p.rid) && CC.env.db.get('ASET',p.rid);
  if (a) {
    if (a.status !== 'AKTIF' || a.pemilik_id !== (p.platform ? '' : ctx.me.id) ||
        a.jenis !== p.jenis || a.format !== p.format) throw CC.galat('KONFLIK','Unggahan telah berubah. Pilih ulang berkas.');
    return a;
  }
  if (!p.platform && ukuran) {
    var total = CC.env.db.all('ASET').reduce(function (s,x) {
      return s + (x.pemilik_id === ctx.me.id && x.status === 'AKTIF' && x.jenis !== 'PRATINJAU' ? Number(x.ukuran) || 0 : 0);
    },0);
    if (total + ukuran > 80 * 1048576) throw CC.galat('KUOTA','Penyimpanan Anda penuh (80 MB). Hapus berkas yang tidak dipakai.');
  }
  return null;
};
CC.A['aset.unggah'] = {
  tulis: true,
  pra: function (ctx, p) {
    var U = CC.util, J = CC.ASET[p.jenis], f = String(p.format || ''), b = p.b64, nama = U.teks(p.nama, 80).replace(/[\\\/:*?"<>|]+/g, ' ').trim();
    if (CC.cekUnggah(ctx,p,0)) return { ada:p.rid };
    if (!J || !Array.isArray(J.f) || J.f.indexOf(f) < 0) throw CC.galat('VALIDASI', 'Format berkas tidak didukung' + (J ? '. Gunakan: ' + J.f.join(', ').toUpperCase() : '') + '.');
    if (typeof b !== 'string' || !b || !/^[A-Za-z0-9+\/]+={0,2}$/.test(b)) throw CC.galat('VALIDASI', 'Isi berkas tidak terbaca.');
    var ukuran = Math.floor(b.replace(/=+$/, '').length * 3 / 4);
    if (ukuran > J.maks * 1048576 + 1024) throw CC.galat('VALIDASI', 'Ukuran berkas maksimal ' + J.maks + ' MB.');
    if (!CC.formatCocok(f, b)) throw CC.galat('VALIDASI', 'Isi berkas tidak sesuai dengan format ' + f.toUpperCase() + '.');
    if ((p.jenis === 'MUSIK' || p.jenis === 'FONT') && !p.izin) throw CC.galat('VALIDASI', 'Centang pernyataan hak pakai terlebih dahulu.');
    CC.cekUnggah(ctx,p,ukuran);
    return { id: CC.env.berkas.simpan(nama || 'berkas', f, b), nama: nama || 'Tanpa nama', ukuran: ukuran };
  },
  batal: function (pra) { if (pra && pra.id) CC.env.berkas.buang(pra.id); },
  fn: function (ctx, p, pra) {
    var ada = CC.cekUnggah(ctx,p,pra.ukuran);
    if (ada) {
      if (pra.id && pra.id !== ada.berkas_id) CC.env.berkas.buang(pra.id);
      return CC.asetKeluar(ada);
    }
    if (pra.ada) throw CC.galat('KONFLIK','Unggahan tidak tersedia lagi.');
    var a = { id: CC.util.uid(p.rid) ? p.rid : CC.env.uuid(), pemilik_id: p.platform ? '' : ctx.me.id, jenis: p.jenis, format: p.format, nama: pra.nama, berkas_id: pra.id, gerak: p.gerak || p.format === 'gif' ? '1' : '', ukuran: pra.ukuran, sumber_lisensi: CC.util.teks(p.sumber, 200), status: 'AKTIF', dibuat_pada: CC.env.sekarang(), kategori: CC.util.teks(p.kategori, 30) };
    CC.env.db.insert('ASET', a);
    if (p.platform) CC.catat(ctx, 'Unggah aset bersama', a.nama, a.jenis);
    return CC.asetKeluar(CC.env.db.get('ASET', a.id));
  }
};
CC.A['aset.ubah'] = { tulis: true, fn: function (ctx, p) {
  var a = CC.env.db.get('ASET', p.id), n = CC.util.teks(p.nama, 80); if (!a || a.status !== 'AKTIF' || !(a.pemilik_id === ctx.me.id || (!a.pemilik_id && ctx.me.peran === 'ADMIN'))) throw CC.galat('TIDAK_ADA', 'Berkas tidak ditemukan.');
  if (!n) throw CC.galat('VALIDASI', 'Nama wajib diisi.', { nama: 'Wajib diisi' }); CC.env.db.update('ASET', a.id, { nama: n, kategori: CC.util.teks(p.kategori, 30) }); return CC.asetKeluar(CC.env.db.get('ASET', a.id));
} };
/* Aset disembunyikan dari pustaka; berkasnya tetap ada agar undangan yang memakainya tidak rusak. */
CC.A['aset.hapus'] = { tulis: true, fn: function (ctx, p) { var a = CC.env.db.get('ASET', p.id); if (!a || !(a.pemilik_id === ctx.me.id || (!a.pemilik_id && ctx.me.peran === 'ADMIN'))) throw CC.galat('TIDAK_ADA', 'Berkas tidak ditemukan.'); CC.env.db.update('ASET', a.id, { status: 'HAPUS' }); return true; } };
