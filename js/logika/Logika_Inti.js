/* Logika_Inti.gs — pemeriksaan hak akses, sesi, pengguna, pengaturan, dan log. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};
CC.SESI_HARI = 7;

CC.terbitkanToken = function (u) { var t = Date.now(); return CC.env.tanda({ i: u.id, t: t, x: t + CC.SESI_HARI * 864e5 }); };
CC.statusMasuk = function (u) {
  if (u.status !== 'AKTIF') return 'Akun Anda dinonaktifkan. Silakan hubungi admin.';
  if (u.peran !== 'ADMIN' && u.masa_aktif && u.masa_aktif < CC.env.hariIni()) return 'Masa aktif akun Anda sudah berakhir. Silakan hubungi admin.';
  return '';
};
/* Status pengguna diperiksa ulang pada setiap permintaan, jadi penonaktifan langsung berlaku. */
CC.bacaSesi = function (token) {
  var o = token ? CC.env.bukaToken(token) : null;
  if (!o || !o.i) return null;
  var u = CC.env.db.get('PENGGUNA', o.i);
  if (!u || CC.statusMasuk(u) || o.t < (u.sesi_min || 0)) return null;
  return { pengguna: u, tokenBaru: (o.x - Date.now()) < CC.SESI_HARI * 432e5 ? CC.terbitkanToken(u) : null };
};
CC.konteks = function (a, req) {
  if (a.publik) return { me: null, token: req.token || '' };
  var s = CC.bacaSesi(req.token);
  if (!s) throw CC.galat('AUTH', 'Sesi berakhir. Silakan masuk lagi.');
  if (a.admin && s.pengguna.peran !== 'ADMIN') throw CC.galat('DILARANG', 'Fitur ini hanya untuk admin.');
  return { me: s.pengguna, tokenBaru: s.tokenBaru };
};
CC.handle = function (req) {
  var a = Object.prototype.hasOwnProperty.call(CC.A, req.action) ? CC.A[req.action] : null, p = req.payload || {}, pra;
  try {
    if (!a) throw CC.galat('VALIDASI', 'Aksi tidak dikenal.');
    var ctx = CC.konteks(a, req), data;
    if (a.cepat) { data = a.cepat(ctx, p); if (data !== undefined) return { ok: true, data: data }; }
    if (a.pra) pra = a.pra(ctx, p);                                     // kerja lambat (Drive, Google) di luar lock
    if (a.tulis) {
      try { data = CC.env.kunci(function () { ctx = CC.konteks(a, req); return a.fn(ctx, p, pra); }, a.tunggu); }
      catch (e) { if (a.batal) a.batal(pra); throw e; }
    } else data = a.fn(ctx, p, pra);
    var res = { ok: true, data: data };
    if (ctx.tokenBaru) res.tokenBaru = ctx.tokenBaru;
    return res;
  } catch (e) {
    if (e && e.code && e.message) return { ok: false, error: { code: e.code, message: e.message, fields: e.fields || null } };
    if (CC.env.catatGalat) CC.env.catatGalat(e, req.action);
    return { ok: false, error: { code: 'SERVER', message: 'Terjadi kesalahan di server. Coba lagi sebentar lagi.' } };
  }
};
CC.catat = function (ctx, aksi, objek, ket) {
  CC.env.db.insert('LOG', { id: CC.env.uuid(), waktu: CC.env.sekarang(), pengguna_id: ctx.me.id, nama: ctx.me.nama || ctx.me.email, aksi: aksi, objek: CC.util.teks(objek, 120), keterangan: CC.util.teks(ket, 200) });
};
CC.setelan = function (k, d) { var r = CC.env.db.get('PENGATURAN', k); return r && r.nilai !== '' ? r.nilai : (d || ''); };
CC.sayaPublik = function (u) { var a = CC.aksesJenis(u), kt = CC.kuotaKeluar(u); return { editor: u.peran === 'ADMIN' ? 'buat' : CC.hakEditor(u), gerak: CC.GERAK.indexOf(u.gerak) > 0 ? u.gerak : '', alur: CC.sederhana(u) ? 'sederhana' : '', akses_jenis: a, jenis_utama: CC.jenisUtama(u), maks_template: kt.maks, pakai_template: kt.pakai, id: u.id, email: u.email, nama: u.nama, peran: u.peran, paket: u.paket, kuota_undangan: u.kuota_undangan, kuota_tamu: u.kuota_tamu, masa_aktif: u.masa_aktif }; };

