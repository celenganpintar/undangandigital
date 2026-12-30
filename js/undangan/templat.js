/* templat.js — definisi bagian undangan (dipakai editor & mesin), empat template bawaan, dan data contoh. */
var Templat = (function () {
  'use strict';
  var F = function (k, label, t, extra) { return Object.assign({ k: k, label: label, t: t || 'teks' }, extra); };
  var L = function (k, label, g) { return F(k, label, 'teks', { g: g, lj: 1 }); }, C = function (k, label, g) { return F(k, label, 'cek', { g: g, lj: 1 }); };
  var DEF = {
    sampul: { label: 'Sampul', ikon: 'amplop', varian: [['tengah', 'Tengah'], ['amplop', 'Amplop'], ['bingkai', 'Foto berbingkai'], ['penuh', 'Foto penuh'], ['kartu', 'Kartu di tengah'], ['bulat', 'Foto bundar'], ['garis', 'Bingkai garis'], ['atas', 'Foto di atas'], ['polaroid', 'Polaroid'], ['oval', 'Foto oval'], ['kiri', 'Rata kiri'], ['bebas', 'Bebas (kosong)']], isi: [F('atas', 'Teks kecil'), F('judul', 'Judul'), F('tanggal', 'Tanggal'), F('foto', 'Foto', 'foto'), F('sapa', 'Sapaan tamu'), F('tombol', 'Tulisan tombol'), F('catatan', 'Catatan kecil')] },
    utama: { label: 'Halaman utama', ikon: 'foto', varian: [['penuh', 'Foto penuh'], ['bingkai', 'Bingkai lengkung'], ['oval', 'Bingkai oval'], ['teks', 'Tanpa foto'], ['bulat', 'Foto bundar'], ['polaroid', 'Polaroid'], ['atas', 'Foto di atas']], isi: [F('atas', 'Teks kecil'), F('judul', 'Judul'), F('sub', 'Keterangan'), F('foto', 'Foto', 'foto')] },
    bebas: { label: 'Kanvas bebas', ikon: 'edit', varian: [['satu', 'Satu layar'], ['setengah', 'Setengah layar'], ['panjang', 'Satu setengah layar']], isi: [] },
    pembuka: { label: 'Pembuka / ayat', ikon: 'kutip', varian: [['polos', 'Polos'], ['kartu', 'Kartu'], ['garis', 'Bergaris'], ['kubah', 'Kubah'], ['bingkai', 'Bingkai ganda'], ['kutip', 'Tanda kutip']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('sumber', 'Sumber')] },
    tokoh: { label: 'Mempelai / tokoh', ikon: 'orang', varian: [['tumpuk', 'Bersusun'], ['sejajar', 'Berdampingan'], ['kartu', 'Kartu'], ['bundar', 'Foto bundar'], ['selang', 'Selang-seling'], ['polaroid', 'Polaroid']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('item', 'Orang', 'item', { satuan: 'orang', maks: 6, f: [F('foto', 'Foto', 'foto'), F('nama', 'Nama'), F('ket', 'Keterangan', 'paragraf'), F('ig', 'Instagram (tanpa @)')] }), L('dan', 'Penghubung dua nama', '&')] },
    hitung: { label: 'Hitung mundur', ikon: 'jam', varian: [['kotak', 'Kotak'], ['lingkar', 'Lingkaran'], ['besar', 'Angka besar'], ['baris', 'Satu baris'], ['kartu', 'Kartu menyatu'], ['cincin', 'Cincin berjalan'], ['balik', 'Papan angka'], ['garis', 'Kotak garis'], ['pita', 'Pita warna']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('tombol', 'Tulisan tombol kalender'), C('s_detik', 'Tampilkan detik', 1), L('t_hari', 'Tulisan Hari', 'Hari'), L('t_jam', 'Tulisan Jam', 'Jam'), L('t_menit', 'Tulisan Menit', 'Menit'), L('t_detik', 'Tulisan Detik', 'Detik'), L('t_tiba', 'Saat hari acara', 'Hari bahagia telah tiba'), L('t_lewat', 'Setelah acara', 'Acara telah berlangsung. Terima kasih atas doa Anda.')] },
    kalender: { label: 'Kalender', ikon: 'kalender', varian: [['kertas', 'Lembar kertas'], ['polos', 'Polos'], ['besar', 'Tanggal besar'], ['minggu', 'Satu minggu'], ['garis', 'Berbingkai']], isi: [F('judul', 'Judul'), F('tombol', 'Tulisan tombol kalender')] },
    cerita: { label: 'Cerita cinta', ikon: 'hati', varian: [['garis', 'Garis waktu'], ['kartu', 'Kartu bergambar'], ['selang', 'Selang-seling'], ['geser', 'Geser samping'], ['polaroid', 'Polaroid']], isi: [F('judul', 'Judul'), F('item', 'Cerita', 'item', { satuan: 'cerita', maks: 12, f: [F('waktu', 'Waktu'), F('judul', 'Judul'), F('ket', 'Cerita', 'paragraf'), F('foto', 'Foto', 'foto')] })] },
    susunan: { label: 'Susunan acara', ikon: 'daftar', varian: [['garis', 'Garis waktu'], ['selang', 'Kiri-kanan'], ['daftar', 'Daftar'], ['kartu', 'Kartu'], ['tengah', 'Rata tengah'], ['pil', 'Jam berwarna']], isi: [F('judul', 'Judul'), F('item', 'Acara', 'item', { satuan: 'acara', maks: 20, f: [F('jam', 'Jam'), F('judul', 'Nama acara'), F('ket', 'Keterangan')] })] },
    lokasi: { label: 'Waktu & lokasi', ikon: 'peta', varian: [['kartu', 'Kartu'], ['polos', 'Polos'], ['tiket', 'Tiket'], ['kubah', 'Kubah'], ['garis', 'Berbingkai'], ['tanggal', 'Tanggal besar'], ['warna', 'Kartu berwarna']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('item', 'Tempat', 'item', { satuan: 'tempat', maks: 6, f: [F('judul', 'Nama acara'), F('tanggal', 'Tanggal'), F('mulai', 'Mulai'), F('selesai', 'Selesai'), F('tempat', 'Tempat'), F('alamat', 'Alamat', 'paragraf'), F('peta', 'Tautan Google Maps')] }), C('s_peta', 'Tampilkan tombol peta', 1), C('s_jam', 'Tampilkan ikon jam', 1), L('tombol', 'Tulisan tombol peta', 'Buka Peta'), L('t_selesai', 'Bila jam selesai kosong', 'selesai')] },
    galeri: { label: 'Galeri foto', ikon: 'galeri', varian: [['mozaik', 'Mozaik'], ['geser', 'Geser'], ['tumpuk', 'Kartu bertumpuk'], ['kisi', 'Kotak rapi'], ['susun', 'Satu besar'], ['polaroid', 'Polaroid'], ['panjang', 'Lebar penuh'], ['bundar', 'Bundar']], isi: [F('judul', 'Judul'), F('foto', 'Foto', 'fotoBanyak', { maks: 20 }), L('tombol', 'Tulisan tombol kartu', 'Foto berikutnya')] },
    dresscode: { label: 'Dress code', ikon: 'baju', varian: [['lingkar', 'Lingkaran'], ['palang', 'Pita warna'], ['kotak', 'Kotak'], ['tetes', 'Tetes'], ['tindih', 'Bertindih']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('warna', 'Warna', 'warnaBanyak', { maks: 8 })] },
    video: { label: 'Video', ikon: 'video', varian: [['biasa', 'Biasa'], ['bingkai', 'Berbingkai'], ['penuh', 'Lebar penuh'], ['garis', 'Garis tepi']], isi: [F('judul', 'Judul'), F('url', 'Tautan YouTube')] },
    amplop: { label: 'Amplop digital', ikon: 'hadiah', varian: [['kartu', 'Kartu'], ['polos', 'Polos'], ['atm', 'Kartu bank'], ['garis', 'Berbingkai'], ['warna', 'Kartu berwarna']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('item', 'Rekening', 'item', { satuan: 'rekening', maks: 6, f: [F('bank', 'Bank / e-wallet'), F('nomor', 'Nomor'), F('nama', 'Atas nama')] }), F('alamat', 'Alamat kirim kado', 'paragraf'), L('tombol', 'Tulisan tombol salin', 'Salin nomor'), L('t_an', 'Sebelum nama pemilik', 'a.n.'), L('t_kado', 'Judul alamat kado', 'Kirim kado'), L('tombol2', 'Tombol salin alamat', 'Salin alamat')] },
    rsvp: { label: 'Konfirmasi hadir', ikon: 'centang', varian: [['kartu', 'Kartu'], ['polos', 'Polos'], ['sejajar', 'Pilihan sejajar'], ['surat', 'Kartu surat'], ['garis', 'Berbingkai'], ['warna', 'Kartu berwarna']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('tombol', 'Tulisan tombol'), C('s_ragu', 'Tampilkan pilihan ragu', 1), C('s_jumlah', 'Tanyakan jumlah orang', 1), C('s_kode', 'Tampilkan QR setelah menjawab hadir', 1), L('t_hadir', 'Pilihan hadir', 'Hadir'), L('t_tidak', 'Pilihan tidak hadir', 'Tidak hadir'), L('t_ragu', 'Pilihan ragu', 'Masih ragu'), L('t_jumlah', 'Tulisan jumlah', 'Jumlah orang'), L('t_nama', 'Isian nama (link grup)', 'Nama Anda'), L('t_okh', 'Terima kasih: hadir', 'Terima kasih, sampai jumpa di acara!'), L('t_okt', 'Terima kasih: tidak hadir', 'Terima kasih sudah mengabari kami.'), L('t_okr', 'Terima kasih: ragu', 'Terima kasih, kami tunggu kepastiannya.'), L('t_kode', 'Keterangan QR', 'Tunjukkan kode ini kepada penerima tamu.'), L('t_ubah', 'Tombol ubah jawaban', 'Ubah jawaban'), L('t_tutup', 'Bila sudah ditutup', 'Batas waktu konfirmasi sudah lewat. Silakan hubungi kami langsung.')] },
    ucapan: { label: 'Ucapan & doa', ikon: 'pesan', varian: [['kartu', 'Kartu'], ['gelembung', 'Gelembung'], ['geser', 'Geser samping'], ['catatan', 'Kertas catatan'], ['kutip', 'Kutipan'], ['garis', 'Bergaris']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), C('s_tgl', 'Tampilkan tanggal ucapan', 1), L('tombol', 'Tulisan tombol', 'Kirim Ucapan'), L('t_isi', 'Petunjuk kotak isian', 'Tulis ucapan dan doa Anda'), L('t_kosong', 'Bila belum ada ucapan', 'Jadilah yang pertama mengirim ucapan.')] },
    tanya: { label: 'Tanya jawab', ikon: 'tanya', varian: [['garis', 'Bergaris'], ['kartu', 'Kartu'], ['kotak', 'Kotak garis'], ['nomor', 'Bernomor']], isi: [F('judul', 'Judul'), F('item', 'Pertanyaan', 'item', { satuan: 'pertanyaan', maks: 12, f: [F('t', 'Pertanyaan'), F('j', 'Jawaban', 'paragraf')] })] },
    penutup: { label: 'Penutup', ikon: 'bunga', varian: [['polos', 'Polos'], ['foto', 'Dengan foto'], ['kartu', 'Kartu'], ['bingkai', 'Foto berbingkai']], isi: [F('judul', 'Judul'), F('teks', 'Teks', 'paragraf'), F('nama', 'Nama'), F('foto', 'Foto', 'foto')] }
  };
  /* bagian kecil yang bisa diatur sendiri: [kunci, nama, jenis, pemilih CSS, kunci isian, wajib tampil].
     jenis: tombol, kartu, teks, foto */
  var KOM = {
    sampul: [['tombol', 'Tombol', 'tombol', '.buka', ['tombol'], 1], ['kartu', 'Kartu tamu', 'kartu', '.sapa'], ['sapa', 'Sapaan', 'teks', '.sp', ['sapa']], ['tamu', 'Nama tamu', 'teks', '.nt', 0, 1], ['foto', 'Foto', 'foto', '.sbk .ft'], ['bingkai', 'Bingkai', 'kartu', '.krs']],
    utama: [['foto', 'Foto', 'foto', '.wf .ft']],
    pembuka: [['kartu', 'Kartu', 'kartu', '.ktp']],
    tokoh: [['kartu', 'Kartu', 'kartu', '.org'], ['foto', 'Foto', 'foto', '.pot'], ['nama', 'Nama', 'teks', '.nm'], ['ket', 'Keterangan', 'teks', '.org .tx'], ['tombol', 'Tombol Instagram', 'tombol', '.org .tb'], ['dan', 'Penghubung', 'teks', '.dan', ['dan']]],
    hitung: [['kotak', 'Kotak', 'kartu', '.ang'], ['angka', 'Angka', 'teks', '.ang b'], ['ket', 'Keterangan', 'teks', '.ang span', ['t_hari', 't_jam', 't_menit', 't_detik']], ['wadah', 'Wadah', 'kartu', '.htg'], ['tombol', 'Tombol', 'tombol', '.ak .tb', ['tombol']]],
    kalender: [['kartu', 'Kartu', 'kartu', '.lbr'], ['ini', 'Tanggal acara', 'kartu', '.kal .ini,.kbs b'], ['hari', 'Nama hari', 'teks', '.kal .h'], ['tgl', 'Tanggal lain', 'teks', '.kal span:not(.h):not(.ini)'], ['tombol', 'Tombol', 'tombol', '.ak .tb', ['tombol']]],
    cerita: [['kartu', 'Kartu', 'kartu', '.crt'], ['waktu', 'Waktu', 'teks', '.wkt'], ['judul', 'Judul', 'teks', '.crt .sj'], ['ket', 'Cerita', 'teks', '.crt .tx'], ['foto', 'Foto', 'foto', '.cr']],
    susunan: [['kartu', 'Kartu', 'kartu', '.ssn'], ['jam', 'Jam', 'teks', '.jm'], ['judul', 'Nama acara', 'teks', '.ssn .sj'], ['ket', 'Keterangan', 'teks', '.ssn .tx']],
    lokasi: [['tombol', 'Tombol peta', 'tombol', '.lok .tb', ['tombol']], ['kartu', 'Kartu', 'kartu', '.lok'], ['judul', 'Nama acara', 'teks', '.lok .sj'], ['tgl', 'Tanggal', 'teks', '.ltg'], ['jam', 'Jam', 'teks', '.lj'], ['tempat', 'Tempat', 'teks', '.lp'], ['alamat', 'Alamat', 'teks', '.lok .tx'], ['tglb', 'Tanggal besar', 'kartu', '.tgb']],
    galeri: [['foto', 'Foto', 'foto', '.gl'], ['tombol', 'Tombol', 'tombol', '.isi .tb', ['tombol']]],
    dresscode: [['warna', 'Warna', 'foto', '.dc i']],
    video: [['bingkai', 'Bingkai', 'foto', '.vid'], ['putar', 'Tombol putar', 'kartu', '.vm']],
    amplop: [['tombol', 'Tombol salin', 'tombol', '.rek .tb', ['tombol', 'tombol2']], ['kartu', 'Kartu', 'kartu', '.rek'], ['bank', 'Nama bank', 'teks', '.bk'], ['nomor', 'Nomor', 'teks', '.nr'], ['nama', 'Atas nama', 'teks', '.an', ['t_an']]],
    rsvp: [['tombol', 'Tombol kirim', 'tombol', '.frm .tb', ['tombol'], 1], ['pilihan', 'Pilihan', 'tombol', '.pl:not(.on)', ['t_hadir', 't_tidak', 't_ragu'], 1], ['dipilih', 'Pilihan terpilih', 'tombol', '.pl.on', 0, 1], ['kartu', 'Kartu', 'kartu', '.frm', 0, 1], ['nama', 'Nama tamu', 'teks', '.nmt'], ['jumlah', 'Jumlah orang', 'teks', '.jml', ['t_jumlah'], 1], ['isian', 'Isian nama', 'kartu', '.nmi', ['t_nama'], 1]],
    ucapan: [['tombol', 'Tombol kirim', 'tombol', '.ucp>.tb', ['tombol'], 1], ['isian', 'Kotak isian', 'kartu', '.ucp textarea', ['t_isi'], 1], ['ucapan', 'Kartu ucapan', 'kartu', '.uc', 0, 1], ['nama', 'Nama pengirim', 'teks', '.uc b'], ['pesan', 'Isi ucapan', 'teks', '.uc p'], ['kartu', 'Kartu luar', 'kartu', '.ucp', 0, 1]],
    tanya: [['kartu', 'Kotak', 'kartu', '.tny details', 0, 1], ['tanya', 'Pertanyaan', 'teks', '.tny summary', 0, 1], ['jawab', 'Jawaban', 'teks', '.tny .tx', 0, 1]],
    penutup: [['kartu', 'Kartu', 'kartu', '.pnt'], ['foto', 'Foto', 'foto', '.wf .ft']]
  };
  function id() { var s = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', o = '', a = crypto.getRandomValues(new Uint8Array(8)); a.forEach(function (x) { o += s[x % 56]; }); return o; }
  function salin(o) { return JSON.parse(JSON.stringify(o)); }

  /* isi awal sebuah bagian, menyesuaikan jenis acara */
  function isiAwal(t, j) {
    var b = j.bawaan || {}, nikah = j.id === 'pernikahan';
    switch (t) {
      case 'sampul': return { atas: j.sebutan || j.nama, judul: j.format_judul, tanggal: '{{tanggal|angka}}', foto: 'acara:foto_utama', sapa: 'Kepada Yth.', tombol: 'Buka Undangan', catatan: '' };
      case 'utama': return { atas: j.sebutan || j.nama, judul: j.format_judul, sub: '{{tanggal}}', foto: 'acara:foto_utama' };
      case 'bebas': return {};
      case 'pembuka': return { judul: nikah ? "Assalamu'alaikum Wr. Wb." : 'Dengan penuh syukur', teks: b.ayat || 'Kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara kami.', sumber: b.sumber || '' };
      case 'tokoh': return { judul: nikah ? 'Mempelai' : j.nama, teks: '', item: salin(b.tokoh || [{ nama: j.format_judul, ket: '' }]) };
      case 'hitung': return { judul: 'Menuju Hari Bahagia', teks: '{{tanggal}}', tombol: 'Simpan ke Kalender' };
      case 'kalender': return { judul: '{{tanggal|bulan}} {{tanggal|tahun}}', tombol: 'Simpan ke Kalender' };
      case 'cerita': return { judul: 'Cerita Kami', item: [{ waktu: '2022', judul: 'Pertama bertemu', ket: 'Tuliskan awal cerita di sini.', foto: '' }, { waktu: '2025', judul: 'Lamaran', ket: 'Tuliskan momen istimewa di sini.', foto: '' }] };
      case 'susunan': return { judul: 'Susunan Acara', item: salin(b.susunan || []) };
      case 'lokasi': return { judul: 'Waktu & Tempat', teks: '', item: salin(b.lokasi || []) };
      case 'galeri': return { judul: 'Galeri', foto: [] };
      case 'dresscode': return { judul: 'Dress Code', teks: 'Kami senang jika Anda mengenakan nuansa warna berikut.', warna: [] };
      case 'video': return { judul: 'Video', url: '' };
      case 'amplop': return { judul: 'Tanda Kasih', teks: 'Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:', item: [], alamat: '' };
      case 'rsvp': return { judul: 'Konfirmasi Kehadiran', teks: 'Mohon kabari kami agar persiapan berjalan baik.', tombol: 'Kirim Konfirmasi' };
      case 'ucapan': return { judul: 'Ucapan & Doa', teks: '' };
      case 'tanya': return { judul: 'Tanya Jawab', item: [{ t: 'Apakah boleh membawa anak?', j: 'Tentu, dengan senang hati.' }] };
      case 'penutup': return { judul: 'Terima Kasih', teks: 'Merupakan kehormatan dan kebahagiaan bagi kami apabila Anda berkenan hadir dan memberikan doa restu.', nama: j.format_judul, foto: 'acara:foto_utama' };
    }
    return {};
  }
  function H(aset, x, y, lebar, o) { return Object.assign({ aset: 'orn:' + aset, x: x, y: y, lebar: lebar, rot: 0, balik: 0, op: 100, dasar: 0, depan: 0, masuk: { p: 'pudar', d: 1.2, j: .2 }, ulang: { p: '', d: 5 }, gulir: { p: '', k: 1 } }, o); }
  var M = function (p, j, d) { return { p: p, d: d || 1.2, j: j || 0 }; }, U = function (p, d) { return { p: p, d: d || 6 }; };

  var TEMA = {
    zaitun: {
      nama: 'Taman Zaitun', ket: 'Romantis klasik', kategori: 'Klasik', tema: { templat: 'zaitun', warna: { latar: '#F4EFE6', utama: '#4A5239', aksen: '#A67C37', teks: '#4B4A3F', kartu: '#FBF8F1' }, font: { judul: 'Cormorant Garamond', isi: 'Lora', tulis: 'Parisienne' }, buka: 'amplop', partikel: '', bentuk: 'kertas', anim: { teks: 'baris', foto: 'tersingkap', d: 1, kuat: 1, ulang: 0 } }, musik: 'bawaan:pagi',
      varian: { sampul: 'amplop', utama: 'bingkai', pembuka: 'kartu', tokoh: 'tumpuk', hitung: 'kotak', cerita: 'garis', susunan: 'garis', lokasi: 'kartu', galeri: 'mozaik', penutup: 'polos' },
      latar: function (t, i) { return t === 'dresscode' || t === 'rsvp' ? { jenis: 'warna', w1: '#4A5239', pola: 'kertas' } : { jenis: 'tema', pola: i % 2 ? 'kertas' : 'toile' }; }, tepi: { tokoh: 'sobek', lokasi: 'sobek', dresscode: 'sobek', galeri: 'sobek', rsvp: 'sobek', amplop: 'sobek', penutup: 'sobek' }, gelap: { dresscode: 1, rsvp: 1 },
      hias: { sampul: [H('sudut-zaitun', 64, 33, 40, { balik: 1, masuk: M('geser-kanan', .2), ulang: U('ayun', 7) }), H('zaitun', -24, 34, 54, { dasar: 1, rot: -62, masuk: M('geser-kiri', .4), ulang: U('ayun', 8) })], utama: [H('sudut-zaitun', -6, -6, 50, { masuk: M('geser-kiri', .1), ulang: U('ayun', 7) }), H('sudut-zaitun', 56, 48, 50, { dasar: 1, rot: 180, masuk: M('geser-kanan', .3), ulang: U('ayun', 8) })], tokoh: [H('zaitun', 66, -2, 46, { rot: 10, balik: 1, ulang: U('ayun', 7) })], lokasi: [H('segel', 80, 5, 15, { depan: 1, masuk: M('membesar', .4) })], galeri: [H('zaitun', -20, 0, 44, { rot: 8, ulang: U('ayun', 8) })], penutup: [H('sudut-zaitun', -4, 50, 54, { dasar: 1, rot: -90, masuk: M('geser-kiri'), ulang: U('ayun', 8) }), H('sudut-zaitun', 50, 50, 54, { dasar: 1, rot: 180, masuk: M('geser-kanan'), ulang: U('ayun', 7) })] }
    },
    biru: {
      nama: 'Biru Kelopak', ket: 'Segar dan ceria', kategori: 'Bunga', tema: { templat: 'biru', warna: { latar: '#F7F5EF', utama: '#1F4E9E', aksen: '#3E74C4', teks: '#2F4468', kartu: '#FFFFFF' }, font: { judul: 'Playfair Display', isi: 'Quicksand', tulis: 'Great Vibes' }, buka: 'tirai', partikel: '', bentuk: 'garis', anim: { teks: 'kata', foto: 'naik', d: .9, kuat: 1, ulang: 0 } }, musik: 'bawaan:senja',
      varian: { sampul: 'bingkai', utama: 'oval', pembuka: 'polos', tokoh: 'sejajar', hitung: 'lingkar', cerita: 'kartu', susunan: 'daftar', lokasi: 'polos', galeri: 'kisi', penutup: 'foto', ucapan: 'gelembung' },
      latar: function (t) { return t === 'hitung' || t === 'rsvp' ? { jenis: 'warna', w1: '#1F4E9E' } : t === 'galeri' || t === 'tokoh' ? { jenis: 'warna', w1: '#E6EEFA' } : { jenis: 'tema' }; }, tepi: { tokoh: 'sobek', hitung: 'sobek', cerita: 'sobek', galeri: 'sobek', dresscode: 'sobek', rsvp: 'sobek', amplop: 'sobek', lokasi: 'sobek' }, gelap: { hitung: 1, rsvp: 1 },
      hias: { sampul: [H('sudut-garis', -7, -7, 50, { masuk: M('geser-kiri', .2), ulang: U('ayun', 7) }), H('sudut-garis', 57, 43, 50, { dasar: 1, rot: 180, masuk: M('geser-kanan', .4), ulang: U('ayun', 8) }), H('kupu', 6, 62, 12, { rot: 16, masuk: M('pudar', .9), ulang: U('melayang', 5) })], utama: [H('dahlia', -10, 14, 30, { ulang: U('putar', 40), masuk: M('membesar', .2) }), H('dahlia', 78, 44, 34, { dasar: 1, ulang: U('putar', 50), masuk: M('membesar', .4) }), H('kupu', 14, 66, 12, { dasar: 1, rot: -14, ulang: U('melayang', 5) })], cerita: [H('ranting-garis', 66, 0, 44, { balik: 1, ulang: U('ayun', 8) })], lokasi: [H('ranting-garis', -20, 4, 42, { ulang: U('ayun', 7) })], penutup: [H('sudut-garis', 54, -5, 50, { balik: 1, ulang: U('ayun', 7) })] }
    },
    malam: {
      nama: 'Malam Berbintang', ket: 'Mewah dan sinematik', kategori: 'Mewah', tema: { templat: 'malam', warna: { latar: '#0F1024', utama: '#F3EEE2', aksen: '#C9A862', teks: '#D6D2C8', kartu: '#1B1D38' }, font: { judul: 'Marcellus', isi: 'Montserrat', tulis: 'Alex Brush' }, buka: 'pudar', partikel: 'bintang', bentuk: 'mewah', anim: { teks: 'huruf', foto: 'membesar', d: 1.2, kuat: 1, ulang: 0 } }, musik: 'bawaan:malam',
      varian: { sampul: 'penuh', utama: 'penuh', pembuka: 'garis', tokoh: 'kartu', hitung: 'besar', cerita: 'garis', susunan: 'selang', lokasi: 'kartu', galeri: 'tumpuk', penutup: 'foto' },
      latar: function (t, i) { return t === 'sampul' ? { jenis: 'gradasi', w1: '#0B0C1D', w2: '#2A2C54', sudut: 180 } : i % 3 === 2 ? { jenis: 'gradasi', w1: '#0F1024', w2: '#1C1E3E', sudut: 180 } : { jenis: 'tema', pola: 'bintang' }; }, tepi: {}, gelap: {},
      hias: { sampul: [H('bulan', 66, 10, 22, { masuk: M('pudar', .3, 2), ulang: U('melayang', 9) }), H('bintang', 8, 18, 18, { masuk: M('membesar', .6) })], pembuka: [H('bintang', 40, 6, 20, { masuk: M('membesar') })], tokoh: [H('bintang', 82, 6, 14), H('bintang', 4, 60, 12, { dasar: 1 })], hitung: [H('lentera', 1, 0, 12, { masuk: M('turun', .1), ulang: U('ayun', 5) }), H('lentera', 88, 0, 10, { masuk: M('turun', .3), ulang: U('ayun', 6) })], galeri: [H('daun-emas', 68, 0, 40, { balik: 1, op: 70 })], penutup: [H('bintang', 10, 12, 16), H('bintang', 74, 20, 14)] }
    },
    mawar: {
      nama: 'Mawar Senja', ket: 'Bunga romantis', kategori: 'Bunga', tema: { templat: 'mawar', warna: { latar: '#FBF1EE', utama: '#9A4F55', aksen: '#B5656B', teks: '#5A3E3F', kartu: '#FFFFFF' }, font: { judul: 'Italiana', isi: 'Nunito', tulis: 'Allura' }, buka: 'pintu', partikel: 'kelopak', bentuk: 'lembut', anim: { teks: 'baris', foto: 'blur', d: 1.1, kuat: 1, ulang: 0 } }, musik: 'bawaan:senja',
      varian: { sampul: 'tengah', utama: 'bingkai', pembuka: 'polos', tokoh: 'tumpuk', hitung: 'lingkar', cerita: 'kartu', susunan: 'garis', lokasi: 'kartu', galeri: 'geser', penutup: 'polos' },
      latar: function (t, i) { return t === 'sampul' ? { jenis: 'gradasi', w1: '#FCE9E3', w2: '#F3CFCB', sudut: 170 } : i % 2 ? { jenis: 'gradasi', w1: '#FBF1EE', w2: '#F8E0DB', sudut: 180 } : { jenis: 'gradasi', w1: '#F8E0DB', w2: '#FBF1EE', sudut: 180 }; }, tepi: {}, gelap: {},
      hias: { sampul: [H('sudut-mawar', -9, -9, 62, { masuk: M('geser-kiri', .1), ulang: U('ayun', 8) }), H('sudut-mawar', 47, 53, 62, { dasar: 1, rot: 180, masuk: M('geser-kanan', .3), ulang: U('ayun', 7) })], utama: [H('buket', 5, 40, 90, { dasar: 1, depan: 1, masuk: M('naik', .5) })], pembuka: [H('mawar', 40, 5, 20, { masuk: M('membesar') })], tokoh: [H('sudut-mawar', 56, -4, 50, { balik: 1, masuk: M('geser-kanan'), ulang: U('ayun', 8) })], lokasi: [H('kupu', 78, 8, 14, { rot: 14, warna: ['#D98C95', '#F6DDB8'], ulang: U('melayang', 5) })], ucapan: [H('eukaliptus', -26, 0, 44, { ulang: U('ayun', 7) })], penutup: [H('buket', 0, 46, 100, { dasar: 1, masuk: M('naik') })] }
    }
  };
  function bagianBaru(tipe, jenis, T, i) {
    var gelap = T && T.gelap[tipe], v = (T && T.varian[tipe]) || DEF[tipe].varian[0][0];
    return { id: 'b' + id(), tipe: tipe, varian: v, sembunyi: 0, latar: T ? T.latar(tipe, i || 0) : { jenis: 'tema' }, tepi: (T && T.tepi[tipe]) || '', gaya: gelap ? { judul: '#FFFFFF', teks: '#F1EEE6', aksen: '#F1EEE6' } : {}, anim: {}, isi: isiAwal(tipe, jenis), hiasan: ((T && T.hias[tipe]) || []).map(function (h) { h = salin(h); h.id = 'h' + id(); return h; }) };
  }
  function buat(kode, jenis) {
    var T = TEMA[kode] || TEMA.zaitun, d = { v: 1, tema: salin(T.tema), musik: { aset: T.musik, mulai: 0, volume: .6 }, acara: { zona: 'WITA' }, bagian: jenis.bagian.map(function (t, i) { return bagianBaru(t, jenis, T, i); }) };
    d.bagian.forEach(function (b) { if (b.tipe === 'dresscode') b.isi.warna = [T.tema.warna.aksen, T.tema.warna.utama, '#E8DCC8', '#8C8C7C']; });
    return d;
  }
  function kosong(jenis) { var d = buat('zaitun', jenis); d.tema = { templat: '', warna: { latar: '#FFFFFF', utama: '#2B2B2B', aksen: '#8A6D3B', teks: '#4A4A4A', kartu: '#F6F6F4' }, font: { judul: 'Playfair Display', isi: 'Nunito', tulis: 'Great Vibes' }, buka: 'pudar', partikel: '', bentuk: 'lembut', anim: { teks: 'pudar', foto: 'naik', d: 1, kuat: 1, ulang: 0 } }; d.musik.aset = ''; d.bagian = ['sampul', 'utama', 'lokasi', 'rsvp', 'ucapan', 'penutup'].map(function (t) { return bagianBaru(t, jenis, null, 0); }); d.bagian[0].varian = 'tengah'; d.bagian[1].varian = 'teks'; return d; }
  /* ---------- peran foto (v2.19). h.fp = kolom data yang mengisi bingkai: foto_pria, foto_pria_png (tanpa latar), foto_utama, galeri_1, dan seterusnya.
     h.bt.foto tetap foto contoh dari pembuat template. bt.utk = foto yang dipakai saat letak di dalam bingkai diatur; foto lain mulai dari letak pas. */
  function refPeran(fp, A, G) {
    var sah = function (v) { return typeof v === 'string' && /^drv:/.test(v) ? v : ''; }, m = /^galeri_(\d{1,2})$/.exec(fp || ''), r; A = A || {}; if (!fp) return null;
    if (m) { r = sah((Array.isArray(G) ? G : [])[m[1] - 1]) || sah(A[fp]); return r ? { ref: r, png: 0 } : null; }
    r = sah(A[fp]); if (r) return { ref: r, png: /_png$/.test(fp) ? 1 : 0 }; r = /_png$/.test(fp) ? sah(A[fp.slice(0, -4)]) : ''; return r ? { ref: r, png: 0, ganti: 1 } : null;
  }
  function galeriDi(d) { var b = (d && d.bagian || []).filter(function (x) { return x.tipe === 'galeri'; })[0]; return b && b.isi && b.isi.foto || []; }
  /* wujud bingkai setelah diisi foto pelanggan; null bila fotonya belum ada */
  function isiPeran(h, d) {
    var q = h && h.fp && /^btk:/.test(h.aset || '') ? refPeran(h.fp, d && d.acara, galeriDi(d)) : null, bt; if (!q) return null; bt = Object.assign({}, h.bt || {}); 
    if (bt.utk !== q.ref) { ['z', 'px', 'py', 'ox', 'oy', 'utuh'].forEach(function (k) { delete bt[k]; }); if (q.png) bt.utuh = 1; } bt.foto = q.ref; return { id: h.id, aset: h.aset, lebar: h.lebar, rentang: h.rentang, bt: bt };
  }
  var NAMA_PERAN = { foto_pria: 'Pria', foto_wanita: 'Wanita', foto_utama: 'Berdua' };
  function namaPeran(fp, jenis) { var m = /^galeri_(\d+)$/.exec(fp || ''), k = String(fp || '').replace(/_png$/, ''), s; if (!fp) return ''; if (m) return 'Galeri ' + m[1]; s = (jenis && jenis.skema || []).filter(function (x) { return x.k === k; })[0]; return ((!jenis || jenis.id === 'pernikahan') && NAMA_PERAN[k] || s && s.label || 'Foto') + (/_png$/.test(fp) ? ' · tanpa latar' : ''); }
  function daftarPeran(jenis) { var L = []; (jenis && jenis.skema || []).filter(function (s) { return s.tipe === 'foto'; }).forEach(function (s) { L.push(s.k, s.k + '_png'); }); return L; }

  /* contoh untuk pratinjau galeri template; tokoh fiktif */
  var CONTOH = { zona: 'WITA', panggilan_pria: 'Raka', nama_pria: 'Raka Aditya Pratama', ortu_pria: 'Bapak Surya Pratama & Ibu Lestari', foto_pria: 'contoh:pria', panggilan_wanita: 'Nadia', nama_wanita: 'Nadia Kirana Putri', ortu_wanita: 'Bapak Hendra Wijaya & Ibu Ratna', foto_wanita: 'contoh:wanita', foto_utama: 'contoh:berdua', tanggal: '2027-08-14', jam: '09:00', jam_selesai: '10:30', tempat: 'Masjid Al-Hikmah', alamat: 'Jl. Melati No. 12, Makassar', peta: '', tanggal_resepsi: '2027-08-14', jam_resepsi: '11:00', jam_resepsi_selesai: '14:00', tempat_resepsi: 'Taman Anggrek', alamat_resepsi: 'Jl. Kenanga No. 8, Makassar', panggilan_anak: 'Bima', nama_anak: 'Bima Arya Saputra', ortu: 'Bapak Arif & Ibu Dewi', tanggal_lahir: '2027-07-20', panggilan: 'Alya', nama: 'Alya Ramadhani', usia: '17' };
  function denganContoh(d) { d = salin(d); d.acara = Object.assign({}, CONTOH); d.bagian.forEach(function (b) { if (b.tipe === 'galeri') b.isi.foto = ['contoh:1', 'contoh:2', 'contoh:3', 'contoh:4', 'contoh:5']; if (b.tipe === 'amplop') b.isi.item = [{ bank: 'Bank Contoh', nomor: '0000 1111 2222', nama: 'Nadia Kirana Putri' }]; }); return d; }
  /* ilustrasi pengganti foto, warnanya mengikuti tema */
  function ilustrasi(n, w) {
    var C = Ornamen.campur, a = w.aksen, l = w.latar, u = w.utama, gelap = parseInt(l.slice(1, 3), 16) < 90, langit = gelap ? C(l, '#4A5AA8', .42) : C(a, '#ffffff', .72), bukit = gelap ? C(l, '#ffffff', .1) : C(u, '#ffffff', .52), sil = gelap ? '#070818' : C(u, '#000000', .25);
    var pria = '<path d="M-13 -58a13 14 0 1 1 26 0a13 15 0 1 1 -26 0ZM-6 -42L6 -42L7 -36C24 -33 31 -26 33 -8L37 74L-37 74L-33 -8C-31 -26 -24 -33 -7 -36Z" fill="' + sil + '"/>', wanita = '<path d="M-12 -52C-16 -78 16 -78 13 -50C20 -34 16 -22 12 -20L18 6C24 34 38 58 44 78L-44 78C-38 58 -24 34 -18 6L-13 -20C-18 -26 -17 -38 -12 -52Z" fill="' + C(sil, a, .35) + '"/><path d="M-14 -60C-20 -20 -40 40 -58 78L-40 78C-26 40 -12 0 -8 -40Z" fill="#fff" opacity=".45"/>';
    var g = function (s, x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + s + '</g>'; }, isi = { pria: g(pria, 150, 260, 1.9), wanita: g(wanita, 150, 252, 1.8), berdua: g(pria, 118, 282, 1.25) + g(wanita, 184, 286, 1.2), 1: g(wanita, 190, 292, 1.05) + g(pria, 122, 296, 1.05), 2: g(pria, 150, 300, 1.1), 4: g(wanita, 150, 300, 1.1) }[n] || '';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"><rect width="300" height="400" fill="' + langit + '"/><circle cx="' + (n === 'pria' || n == 3 ? 214 : 88) + '" cy="110" r="42" fill="' + (gelap ? '#F1E3B8' : '#fff') + '" opacity=".75"/><path d="M0 270Q70 210 150 252T300 226V400H0Z" fill="' + C(bukit, langit, .45) + '"/><path d="M0 312Q90 262 180 304T300 288V400H0Z" fill="' + bukit + '"/>' + isi + '<path d="M0 372Q80 346 160 366T300 356V400H0Z" fill="' + C(bukit, sil, .4) + '"/></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(s);
  }
  /* tulisan + rentang gaya → potongan [{t, g}]; penanda {{...}} tidak pernah terbelah, rentang rusak diabaikan */
  function ruas(tk, tr) {
    tk = String(tk === undefined || tk === null ? '' : tk); var n = tk.length, G = [], o = [], i, m, rx = /\{\{[^{}]*\}\}/g; if (!Array.isArray(tr) || !tr.length || !n) return [{ t: tk }];
    tr.slice(0, 200).forEach(function (r) { if (!r || typeof r !== 'object') return; var a = Math.max(0, Math.floor(+r.a) || 0), z = Math.min(n, Math.floor(+r.z) || 0), g = {}, ada = 0; ['w', 'f', 'b', 'i', 'uk'].forEach(function (k) { if (r[k] !== undefined && r[k] !== '' && r[k] !== null) { g[k] = r[k]; ada = 1; } }); if (ada) for (; a < z; a++) G[a] = g; });
    while ((m = rx.exec(tk))) for (i = 1; i < m[0].length; i++) G[m.index + i] = G[m.index];
    for (i = 0; i < n; i++) { if (i && G[i] === G[i - 1]) o[o.length - 1].t += tk[i]; else o.push(G[i] ? { t: tk[i], g: G[i] } : { t: tk[i] }); } return o;
  }
  /* kanvas HP: lebar, tinggi layar saat bilah browser masih tampil (sampul), dan tinggi layar penuh (isi). Desain lama yang proporsinya pernah dikunci tetap memakai ukurannya sendiri. */
  var KANVAS_HP = { 360: [616, 800], 390: [670, 844], 430: [760, 932] };
  function acuanHP(d) { var p = d && d.tema && d.tema.proporsiHP, u = p && KANVAS_HP[p.w]; if (u && u.indexOf(p.h) > -1) return { w: p.w, s: p.h, f: p.h, patok: p.posisi === 'atas' ? 0 : p.posisi === 'bawah' ? 1 : .5, lama: 1 }; return { w: 390, s: 670, f: 844, patok: .5 }; }
  return { refPeran: refPeran, galeriDi: galeriDi, isiPeran: isiPeran, namaPeran: namaPeran, daftarPeran: daftarPeran, acuanHP: acuanHP, KANVAS_HP: KANVAS_HP, ruas: ruas, DEF: DEF, KOM: KOM, TEMA: TEMA, buat: buat, kosong: kosong, bagianBaru: bagianBaru, denganContoh: denganContoh, ilustrasi: ilustrasi, id: id, salin: salin, hiasanBaru: function (aset) { var h = H('', 35, 20, 30); h.aset = aset; h.id = 'h' + id(); h.masuk = { p: 'membesar', d: 1, j: 0 }; h.depan = 1; return h; } };
})();
