/* Logika_Rakit.gs — v2.13.0: fungsi murni untuk alur baru. Membersihkan data acara, membatasi data menurut tujuan (gabungan, akad, resepsi),
   dan menggabungkan template + data pelanggan + penyesuaian tampilan menjadi desain siap gambar. Dipakai server, mode demo, dan browser. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.TUJUAN = ['GABUNGAN', 'AKAD', 'RESEPSI'];
CC.NAMA_TUJUAN = { GABUNGAN: 'Gabungan', AKAD: 'Akad', RESEPSI: 'Resepsi' };
CC.KOLOM_ACARA = { AKAD: { tanggal: 'tanggal', jam: 'jam', jam_selesai: 'jam_selesai', tempat: 'tempat', alamat: 'alamat', peta: 'peta', zona: 'zona' }, RESEPSI: { tanggal: 'tanggal_resepsi', jam: 'jam_resepsi', jam_selesai: 'jam_resepsi_selesai', tempat: 'tempat_resepsi', alamat: 'alamat_resepsi', peta: 'peta_resepsi', zona: 'zona_resepsi' } };
CC.ZONA = ['WIB', 'WITA', 'WIT'];
CC.nikah = function (j) { return !!j && j.id === 'pernikahan'; };
CC.salin = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };
CC.refGambar = function (v) { return typeof v === 'string' && /^drv:[\w-]{5,80}:(jpg|png|webp|gif|svg):[01]$/.test(v) ? v : ''; };
CC.refMusik = function (v) { return typeof v === 'string' && /^(drv:[\w-]{5,80}:mp3:[01]|bawaan:(pagi|senja|malam))$/.test(v) ? v : ''; };
CC.tautanAman = function (v) { v = String(v || '').trim(); return v.length <= 1000 && /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; };
CC.sidik = function (o) { var t = JSON.stringify(o), h = 5381, k = 52711; for (var i = 0; i < t.length; i++) { h = ((h << 5) + h + t.charCodeAt(i)) | 0; k = ((k << 5) + k ^ t.charCodeAt(i)) | 0; } return (h >>> 0).toString(36) + (k >>> 0).toString(36); };

/* ---------- data acara: satu dokumen per undangan, terpisah dari desain */
CC.acaraKosong = function (jenis) { return { acara: CC.nikah(jenis) ? { zona: 'WITA', zona_resepsi: 'WITA', nama_akad: 'Akad Nikah', nama_resepsi: 'Resepsi' } : { zona: 'WITA' }, ada: CC.nikah(jenis) ? { akad: 1, resepsi: 1 } : { akad: 1, resepsi: 0 }, foto: 'pakai', galeri: [], cerita: [], susunan: [], rekening: [], alamat_kado: '', kutipan: '', sumber: '', keterangan: '', dresscode: { teks: '', warna: [] }, video: '', musik: null, lewati: {} }; };
CC.bersihAcara = function (jenis, x) {
  var T = CC.util.teks, o = CC.acaraKosong(jenis), A = x && typeof x.acara === 'object' && x.acara ? x.acara : {}, L = function (v, n, f) { return (Array.isArray(v) ? v : []).filter(function (y) { return y && typeof y === 'object'; }).slice(0, n).map(f); }; x = x && typeof x === 'object' ? x : {};
  (jenis.skema || []).forEach(function (s) {
    var v = A[s.k];
    if (s.tipe === 'foto') v = CC.refGambar(v); else if (s.tipe === 'tanggal') v = CC.util.tanggalSah(v) ? v : ''; else if (s.tipe === 'jam') v = /^([01]?\d|2[0-3])[:.][0-5]\d$/.test(v || '') ? String(v).replace('.', ':') : ''; else v = T(v, s.tipe === 'paragraf' || s.tipe === 'tautan' ? 1000 : 200);
    if (v) o.acara[s.k] = v; if (s.tipe === 'foto' && CC.refGambar(A[s.k + '_png'])) o.acara[s.k + '_png'] = A[s.k + '_png'];      // foto yang sama tanpa latar (v2.19)
  });
  ['zona', 'zona_resepsi'].forEach(function (k) { if (k === 'zona' || CC.nikah(jenis)) o.acara[k] = CC.ZONA.indexOf(A[k]) > -1 ? A[k] : k === 'zona' ? 'WITA' : o.acara.zona; });
  if (CC.nikah(jenis)) { o.acara.nama_akad = T(A.nama_akad, 60) || 'Akad Nikah'; o.acara.nama_resepsi = T(A.nama_resepsi, 60) || 'Resepsi'; var d = x.ada || {}; o.ada = { akad: d.akad === undefined || Number(d.akad) ? 1 : 0, resepsi: d.resepsi === undefined || Number(d.resepsi) ? 1 : 0 }; if (!o.ada.akad && !o.ada.resepsi) o.ada.akad = 1; }
  o.foto = x.foto === 'tanpa' ? 'tanpa' : 'pakai'; o.galeri = (Array.isArray(x.galeri) ? x.galeri : []).filter(CC.refGambar).slice(0, 20);
  o.cerita = L(x.cerita, 12, function (y) { return { waktu: T(y.waktu, 60), judul: T(y.judul, 120), ket: T(y.ket, 1500), foto: CC.refGambar(y.foto) }; }).filter(function (y) { return y.judul || y.ket; });
  o.susunan = L(x.susunan, 20, function (y) { return { jam: T(y.jam, 20), judul: T(y.judul, 120), ket: T(y.ket, 300), acara: /^(AKAD|RESEPSI)$/.test(y.acara || '') ? y.acara : '' }; }).filter(function (y) { return y.judul; });
  o.rekening = L(x.rekening, 6, function (y) { return { bank: T(y.bank, 60), nomor: T(y.nomor, 60), nama: T(y.nama, 100) }; }).filter(function (y) { return y.nomor; });
  o.alamat_kado = T(x.alamat_kado, 400); o.kutipan = T(x.kutipan, 1200); o.sumber = T(x.sumber, 120); o.keterangan = T(x.keterangan, 1000); o.video = CC.tautanAman(x.video);
  var dc = x.dresscode || {}; o.dresscode = { teks: T(dc.teks, 300), warna: (Array.isArray(dc.warna) ? dc.warna : []).filter(function (w) { return /^#[0-9a-f]{6}$/i.test(w); }).slice(0, 8) };
  o.musik = CC.bersihMusik(x.musik); Object.keys(x.lewati || {}).slice(0, 12).forEach(function (k) { if (/^[a-z_]{2,20}$/.test(k) && x.lewati[k]) o.lewati[k] = 1; });
  return o;
};
/* null = belum memilih, jadi musik bawaan template dipakai. {aset:''} = sengaja tanpa musik. */
CC.bersihMusik = function (m) { if (!m || typeof m !== 'object') return null; var v = Number(m.volume); return { aset: CC.refMusik(m.aset), mulai: 0, volume: isFinite(v) ? Math.max(0, Math.min(1, v)) : .6, nama: CC.util.teks(m.nama, 80) }; };
/* semua berkas yang dirujuk sebuah objek, untuk memeriksa hak pakainya */
CC.refDi = function (o) { var m = JSON.stringify(o || {}).match(/drv:[\w-]{5,80}:\w{2,5}:[01]/g) || []; return m.filter(function (r, i) { return m.indexOf(r) === i; }); };

/* ---------- acara mana yang masuk ke sebuah tujuan */
CC.acaraTujuan = function (jenis, data, tujuan) { if (!CC.nikah(jenis)) return ['UTAMA']; var L = []; if (tujuan !== 'RESEPSI' && (tujuan === 'AKAD' || data.ada.akad)) L.push('AKAD'); if (tujuan !== 'AKAD' && (tujuan === 'RESEPSI' || data.ada.resepsi)) L.push('RESEPSI'); return L; };
CC.rincianAcara = function (jenis, data, id) {
  var K = CC.KOLOM_ACARA[id === 'RESEPSI' ? 'RESEPSI' : 'AKAD'], A = data.acara, o = { id: id, judul: id === 'RESEPSI' ? A.nama_resepsi : id === 'AKAD' ? A.nama_akad : jenis.sebutan || jenis.nama }; Object.keys(K).forEach(function (k) { o[k] = A[K[k]] || ''; }); if (!o.zona) o.zona = 'WITA'; return o;
};
CC.kurangAcara = function (jenis, data, tujuan) {
  var A = data.acara, E = CC.acaraTujuan(jenis, data, tujuan), nk = CC.nikah(jenis), R = CC.KOLOM_ACARA.RESEPSI, K = CC.KOLOM_ACARA.AKAD, milik = {}, o = [], sah = function (s, v) { return typeof v === 'string' && v.trim() && (s.tipe !== 'tanggal' || CC.util.tanggalSah(v)); };
  Object.keys(K).forEach(function (k) { milik[K[k]] = 'AKAD'; milik[R[k]] = 'RESEPSI'; });
  (jenis.skema || []).forEach(function (s) { var e = nk ? milik[s.k] : ''; if (e && E.indexOf(e) < 0) return; var wajib = s.wajib; if (e === 'RESEPSI') wajib = [R.tanggal, R.jam, R.tempat].indexOf(s.k) > -1; if (wajib && !sah(s, A[s.k])) o.push({ k: s.k, label: s.label }); });
  return o;
};
/* data yang boleh dikirim untuk satu tujuan. Data acara lain dibuang, bukan disembunyikan. */
CC.lingkup = function (jenis, data, tujuan, varian) {
  data = CC.salin(data); var E = CC.acaraTujuan(jenis, data, tujuan), A = data.acara, R = CC.KOLOM_ACARA.RESEPSI, K = CC.KOLOM_ACARA.AKAD, daftar = E.map(function (e) { return CC.rincianAcara(jenis, data, e); });
  if (CC.nikah(jenis)) {
    if (E.length === 1 && E[0] === 'RESEPSI') Object.keys(K).forEach(function (k) { A[K[k]] = A[R[k]] || ''; }); if (E.length === 1) Object.keys(R).forEach(function (k) { delete A[R[k]]; });
    if (E.indexOf('RESEPSI') < 0) delete A.nama_resepsi; if (E.indexOf('AKAD') < 0) delete A.nama_akad;
    data.susunan = data.susunan.filter(function (x) { return !x.acara || E.indexOf(x.acara) > -1; }); data.ada = { akad: E.indexOf('AKAD') > -1 ? 1 : 0, resepsi: E.indexOf('RESEPSI') > -1 ? 1 : 0 };
  }
  if (varian === 'tanpa' || data.foto === 'tanpa') { (jenis.skema || []).forEach(function (s) { if (s.tipe === 'foto') { delete A[s.k]; delete A[s.k + '_png']; } }); data.galeri = []; data.cerita.forEach(function (c) { c.foto = ''; }); }
  var u = daftar[0] || {}; ['judul', 'tanggal', 'jam', 'jam_selesai', 'zona', 'tempat', 'alamat', 'peta'].forEach(function (k) { A['acara_aktif_' + k] = u[k] || ''; });
  if (daftar.length > 1) A.acara_aktif_judul = daftar.map(function (x) { return x.judul; }).join(' & ');
  delete data.lewati; return { acara: A, data: data, daftar: daftar, aktif: E };
};
CC.ringkasAcara = function (jenis, data, tujuan) { var n = CC.judulDari ? CC.judulDari(jenis, data.acara) : '', L = CC.acaraTujuan(jenis, data, tujuan).map(function (e) { return CC.rincianAcara(jenis, data, e); }); return { judul: n, acara: L.map(function (x) { return { id: x.id, judul: x.judul, tanggal: x.tanggal, jam: x.jam, zona: x.zona, tempat: x.tempat }; }) }; };

/* ---------- kelengkapan. Yang sengaja dilewati dihitung lengkap */
CC.kelengkapan = function (jenis, data) {
  var A = data.acara, L = [], W = function (k, label, ok, langkah, lewat) { L.push({ k: k, label: label, ok: !!ok || !!(lewat && data.lewati[lewat]), langkah: langkah, wajib: !lewat }); }, ada = function (k) { return !!String(A[k] || '').trim(); }, nk = CC.nikah(jenis);
  if (nk) {
    W('panggilan_pria', 'Nama panggilan pria', ada('panggilan_pria'), 1); W('nama_pria', 'Nama lengkap pria', ada('nama_pria'), 1); W('panggilan_wanita', 'Nama panggilan wanita', ada('panggilan_wanita'), 1); W('nama_wanita', 'Nama lengkap wanita', ada('nama_wanita'), 1); W('ortu', 'Nama orang tua', ada('ortu_pria') && ada('ortu_wanita'), 1, 'ortu');
    CC.acaraTujuan(jenis, data, 'GABUNGAN').forEach(function (e) { var r = CC.rincianAcara(jenis, data, e); W(CC.KOLOM_ACARA[e].tanggal, 'Tanggal ' + r.judul, CC.util.tanggalSah(r.tanggal), 2); W(CC.KOLOM_ACARA[e].jam, 'Jam ' + r.judul, r.jam, 2); W(CC.KOLOM_ACARA[e].tempat, 'Tempat ' + r.judul, r.tempat, 2); });
  } else (jenis.skema || []).forEach(function (s) { if (s.wajib && s.tipe !== 'foto') W(s.k, s.label, ada(s.k), /^(tanggal|jam|jam_selesai|tempat|alamat|peta)$/.test(s.k) ? 2 : 1); });
  W('foto_utama', 'Foto', data.foto === 'tanpa' || ada('foto_utama') || ada('foto_pria') || ada('foto_wanita') || Object.keys(A).some(function (k) { return /^foto_\w+_png$/.test(k) && A[k]; }), 3, 'foto'); W('galeri', 'Galeri', data.foto === 'tanpa' || data.galeri.length, 3, 'galeri');
  W('cerita', nk ? 'Cerita cinta' : 'Cerita', data.cerita.length, 4, 'cerita'); W('rekening', 'Amplop digital', data.rekening.length || data.alamat_kado, 4, 'hadiah');
  var n = L.filter(function (x) { return x.ok; }).length; return { persen: Math.round(n / L.length * 100), kurang: L.filter(function (x) { return !x.ok; }), jumlah: L.length };
};

/* ---------- template bawaan dengan ID tetap, supaya penyesuaian pelanggan selalu menunjuk elemen yang sama */
CC.idTetap = function (d) { var n = {}; d.bagian.forEach(function (b) { n[b.tipe] = (n[b.tipe] || 0) + 1; b.id = 'b-' + b.tipe + (n[b.tipe] > 1 ? n[b.tipe] : ''); (b.hiasan || []).forEach(function (h, i) { h.id = 'h-' + b.tipe + '-' + (i + 1); }); }); return d; };
CC.dasarBawaan = function (kode, jenis) { return CC.idTetap(Templat.buat(kode, jenis)); };

CC.rakit = function (dasar, jenis, data, o) {
  o = o || {}; var L = CC.lingkup(jenis, data, o.tujuan || 'GABUNGAN', o.varian), D = L.data, E = L.aktif, dua = E.length > 1, resepsi = !dua && E[0] === 'RESEPSI';
  var musik = o.musik || D.musik || (dasar.ai ? null : dasar.musik) || { aset: '', mulai: 0, volume: .6 };
  if (dasar.ai) return { v: 1, ai: CC.salin(dasar.ai), varian: o.varian === 'tanpa' || D.foto === 'tanpa' ? 'tanpa' : 'foto', tujuan: o.tujuan || 'GABUNGAN', acara: L.acara, daftar: L.daftar, data: { galeri: D.galeri, cerita: D.cerita, susunan: D.susunan, rekening: D.rekening, alamat_kado: D.alamat_kado, kutipan: D.kutipan, sumber: D.sumber, keterangan: D.keterangan }, ubahan: CC.salin(o.ubahan || {}), musik: musik };
  var d = CC.salin(dasar), bw = jenis.bawaan || {}, RES = /\{\{\s*[a-z]+_resepsi/, AKD = /\{\{\s*(tanggal|jam|jam_selesai|tempat|alamat|peta)\s*[|}]/, milik = function (x) { var s = JSON.stringify(x); return RES.test(s) ? 'RESEPSI' : AKD.test(s) ? 'AKAD' : ''; }, ubahKunci = function (x) { return resepsi ? JSON.parse(JSON.stringify(x).replace(/jam_resepsi_selesai/g, 'jam_selesai').replace(/_resepsi/g, '')) : x; }, J = {}; L.daftar.forEach(function (x) { J[x.id] = x.judul; });
  var acaraItem = function (item, cadangan) { var a = (Array.isArray(item) ? item : []).filter(milik); if (!a.length) a = CC.salin(cadangan || []); if (!CC.nikah(jenis)) return a; return a.filter(function (x) { return E.indexOf(milik(x)) > -1; }).map(function (x) { var m = milik(x); x = ubahKunci(x); if (x.judul !== undefined) x.judul = J[m]; if (dua && m === 'RESEPSI') x.zona = '{{zona_resepsi}}'; return x; }); };
  d.acara = L.acara; delete d.pratinjau; delete d.disimpan; d.musik = musik;
  d.bagian.forEach(function (b) {
    var i = b.isi = b.isi || {}, bebas = function (k, v) { if (!d.kustom && i[k] !== undefined && !/\{\{/.test(i[k] || '')) i[k] = v; };
    if (/^(sampul|utama)$/.test(b.tipe)) { bebas('judul', jenis.format_judul); if (i.foto && !(d.kustom && /^drv:/.test(i.foto))) i.foto = 'acara:foto_utama'; if (CC.nikah(jenis) && !dua && (!i.atas || i.atas === jenis.sebutan || i.atas === jenis.nama)) i.atas = J[E[0]]; if (b.tipe === 'sampul' && i.tanggal !== undefined) bebas('tanggal', '{{tanggal|angka}}'); if (b.tipe === 'utama' && i.sub) bebas('sub', '{{tanggal}}'); }
    else if (b.tipe === 'pembuka') { if (D.kutipan) { i.teks = D.kutipan; i.sumber = D.sumber; } }
    else if (b.tipe === 'tokoh') { if (!(Array.isArray(i.item) ? i.item : []).every(function (x) { return /\{\{/.test((x || {}).nama || ''); }) || !(i.item || []).length) i.item = CC.salin(bw.tokoh || [{ nama: jenis.format_judul, ket: '' }]); i.item.forEach(function (x) { if (x.foto && !/^acara:/.test(x.foto) && !d.kustom) x.foto = ''; if (/ortu_(pria|wanita)/.test(x.ket || '') && !L.acara[/ortu_pria/.test(x.ket) ? 'ortu_pria' : 'ortu_wanita']) x.ket = ''; }); }
    else if (b.tipe === 'hitung') { if (dua) { i.teks = 'Menuju ' + J.AKAD + '\n{{tanggal}}'; } else bebas('teks', '{{tanggal}}'); }
    else if (b.tipe === 'kalender') { if (!/\{\{/.test(i.judul || '')) i.judul = '{{tanggal|bulan}} {{tanggal|tahun}}'; }
    else if (b.tipe === 'lokasi') { i.item = acaraItem(i.item, bw.lokasi); if (D.keterangan) i.teks = D.keterangan; }
    else if (b.tipe === 'susunan') i.item = D.susunan.length ? D.susunan.map(function (x) { return { jam: x.jam, judul: x.judul, ket: x.ket }; }) : acaraItem(i.item, bw.susunan);
    else if (b.tipe === 'galeri') i.foto = D.galeri; else if (b.tipe === 'cerita') i.item = D.cerita; else if (b.tipe === 'amplop') { i.item = D.rekening; i.alamat = D.alamat_kado; } else if (b.tipe === 'video') i.url = D.video; else if (b.tipe === 'tanya') i.item = [];
    else if (b.tipe === 'dresscode') { i.warna = D.dresscode.warna; if (D.dresscode.teks) i.teks = D.dresscode.teks; if (!i.warna.length && !D.dresscode.teks) b.sembunyi = 1; }
    else if (b.tipe === 'penutup') { bebas('nama', jenis.format_judul); if (i.foto && !(d.kustom && /^drv:/.test(i.foto))) i.foto = 'acara:foto_utama'; }
    /* tulisan bebas yang berisi jadwal: hanya yang sesuai tujuan yang dipertahankan */
    if (CC.nikah(jenis) && !dua) { var H = b.hiasan || [], adaRes = H.some(function (h) { return RES.test(h.tk || ''); }); b.hiasan = H.filter(function (h) { var t = h.tk || ''; if (E[0] === 'AKAD') return !RES.test(t); return RES.test(t) || !adaRes || !AKD.test(t); }).map(function (h) { if (h.tk) h.tk = ubahKunci({ t: h.tk }).t; return h; }); }
  });
  /* satu kata yang sangat panjang pada nama panggilan: hurufnya diperkecil supaya tidak terpenggal di tengah kata */
  if (CC.nikah(jenis)) { var pjg = [L.acara.panggilan_pria, L.acara.panggilan_wanita].join(' ').split(/[\s-]+/).reduce(function (m, k) { return Math.max(m, k.length); }, 0), kecil = Math.max(.6, 12 / pjg); if (kecil < 1) d.bagian.forEach(function (b) { if (!/^(sampul|utama|penutup)$/.test(b.tipe)) return; b.gaya = b.gaya && typeof b.gaya === 'object' ? b.gaya : {}; b.gaya.skala = Math.max(.6, (Number(b.gaya.skala) || 1) * kecil); }); }
  delete d.kustom; CC.terapkanUbahan(d, o.ubahan); CC.siapPeran(d, D, o.varian === 'tanpa' || D.foto === 'tanpa'); return d;
};

/* ---------- bingkai berperan (v2.19) */
CC.bingkaiPeran = function (d) { var L = []; ((d && d.bagian) || []).forEach(function (b) { (b.hiasan || []).forEach(function (h) { if (h && h.fp && /^btk:/.test(h.aset || '')) L.push(h); }); }); return L; };
/* foto galeri ikut dibawa walau halaman galerinya tidak ada; undangan tanpa foto menyembunyikan bingkainya */
CC.siapPeran = function (d, data, tanpa) { CC.bingkaiPeran(d).forEach(function (h) { var m = /^galeri_(\d{1,2})$/.exec(h.fp); if (tanpa) h.sembunyi = 1; else if (m && data.galeri[m[1] - 1]) d.acara[h.fp] = data.galeri[m[1] - 1]; }); };
/* untuk tamu: bingkai yang fotonya tidak diisi disembunyikan, dan foto contohnya tidak ikut dikirim */
CC.peranBuang = function (d) { CC.bingkaiPeran(d).forEach(function (h) { if (h.bt && typeof h.bt === 'object') { if (Templat.isiPeran(h, d)) h.bt.foto = Templat.refPeran(h.fp, d.acara, Templat.galeriDi(d)).ref; else { delete h.bt.foto; h.sembunyi = 1; } } else if (!Templat.isiPeran(h, d)) h.sembunyi = 1; }); return d; };

/* ---------- penyesuaian pelanggan. Kunci: "<id bagian>/h:<id hiasan>" atau "<id bagian>/k:<nama blok>"; template AI memakai data-id langsung.
   x, y = geseran dalam persen lebar layar; s = pengali ukuran; aset = gambar pengganti; sembunyi = 1 */
CC.BATAS_UBAH = { x: 120, y: 200, sMin: .4, sMaks: 2.5 };
CC.IZIN = ['move', 'fontSize', 'resize', 'replace', 'hide'];
CC.KUNCI_BLOK = /^(sapa|sp|nt|tbbuka|frm|ucp|buka|kepala)/;      // tombol buka, nama tamu, formulir: boleh digeser, tidak boleh hilang
/* kelompok kuota dan mode: gabungan, atau pasangan akad dan resepsi */
CC.kelompok = function (t) { return t === 'GABUNGAN' ? 'GABUNGAN' : 'TERPISAH'; };
CC.elemenDesain = function (d, izin) {
  izin = izin || {}; var L = [];
  d.bagian.forEach(function (b) {
    var tiga = b.kam && b.kam.on; (b.hiasan || []).forEach(function (h) { var id = b.id + '/h:' + h.id, tk = h.aset === 'teks', latar = !tk && Number(h.lebar) >= 95, btk = /^btk:/.test(h.aset || ''), z = Array.isArray(izin[id]) ? izin[id] : btk ? (h.kunci || latar || tiga ? ['replace'] : ['move', 'resize', 'hide', 'replace']) : latar || (tiga && !tk && !h.slot) || h.peran && h.peran.p ? [] : tk ? ['move', 'fontSize', 'hide'] : ['move', 'resize', 'hide'].concat(/^drv:/.test(h.aset || '') ? ['replace'] : []); L.push({ id: id, bagian: b.tipe, jenis: tk ? 'teks' : 'gambar', nama: h.slot || (tk ? CC.util.teks(h.tk, 40) : 'Hiasan'), izin: z }); });
    var k = b.id + '/k:*'; L.push({ id: k, bagian: b.tipe, jenis: 'blok', nama: 'Isi bagian', izin: Array.isArray(izin[k]) ? izin[k] : ['move', 'fontSize', 'resize', 'hide'] });
  }); return L;
};
CC.izinElemen = function (dasar, id) {
  if (dasar.ai) { var e = (dasar.ai.elemen || []).filter(function (x) { return x.id === id; })[0]; return e ? (dasar.izin && Array.isArray(dasar.izin[id]) ? dasar.izin[id].filter(function (z) { return e.izin.indexOf(z) > -1; }) : e.izin) : null; }
  var m = /^([\w-]{1,100})\/([hk]):([\w-]{1,100})$/.exec(id || ''); if (!m) return null; var L = CC.elemenDesain(dasar, dasar.izin), c = L.filter(function (x) { return x.id === (m[2] === 'h' ? id : m[1] + '/k:*'); })[0]; if (!c) return null;
  return m[2] === 'k' && CC.KUNCI_BLOK.test(m[3]) ? c.izin.filter(function (z) { return z !== 'hide'; }) : c.izin;
};
CC.bersihUbahan = function (dasar, ubah) {
  var o = {}, B = CC.BATAS_UBAH, tolak = function (t) { throw CC.galat('DILARANG', t); }, K = ubah && typeof ubah === 'object' && !Array.isArray(ubah) ? Object.keys(ubah) : [];
  if (K.length > 300) throw CC.galat('VALIDASI', 'Terlalu banyak penyesuaian.');
  K.forEach(function (id) {
    var z = CC.izinElemen(dasar, id), u = ubah[id], x = {}, n = function (k, a, b) { var v = Number(u[k]); if (!isFinite(v)) throw CC.galat('VALIDASI', 'Ukuran atau posisi tidak valid.'); return Math.round(Math.max(a, Math.min(b, v)) * 1000) / 1000; };
    if (!u || typeof u !== 'object') return; if (!z) tolak('Elemen "' + CC.util.teks(id, 60) + '" tidak ada di template ini.');
    Object.keys(u).forEach(function (k) {
      if (u[k] === undefined || u[k] === null) return;
      if (k === 'x' || k === 'y') { var v = n(k, -B[k], B[k]); if (v && z.indexOf('move') < 0) tolak('Posisi elemen ini dikunci oleh admin.'); if (v) x[k] = v; }
      else if (k === 's') { var s = n(k, B.sMin, B.sMaks); if (s !== 1 && z.indexOf('resize') < 0 && z.indexOf('fontSize') < 0) tolak('Ukuran elemen ini dikunci oleh admin.'); if (s !== 1) x.s = s; }
      else if (k === 'aset') { if (!u.aset) return; if (z.indexOf('replace') < 0) tolak('Gambar ini tidak boleh diganti.'); if (!CC.refGambar(u.aset)) throw CC.galat('VALIDASI', 'Gambar pengganti tidak valid.'); x.aset = u.aset; }
      else if (k === 'sembunyi') { if (!Number(u.sembunyi)) return; if (z.indexOf('hide') < 0) tolak('Elemen ini tidak boleh disembunyikan.'); x.sembunyi = 1; }
      else if (k === 'fz' || k === 'fx' || k === 'fy') { if (z.indexOf('replace') < 0) tolak('Foto ini tidak boleh diubah.'); x[k] = k === 'fz' ? n(k, .1, 6) : n(k, -400, 400); }
      else if (k === 'fr') { if (z.indexOf('replace') < 0) tolak('Foto ini tidak boleh diubah.'); if (CC.refGambar(u.fr)) x.fr = u.fr; }
      else tolak('Perubahan "' + CC.util.teks(k, 30) + '" tidak tersedia untuk pelanggan.');
    });
    if (Object.keys(x).length) o[id] = x;
  }); return o;
};
/* bingkai foto: bentuk dan letaknya tetap, hanya foto di dalamnya yang diganti atau diatur */
CC.fotoBingkai = function (t, u) { if (!u.aset && u.fz === undefined && u.fx === undefined && u.fy === undefined) return; var b = t.bt = t.bt && typeof t.bt === 'object' ? t.bt : {}; if (u.aset) { b.foto = u.aset; delete t.fp; } if (u.fr) b.utk = u.fr; ['z', 'px', 'py', 'ox', 'oy', 'utuh'].forEach(function (k) { delete b[k]; }); if (u.fz !== undefined) b.z = u.fz; if (u.fx !== undefined) b.ox = u.fx; if (u.fy !== undefined) b.oy = u.fy; };
CC.terapkanUbahan = function (d, ubah) {
  var N = function (v, a) { v = Number(v); return isFinite(v) ? v : a; };
  var blok = function (p, u) { if (u.x) p.x = N(p.x, 0) + u.x; if (u.y) p.y = N(p.y, 0) + u.y; if (u.s) p.s = N(p.s, 1) * u.s; if (u.sembunyi) p.sembunyi = 1; };
  /* p = letak HP atau letak khusus tablet/laptop. Pada elemen yang menempel ke bawah, nilai y yang lebih besar berarti lebih tinggi. */
  var hias = function (p, u, teks, dasar) {
    if (u.s && teks) { if (p.uk !== undefined) p.uk = N(p.uk, 7) * u.s; } else if (u.s && p.lebar !== undefined) { var l = N(p.lebar, 30) * u.s; if (p.x !== undefined) p.x = N(p.x, 0) + (N(p.lebar, 30) - l) / 2; p.lebar = l; }
    if (u.x && p.x !== undefined) p.x = N(p.x, 0) + u.x; if (u.y && p.y !== undefined) p.y = N(p.y, 0) + (dasar ? -u.y : u.y); if (u.sembunyi) p.sembunyi = 1;
  };
  Object.keys(ubah || {}).forEach(function (id) {
    var m = /^([\w-]+)\/([hk]):([\w-]+)$/.exec(id), u = ubah[id], b = m && d.bagian.filter(function (x) { return x.id === m[1]; })[0], t, P; if (!b) return;
    if (m[2] === 'k') { b.blok = b.blok && typeof b.blok === 'object' ? b.blok : {}; t = b.blok[m[3]] = b.blok[m[3]] || {}; blok(t, u); }
    else { t = (b.hiasan || []).filter(function (h) { return h.id === m[3]; })[0]; if (!t) return; var tk = t.aset === 'teks'; if (tk && u.s) { t.ts = t.ts || {}; t.ts.uk = N(t.ts.uk, 7) * u.s; } hias(t, u, tk, t.dasar); if (/^btk:/.test(t.aset || '')) CC.fotoBingkai(t, u); else if (u.aset) t.aset = u.aset; }
    P = t.pr && typeof t.pr === 'object' ? t.pr : {}; Object.keys(P).forEach(function (k) { if (!P[k] || typeof P[k] !== 'object') return; if (m[2] === 'k') blok(P[k], u); else hias(P[k], u, t.aset === 'teks', P[k].dasar === undefined ? t.dasar : P[k].dasar); });
  }); return d;
};