/* ---------- masuk */
CC.A['auth.config'] = { publik: true, fn: function () { return { client_id: CC.env.clientId(), nama_aplikasi: CC.setelan('nama_aplikasi', 'Undangan Digital'), kontak_admin: CC.setelan('kontak_admin'), beranda: CC.util.json(CC.setelan('beranda'), null), templat: CC.templatDepan() }; } };
CC.A['auth.google'] = {
  publik: true, tulis: true,
  pra: function (ctx, p) { if (typeof p.kredensial !== 'string' || p.kredensial.length > 5000) throw CC.galat('VALIDASI', 'Login Google tidak valid.'); return CC.env.verifGoogle(p.kredensial); },
  fn: function (ctx, p, g) {
    var u = CC.env.db.all('PENGGUNA').filter(function (x) { return x.email === g.email; })[0];
    if (!u) throw CC.galat('BELUM_TERDAFTAR', 'Gmail ' + g.email + ' belum terdaftar. Silakan hubungi admin.');
    var tolak = CC.statusMasuk(u); if (tolak) throw CC.galat('DITOLAK', tolak);
    CC.env.db.update('PENGGUNA', u.id, { login_terakhir: CC.env.sekarang(), nama: u.nama || g.nama });
    return { token: CC.terbitkanToken(u) };
  }
};
CC.A['auth.darurat'] = {
  publik: true, tulis: true,
  fn: function (ctx, p) {
    CC.env.cekDarurat(p.pengguna || '', p.sandi || '');
    var u = CC.env.db.all('PENGGUNA').filter(function (x) { return x.peran === 'ADMIN' && x.status === 'AKTIF'; })[0];
    if (!u) throw CC.galat('DITOLAK', 'Belum ada admin aktif. Jalankan setupAppEnvironment.');
    CC.env.db.update('PENGGUNA', u.id, { login_terakhir: CC.env.sekarang() });
    return { token: CC.terbitkanToken(u) };
  }
};
CC.A['auth.boot'] = { fn: function (ctx) { return { me: CC.sayaPublik(ctx.me), batas_hiasan: CC.BATAS_HIASAN, nama_aplikasi: CC.setelan('nama_aplikasi', 'Undangan Digital'), kontak_admin: CC.setelan('kontak_admin'), pesan_wa: CC.setelan('pesan_wa', CC.PESAN_WA) }; } };
CC.A['auth.keluarSemua'] = { tulis: true, fn: function (ctx) { CC.env.db.update('PENGGUNA', ctx.me.id, { sesi_min: Date.now() }); return true; } };
CC.A['profil.simpan'] = { tulis: true, fn: function (ctx, p) { var n = CC.util.teks(p.nama, 80); if (!n) throw CC.galat('VALIDASI', 'Nama wajib diisi.', { nama: 'Wajib diisi' }); CC.env.db.update('PENGGUNA', ctx.me.id, { nama: n }); return true; } };

/* ---------- v2.15.0: hak editor dan pilihan gerak. '' = Editor Terbatas (perilaku lama), 'penuh', 'buat' = penuh + membuat template. */
CC.hakEditor = function (u) { if (!u) return ''; if (u.peran === 'ADMIN') return 'buat'; var e = String(u.editor || ''); return e === 'penuh' || e === 'buat' ? e : ''; };
CC.GERAK = ['', 'auto', 'aktif', 'mati'];
CC.A['akun.gerak'] = { tulis: true, fn: function (ctx, p) { if (CC.GERAK.indexOf(p.gerak) < 0) throw CC.galat('VALIDASI', 'Pilihan animasi tidak dikenal.'); CC.env.db.update('PENGGUNA', ctx.me.id, { gerak: p.gerak }); return true; } };

/* ---------- pengguna (admin) */
CC.A['pengguna.list'] = {
  admin: true, fn: function () {
    var n = {}; CC.env.db.all('UNDANGAN').forEach(function (u) { if (u.status !== 'HAPUS') n[u.pemilik_id] = (n[u.pemilik_id] || 0) + 1; });
    return CC.env.db.all('PENGGUNA').map(function (u) { var o = CC.sayaPublik(u); o.status = u.status; o.login_terakhir = u.login_terakhir; o.dibuat_pada = u.dibuat_pada; o.jumlah_undangan = n[u.id] || 0; return o; });
  }
};
CC.A['pengguna.simpan'] = {
  admin: true, tulis: true, fn: function (ctx, p) {
    var U = CC.util, f = {}, email = U.teks(p.email, 120).toLowerCase(), semua = CC.env.db.all('PENGGUNA'), lama = p.id ? CC.env.db.get('PENGGUNA', p.id) : null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) f.email = 'Alamat Gmail tidak valid';
    else if (semua.some(function (x) { return x.email === email && x.id !== p.id; })) f.email = 'Gmail ini sudah terdaftar';
    var ku = Math.floor(Number(p.kuota_undangan)), kt = Math.floor(Number(p.kuota_tamu));
    if (!(ku >= 0 && ku <= 1000)) f.kuota_undangan = 'Isi 0 sampai 1000';
    if (!(kt >= 1 && kt <= 5000)) f.kuota_tamu = 'Isi 1 sampai 5000';
    if (p.masa_aktif && !U.tanggalSah(p.masa_aktif)) f.masa_aktif = 'Tanggal tidak valid';
    if (Object.keys(f).length) throw CC.galat('VALIDASI', 'Periksa isian yang ditandai.', f);
    var baru = {}, J = {}; CC.env.db.all('JENIS_ACARA').forEach(function (j) { J[j.id] = j; });
    if (p.akses_jenis !== undefined && p.peran !== 'ADMIN') {        // null = belum disetel (perilaku lama), [] = sengaja dikosongkan
      if (p.akses_jenis === null) { baru.akses_jenis = ''; baru.jenis_utama = ''; } else { var ak = (Array.isArray(p.akses_jenis) ? p.akses_jenis : []).filter(function (x, i, a) { return J[x] && a.indexOf(x) === i; }); baru.akses_jenis = JSON.stringify(ak); baru.jenis_utama = ak.indexOf(p.jenis_utama) > -1 ? p.jenis_utama : ak[0] || ''; if (p.jenis_utama && ak.length && ak.indexOf(p.jenis_utama) < 0) f.jenis_utama = 'Jenis utama harus termasuk jenis yang diizinkan'; }
    }
    if (p.maks_template !== undefined) { var mt = Number(p.maks_template); if (p.maks_template === '' || p.maks_template === null) baru.maks_template = lama ? '' : CC.setelan('maks_template', '1'); else if (!(mt >= 1 && mt <= 1000 && Math.floor(mt) === mt)) f.maks_template = 'Isi bilangan bulat 1 sampai 1000'; else baru.maks_template = String(mt); }
    if (p.editor !== undefined) baru.editor = p.peran !== 'ADMIN' && (p.editor === 'penuh' || p.editor === 'buat') ? p.editor : '';
    if (p.alur !== undefined) { baru.alur = p.alur === 'sederhana' ? 'sederhana' : ''; if (baru.alur && !lama) { if (baru.akses_jenis === undefined) { baru.akses_jenis = '["pernikahan"]'; baru.jenis_utama = 'pernikahan'; } if (!baru.maks_template) baru.maks_template = CC.setelan('maks_template', '1'); } }
    if (Object.keys(f).length) throw CC.galat('VALIDASI', 'Periksa isian yang ditandai.', f);
    var d = { email: email, nama: U.teks(p.nama, 80), peran: p.peran === 'ADMIN' ? 'ADMIN' : 'PENGGUNA', status: p.status === 'NONAKTIF' ? 'NONAKTIF' : 'AKTIF', paket: U.teks(p.paket, 30) || 'UJICOBA', kuota_undangan: ku, kuota_tamu: kt, masa_aktif: p.masa_aktif || '' };
    Object.assign(d, baru); if (p.id && !lama) throw CC.galat('TIDAK_ADA', 'Pengguna tidak ditemukan.');
    if (lama) {
      if (lama.id === ctx.me.id && (d.peran !== 'ADMIN' || d.status !== 'AKTIF')) throw CC.galat('VALIDASI', 'Anda tidak bisa menonaktifkan atau menurunkan peran akun sendiri.');
      CC.env.db.update('PENGGUNA', lama.id, d); CC.catat(ctx, 'Ubah pengguna', email, d.status + (baru.editor !== undefined && baru.editor !== String(lama.editor || '') ? ' · editor ' + (baru.editor || 'terbatas') : ''));
      return { id: lama.id };
    }
    d.id = U.uid(p.rid) ? p.rid : CC.env.uuid(); d.sesi_min = 0; d.dibuat_pada = CC.env.sekarang();
    CC.env.db.insert('PENGGUNA', d); CC.catat(ctx, 'Daftarkan Gmail', email, d.paket);
    return { id: d.id };
  }
};

/* ---------- pengaturan & sistem (admin) */
CC.PESAN_WA = "Assalamu'alaikum {nama},\n\nDengan memohon rahmat Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara kami.\n\n*{acara}*\n{tanggal}\n\nBuka undangan:\n{link}\n\nMerupakan kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir. Terima kasih.";
CC.A['pengaturan.ambil'] = { admin: true, fn: function () { return { nama_aplikasi: CC.setelan('nama_aplikasi', 'Undangan Digital'), kontak_admin: CC.setelan('kontak_admin'), pesan_wa: CC.setelan('pesan_wa', CC.PESAN_WA), kuota_undangan: CC.setelan('kuota_undangan', '3'), kuota_tamu: CC.setelan('kuota_tamu', '500'), maks_template: CC.setelan('maks_template', '1'), client_id: CC.env.clientId(), info: CC.env.info() }; } };
CC.A['pengaturan.simpan'] = {
  admin: true, tulis: true, fn: function (ctx, p) {
    var U = CC.util, wa = U.wa(p.kontak_admin), cid = U.teks(p.client_id, 200), f = {};
    if (wa === null) f.kontak_admin = 'Nomor WA tidak valid';
    if (cid && !/^[\w-]+\.apps\.googleusercontent\.com$/.test(cid)) f.client_id = 'Harus berakhiran .apps.googleusercontent.com';
    if (U.teks(p.pesan_wa, 2000).indexOf('{link}') < 0) f.pesan_wa = 'Pesan harus memuat {link}';
    if (Object.keys(f).length) throw CC.galat('VALIDASI', 'Periksa isian yang ditandai.', f);
    var d = { nama_aplikasi: U.teks(p.nama_aplikasi, 60) || 'Undangan Digital', kontak_admin: wa, pesan_wa: U.teks(p.pesan_wa, 2000), kuota_undangan: String(Math.max(0, Math.min(1000, Math.floor(Number(p.kuota_undangan) || 0)))), kuota_tamu: String(Math.max(1, Math.min(5000, Math.floor(Number(p.kuota_tamu) || 500)))) };
    if (p.maks_template !== undefined) d.maks_template = String(Math.max(1, Math.min(1000, Math.floor(Number(p.maks_template) || 1))));
    Object.keys(d).forEach(function (k) { if (CC.env.db.get('PENGATURAN', k)) CC.env.db.update('PENGATURAN', k, { nilai: d[k] }); else CC.env.db.insert('PENGATURAN', { id: k, nilai: d[k] }); });
    CC.env.setClientId(cid); CC.catat(ctx, 'Ubah pengaturan', 'Aplikasi', '');
    return true;
  }
};
/* halaman depan untuk pengunjung. Hanya kolom yang dikenal yang disimpan; isian kosong tetap kosong. */
CC.A['beranda.ambil'] = { admin: true, fn: function () { return { isi: CC.util.json(CC.setelan('beranda'), null), kontak_admin: CC.setelan('kontak_admin') }; } };
CC.A['beranda.simpan'] = {
  admin: true, tulis: true, fn: function (ctx, p) {
    var U = CC.util, x = p.isi || {}, o = {}, f = {}, S = function (b, k, n) { return U.teks((x[b] || {})[k], n); }, W = function (v) { return /^#[0-9a-f]{6}$/i.test(v || '') ? String(v).toUpperCase() : ''; }, G = function (v) { return typeof v === 'string' && /^drv:[\w-]{5,80}:(jpg|png|webp|gif|svg):[01]$/.test(v) ? v : ''; }, T = function (v) { v = U.teks(v, 400); return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; }, L = function (b, n, fn) { var a = (x[b] || {}).item; return (Array.isArray(a) ? a : []).filter(function (i) { return i && typeof i === 'object'; }).slice(0, n).map(fn); }, u = x.umum || {};
    o.umum = { logo: G(u.logo), gambar: G(u.gambar), font: /^[A-Za-z0-9 ]{2,40}$/.test(u.font || '') ? u.font : '' }; ['latar', 'tinta', 'aksen', 'dua'].forEach(function (k) { var w = W(u[k]); if (w) o.umum[k] = w; }); ['fitur', 'contoh', 'tentang', 'kontak'].forEach(function (k) { o.umum[k] = u[k] ? 1 : 0; });
    o.beranda = { judul: S('beranda', 'judul', 90), sub: S('beranda', 'sub', 220), tombol: S('beranda', 'tombol', 24), tombol2: S('beranda', 'tombol2', 24), gambar: G((x.beranda || {}).gambar) };
    o.fitur = { judul: S('fitur', 'judul', 80), sub: S('fitur', 'sub', 200), item: L('fitur', 6, function (i) { return { ikon: U.teks(i.ikon, 20), judul: U.teks(i.judul, 40), ket: U.teks(i.ket, 120) }; }).filter(function (i) { return i.judul || i.ket; }) };
    o.contoh = { judul: S('contoh', 'judul', 80), sub: S('contoh', 'sub', 200), bawaan: (x.contoh || {}).bawaan ? 1 : 0, ukuran: /^(360x640|390x844|430x932|sendiri)$/.test((x.contoh || {}).ukuran || '') ? x.contoh.ukuran : '390x844', lebar: Math.max(320, Math.min(500, Math.round(Number((x.contoh || {}).lebar)) || 390)), tinggi: Math.max(480, Math.min(1000, Math.round(Number((x.contoh || {}).tinggi)) || 844)), item: L('contoh', 8, function (i) { if (i.link && !T(i.link)) f.link = 'Link contoh "' + U.teks(i.nama, 40) + '" harus diawali https://'; return { gambar: G(i.gambar), nama: U.teks(i.nama, 40), link: T(i.link) }; }).filter(function (i) { return i.gambar; }) };
    o.tentang = { judul: S('tentang', 'judul', 80), isi: S('tentang', 'isi', 900), gambar: G((x.tentang || {}).gambar) };
    var wa = U.wa((x.kontak || {}).wa), em = S('kontak', 'email', 100), ig = S('kontak', 'ig', 60).replace(/^@|^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, ''), pt = S('kontak', 'peta', 400);
    if (wa === null) f.wa = 'Nomor WhatsApp di Kontak tidak valid'; if (em && !/^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(em)) f.email = 'Alamat email di Kontak tidak valid'; if (ig && !/^[\w.]{1,30}$/.test(ig)) f.ig = 'Nama akun Instagram tidak valid'; if (pt && !T(pt)) f.peta = 'Tautan Google Maps harus diawali https://';
    if (Object.keys(f).length) throw CC.galat('VALIDASI', 'Periksa isian Halaman Depan.', f);
    o.kontak = { judul: S('kontak', 'judul', 80), sub: S('kontak', 'sub', 200), wa: wa, email: em, ig: ig, alamat: S('kontak', 'alamat', 200), peta: T(pt), jam: S('kontak', 'jam', 80) }; o.masuk = { judul: S('masuk', 'judul', 80), sub: S('masuk', 'sub', 200) };
    var n = JSON.stringify(o); if (CC.env.db.get('PENGATURAN', 'beranda')) CC.env.db.update('PENGATURAN', 'beranda', { nilai: n }); else CC.env.db.insert('PENGATURAN', { id: 'beranda', nilai: n }); CC.catat(ctx, 'Ubah halaman depan', 'Aplikasi', ''); return true;
  }
};
CC.A['pengaturan.sandi'] = {
  admin: true, tulis: true, fn: function (ctx, p) {
    var s = String(p.sandi || '');
    if (s.length < 10 || s.length > 100 || !/\d/.test(s) || !/[A-Za-z]/.test(s)) throw CC.galat('VALIDASI', 'Sandi minimal 10 karakter, berisi huruf dan angka.', { sandi: 'Minimal 10 karakter, huruf dan angka' });
    CC.env.setDarurat(s); CC.catat(ctx, 'Ganti sandi darurat', 'Keamanan', ''); return true;
  }
};
CC.A['sistem.segarkan'] = { admin: true, tulis: true, fn: function () { CC.env.segarkan(); return true; } };
CC.A['log.list'] = { admin: true, fn: function () { return CC.env.db.all('LOG').slice(-300).reverse(); } };
CC.A['admin.ringkas'] = {
  admin: true, fn: function () {
    var d = CC.env.db, u = d.all('UNDANGAN').filter(function (x) { return x.status !== 'HAPUS'; });
    return { pengguna: d.all('PENGGUNA').filter(function (x) { return x.status === 'AKTIF'; }).length, undangan: u.length, terbit: u.filter(function (x) { return x.status === 'TERBIT'; }).length, tamu: d.all('TAMU').filter(function (x) { return x.status !== 'HAPUS'; }).length };
  }
};

/* ---------- jenis acara */
CC.jenisKeluar = function (j) { var J = CC.util.json; return { id: j.id, nama: j.nama, format_judul: j.format_judul, sebutan: j.sebutan, skema: J(j.skema_isian, []), bagian: J(j.bagian_bawaan, []), bawaan: J(j.bawaan, {}), status: j.status, urutan: j.urutan }; };
CC.A['jenis.list'] = { fn: function (ctx) { return CC.env.db.all('JENIS_ACARA').filter(function (j) { return ctx.me.peran === 'ADMIN' || (j.status === 'AKTIF' && CC.bolehJenis(ctx.me, j.id)) || CC.env.db.all('UNDANGAN').some(function (u) { return u.pemilik_id === ctx.me.id && u.jenis_acara_id === j.id && u.status !== 'HAPUS'; }); }).sort(function (a, b) { return a.urutan - b.urutan; }).map(CC.jenisKeluar); } };
CC.TIPE_BAGIAN = ['sampul', 'utama', 'bebas', 'pembuka', 'tokoh', 'hitung', 'kalender', 'cerita', 'susunan', 'lokasi', 'galeri', 'dresscode', 'video', 'amplop', 'rsvp', 'ucapan', 'tanya', 'penutup'];
CC.TIPE_ISIAN = ['teks', 'paragraf', 'tanggal', 'jam', 'foto', 'tautan'];
CC.A['jenis.simpan'] = {
  admin: true, tulis: true, fn: function (ctx, p) {
    var U = CC.util, nama = U.teks(p.nama, 60), f = {}, kunci = {}, lama = p.id ? CC.env.db.get('JENIS_ACARA', p.id) : null;
    if (!nama) f.nama = 'Wajib diisi';
    var skema = (Array.isArray(p.skema) ? p.skema : []).slice(0, 40).map(function (s) {
      return { k: U.teks(s.k, 40).toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, ''), label: U.teks(s.label, 60), tipe: CC.TIPE_ISIAN.indexOf(s.tipe) > -1 ? s.tipe : 'teks', wajib: s.wajib ? 1 : 0 };
    });
    skema.forEach(function (s) { if (!s.k || !s.label) f.skema = 'Setiap kolom perlu nama'; else if (kunci[s.k]) f.skema = 'Nama kolom "' + s.label + '" dipakai dua kali'; kunci[s.k] = 1; });
    if (!kunci.tanggal) f.skema = f.skema || 'Kolom Tanggal wajib ada';
    var bagian = (Array.isArray(p.bagian) ? p.bagian : []).filter(function (t, i, a) { return CC.TIPE_BAGIAN.indexOf(t) > -1 && a.indexOf(t) === i; });
    if (bagian[0] !== 'sampul') bagian = ['sampul'].concat(bagian.filter(function (t) { return t !== 'sampul'; }));
    var fj = U.teks(p.format_judul, 160); if (!fj) f.format_judul = 'Wajib diisi';
    if (Object.keys(f).length) throw CC.galat('VALIDASI', f.skema || 'Periksa isian yang ditandai.', f);
    var d = { nama: nama, format_judul: fj, sebutan: U.teks(p.sebutan, 80), skema_isian: JSON.stringify(skema), bagian_bawaan: JSON.stringify(bagian), status: p.status === 'ARSIP' ? 'ARSIP' : 'AKTIF' };
    if (p.id && !lama) throw CC.galat('TIDAK_ADA', 'Jenis acara tidak ditemukan.');
    if (lama) { CC.env.db.update('JENIS_ACARA', lama.id, d); CC.catat(ctx, 'Ubah jenis acara', nama, ''); return { id: lama.id }; }
    d.id = U.uid(p.rid) ? p.rid : CC.env.uuid(); d.urutan = CC.env.db.all('JENIS_ACARA').length + 1;
    d.bawaan = JSON.stringify({ tokoh: [{ nama: fj, ket: '' }], lokasi: [{ judul: nama, tanggal: '{{tanggal}}', mulai: '{{jam}}', tempat: '{{tempat}}', alamat: '{{alamat}}', peta: '{{peta}}' }], susunan: [{ jam: '{{jam}}', judul: nama, ket: '{{tempat}}' }] });
    CC.env.db.insert('JENIS_ACARA', d); CC.catat(ctx, 'Buat jenis acara', nama, '');
    return { id: d.id };
  }
};
