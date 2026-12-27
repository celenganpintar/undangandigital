/* editor-simpan.js — pemeriksa sebelum terbit, riwayat versi, koleksi elemen bersama, dan adegan 3D yang bisa dipakai lagi. */

/* server lama belum mengenal fitur ini: beri tahu berkas mana yang perlu diganti */
function galatBaru(e) { return /Aksi tidak dikenal/.test(e.message) ? 'Fitur ini perlu backend terbaru. Ganti Logika_Undangan.gs dan Db.gs di Apps Script, lalu Deploy versi baru.' : e.message; }

/* ---------- pemeriksa sebelum terbit. p: 1 wajib, 2 perlu dicek, 3 saran */
function periksaDesain() {
  var x = E, A = x.d.acara, H = [], ada = {}, SK = {}, kini = CC.util, hari = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  var catatan = function (p, t, f) { if (ada[t]) return; ada[t] = 1; H.push({ p: p, t: t, f: f }); }, keData = function (k) { return function () { Aksi.edKeData({ dataset: { k: k } }); }; }, keBagian2 = function (id, tab) { return function () { pilihBagian(id); E.kanan = tab || 'isi'; gambarKanan(); bukaPanel('kn'); keKanvas(elBag(), false, true); }; }, keHias = function (id, h) { return function () { pilihHiasan(h, id); bukaPanel('kn'); keKanvas(elHs(), true, true); }; };
  var isi = function (t) { return kini.isi(t, Object.assign({ tamu: 'Tamu' }, A)).trim(); }, isiAda = function (v) { return String(v === undefined || v === null ? '' : v).trim(); }, kolom = function (t) { var r = /\{\{\s*([a-z0-9_]+)/g, m, o = []; while ((m = r.exec(String(t || '')))) if (m[1] !== 'tamu') o.push(m[1]); return o; };
  var lat = x.d.latarTetap || {}, tujuan = keBagian2(x.d.bagian[0].id, 'gaya');
  function tersedia(ref) { return !!Media.urai(/^acara:/.test(ref) ? A[ref.slice(6)] : ref); }
  if (lat.mode === 'slide' && (!Array.isArray(lat.foto) || lat.foto.filter(tersedia).length < 2))
    catatan(2,'Pilih setidaknya dua foto untuk slideshow latar bersama',tujuan);
  if ((lat.mode === 'gambar' || lat.mode === 'jalan') && !tersedia(lat.gambar))
    catatan(2,'Pilih gambar latar bersama',tujuan);
  if (lat.mode === 'video' && (!tersedia(lat.video) || !tersedia(lat.poster)))
    catatan(2,'Lengkapi video latar dan gambar penggantinya',tujuan);
  x.jenis.skema.forEach(function (s) { SK[s.k] = s; }); kurang().forEach(function (s) { catatan(1, s.label + ' belum diisi', keData(s.k)); });
  if (kini.tanggalSah(A.tanggal) && A.tanggal < hari) catatan(2, 'Tanggal acara sudah lewat', keData('tanggal'));
  if (kini.tanggalSah(x.u.batas_rsvp) && x.u.batas_rsvp < hari) catatan(2, 'Batas konfirmasi kehadiran sudah lewat', function () { aturUndangan(x.u, function (u) { if (E) E.u = u; }); });
  x.d.bagian.forEach(function (b) {
    if (b.sembunyi) return; var D = Templat.DEF[b.tipe], q = b.isi || {}, it = Array.isArray(q.item) ? q.item : [], S = elBag(b.id), buka = keBagian2(b.id), n = D.label, kosong = function (t) { catatan(2, n + ' masih kosong, jadi tidak tampil ke tamu' + (t || ''), buka); };
    if (b.tipe === 'galeri' && !(q.foto || []).length) return kosong(); if (/^(cerita|susunan|tokoh|tanya)$/.test(b.tipe) && !it.length) return kosong(); if (b.tipe === 'amplop' && !it.length && !isiAda(q.alamat)) return kosong(); if (b.tipe === 'video' && !isiAda(q.url)) return kosong();
    if (b.tipe === 'video' && !/youtu\.?be/.test(q.url)) catatan(2, 'Tautan video bukan dari YouTube', buka);
    if (b.tipe === 'amplop') it.forEach(function (r) { if (!isiAda(r.nomor)) catatan(2, 'Nomor rekening ' + (isiAda(r.bank) || 'di amplop digital') + ' belum diisi', buka); });
    if (b.tipe === 'lokasi') {
      if (!it.length) return kosong(); it.forEach(function (r) {
        var j = isi(r.judul) || 'acara', k = kolom(r.tempat)[0], kp = kolom(r.peta)[0], peta = isi(r.peta); if (!isi(r.tempat)) return catatan(SK[k] && SK[k].wajib ? 1 : 2, 'Tempat ' + j + ' belum diisi, jadi tidak tampil', SK[k] ? keData(k) : buka);
        if (peta && !x.w.Undangan.tautan(peta)) catatan(2, 'Link peta ' + j + ' tidak benar', SK[kp] ? keData(kp) : buka); else if (!peta) catatan(3, 'Link peta ' + j + ' belum diisi. Tombol peta akan mencari nama tempatnya', SK[kp] ? keData(kp) : buka); });
    } else {
      var teks = []; (function telusur(o) { if (typeof o === 'string') teks.push(o); else if (o && typeof o === 'object') Object.keys(o).forEach(function (k) { telusur(o[k]); }); })(q); teks.forEach(function (t) { if (/^Tuliskan .{3,40} di sini\.?$/.test(t)) catatan(2, 'Tulisan contoh di ' + n + ' belum diganti', buka); kolom(t).forEach(function (k) { if (SK[k] && !SK[k].wajib && !isiAda(A[k])) catatan(3, SK[k].label + ' kosong (dipakai di ' + n + ')', keData(k)); }); });
    }
    /* foto: yang benar-benar tampak kosong di kanvas saja, karena sebagian model memang tanpa foto */
    if (S && S.querySelector('.ft.kosong')) { var F = []; [q].concat(it).forEach(function (o) { var m = /^acara:(\w+)$/.exec(o.foto || ''); if (typeof o.foto === 'string' && !Media.urai(m ? A[m[1]] : o.foto)) F.push(m && SK[m[1]] ? m[1] : ''); }); if (!F.length) F.push(''); F.forEach(function (k) { catatan(2, k ? SK[k].label + ' belum dipasang' : 'Ada foto kosong di ' + n, k ? keData(k) : buka); }); }
    var tiga = b.kam && b.kam.on; (b.hiasan || []).forEach(function (h) { if (h.sembunyi) return; if (h.aset === 'teks' && /^(Tulis di sini|Tulis nama|Tulis kalimat Anda di sini|Judul|Subjudul)$/.test(isiAda(h.tk))) catatan(2, 'Tulisan “' + h.tk + '” di ' + n + ' belum diganti', keHias(b.id, h.id)); if (h.aset === 'teks') kolom(h.tk).forEach(function (k) { if (SK[k] && !SK[k].wajib && !isiAda(A[k])) catatan(3, SK[k].label + ' kosong (dipakai di ' + n + ')', keData(k)); }); if (!tiga && !Gerak.ada(h) && (h.x >= 100 || h.x + h.lebar <= 0)) catatan(3, namaHias(h.aset, h) + ' berada di luar layar ' + n, keHias(b.id, h.id)); });
    if (tiga && b.hiasan.length > 12) catatan(3, n + ' memakai ' + b.hiasan.length + ' gambar 3D, bisa berat di HP lama', function () { E.b = b.id; Aksi.buka3(); });
  });
  return H.sort(function (a, b) { return a.p - b.p; });
}
function daftarPeriksa(L) { return L.length ? '<div class="prk">' + L.map(function (y, i) { return '<button type="button" data-prk="' + i + '" class="p' + y.p + '">' + ik(y.p === 3 ? 'tanya' : 'tutup') + '<span>' + esc(y.t) + '</span>' + ik('kanan') + '</button>'; }).join('') + '</div>' : '<p class="prk-ok">' + ik('centang') + 'Semua sudah lengkap</p>'; }
function pasangPeriksa(f, m, L) { f.addEventListener('click', function (e) { var t = e.target.closest('[data-prk]'); if (!t) return; m.tutup(true); L[+t.dataset.prk].f(); }); }
Aksi.edPeriksa = function () { if (!E.S) return toast('Kanvas masih dimuat.'); var L = periksaDesain(); Modal.buka({ judul: 'Periksa undangan', kaki: '<button type="button" class="tb u" data-tutup>Selesai</button>', isi: daftarPeriksa(L), pasang: function (f, m) { pasangPeriksa(f, m, L); } }); };

/* ---------- riwayat versi */
var NAMA_RIWAYAT = { oto: ['jam', 'Tersimpan otomatis'], terbit: ['layar', 'Diterbitkan'], sendiri: ['kotak', ''] };
Aksi.edRiwayat = function () {
  var x = E, L = [], pil = null, d = null, w = null, S = null, m = Modal.buka({ judul: 'Riwayat versi', lebar: true, kaki: '<button type="button" class="tb" data-r="simpan">' + ik('tambah') + 'Simpan versi ini</button><button type="button" class="tb u" data-r="pakai" disabled>Pakai versi yang dipilih</button>', isi: '<div class="rwy"><div class="rwl"><p class="redup">Memuat…</p></div><div class="rwp"><iframe title="Pratinjau versi" src="u/?bingkai=1" tabindex="-1"></iframe></div></div>', saatTutup: function () { ro.disconnect(); if (S) try { S.akhir(); } catch (e) { } } }), f = m.form, P = $('.rwp', f), fr = $('iframe', f), ro = new ResizeObserver(function () { fr.style.transform = 'translate(-50%,0) scale(' + Math.min(P.clientWidth / 390, P.clientHeight / 780) + ')'; }); ro.observe(P);
  saatBingkai(fr).then(function (y) { w = y; lukis(); }).catch(function () { });
  function lukis() { if (!w || !d || !m.el.isConnected) return; if (S) S.akhir(); var r = w.document.getElementById('undangan'); r.textContent = ''; S = w.Undangan.tampil(r, d, { edit: true, jenis: x.jenis }).mulai(); w.scrollTo(0, 0); }
  function pilih(i) { pil = L[i]; d = null; $('[data-r=pakai]', f).disabled = true; $$('.rwl button', f).forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); P.classList.add('proses'); var y = pil; Data.ambil('riwayat.ambil', { id: x.id, s: y.s, c: y.c }).then(function (h) { if (pil !== y || !m.el.isConnected) return; d = Templat.salin(h); P.classList.remove('proses'); $('[data-r=pakai]', f).disabled = false; lukis(); }, function (e) { P.classList.remove('proses'); toast(galatBaru(e), 'salah'); }); }
  function muat() { return Data.ambil('riwayat.list', { id: x.id }, { paksa: true }).then(function (h) { if (!m.el.isConnected) return; L = h; $('.rwl', f).innerHTML = L.length ? L.map(function (y, i) { var n = NAMA_RIWAYAT[y.j] || NAMA_RIWAYAT.oto; return '<button type="button" data-i2="' + i + '">' + ik(n[0]) + '<span><b>' + esc(waktu(y.w)) + '</b><small>' + esc(y.n || n[1]) + ' · ' + y.b + ' halaman</small></span></button>'; }).join('') : '<p class="redup">Belum ada versi lama. Salinan dibuat otomatis saat Anda mengedit dan menerbitkan.</p>'; if (L.length) pilih(0); }, function (e) { if (m.el.isConnected) $('.rwl', f).innerHTML = '<p class="redup">' + esc(galatBaru(e)) + '</p>'; }); }
  f.addEventListener('click', function (e) {
    var t = e.target.closest('[data-i2],[data-r]'); if (!t || t.disabled) return; if (t.dataset.i2) return pilih(+t.dataset.i2);
    if (t.dataset.r === 'simpan') return Modal.buka({ judul: 'Simpan versi ini', isi: isian('nama', 'Nama versi', '', { maks: 60, ph: 'mis. Sebelum ganti warna', fokus: 1 }), kirim: function (z) { return simpanDesain(x).then(function (o) { if (!o) throw new Error('Desain belum tersimpan. Coba lagi.'); return Data.tulis('riwayat.simpan', { id: x.id, nama: z.nama }); }).then(function () { toast('Versi disimpan'); muat(); }, function (y) { throw new Error(galatBaru(y)); }); } });
    if (!d) return; var baru = Templat.salin(d), kapan = waktu(pil.w); t.classList.add('proses'); t.disabled = true;
    simpanDesain(x).then(function (o) { if (!o) throw new Error('Desain belum tersimpan. Coba lagi.'); return Data.tulis('riwayat.simpan', { id: x.id, nama: 'Sebelum dikembalikan', oto: 1 }); }).then(function () { m.tutup(true); if (E !== x) return; catat(); x.redo = []; Object.keys(x.d).forEach(function (k) { delete x.d[k]; }); Object.assign(x.d, baru); x.kk = ''; x.h = ''; x.k = null; x.m = null; x.banyak = false; if (!bg()) x.b = x.d.bagian[0].id; gambarSemua(); berubah(); toast('Kembali ke versi ' + kapan, '', 'Urungkan', Aksi.edUndo); }).catch(function (y) { t.classList.remove('proses'); t.disabled = false; toast(galatBaru(y), 'salah'); });
  }); muat();
};

/* ---------- elemen: bawaan digabung dengan koleksi yang diunggah admin untuk semua pengguna */
var KATEGORI_ELEMEN = ['Bunga', 'Daun', 'Rangkaian', 'Sampul', 'Bingkai', 'Bergerak', 'Aksen', 'Latar 3D', 'Orang', 'Lainnya'];
function kelompokElemen() {
  var K = {}, D = Ornamen.daftar, a = (Data.ada('aset.list', {}) || []).filter(function (x) { return x.platform && /^(ANIMASI|BINGKAI|LATAR|FOTO)$/.test(x.jenis); }), b = {}; a.forEach(function (x) { var g = x.kategori || (x.jenis === 'BINGKAI' ? 'Bingkai' : 'Lainnya'); (b[g] = b[g] || []).push({ r: x.ref, n: x.nama, h: x.format === 'json' ? ik('main') : '<img alt="" loading="lazy" data-ref="' + esc(x.ref) + '">' }); });
  Object.keys(D).forEach(function (k) { var g = D[k].kelompok; (K[g] = K[g] || []).push({ r: 'orn:' + k, n: D[k].label, h: Ornamen.svg(k) }); });
  var H = {}; Object.keys(b).filter(function (g) { return !K[g]; }).concat(Object.keys(K)).forEach(function (g) { H[g] = (b[g] || []).concat(K[g] || []); }); return H;
}
function kisiElemen(L, at) { return '<div class="orn">' + L.map(function (y) { return '<button type="button" ' + at + ' data-r="' + esc(y.r) + '" aria-label="' + esc(y.n) + '" title="' + esc(y.n) + '">' + y.h + '</button>'; }).join('') + '</div>'; }
function chipElemen(N, on, at) { return '<div class="cps gsm">' + N.map(function (g) { return '<button type="button" ' + at + ' data-k="' + esc(g) + '" class="' + (g === on ? 'on' : '') + '">' + esc(g) + '</button>'; }).join('') + '</div>'; }
/* jendela pemilih elemen, dipakai Studio 3D */
function pilihElemen(judul, f) {
  var K = kelompokElemen(), punya = aset(['ANIMASI', 'BINGKAI', 'FOTO', 'LATAR']).filter(function (a) { return !a.platform && a.format !== 'json'; }).map(function (a) { return { r: a.ref, n: a.nama, h: '<img alt="" loading="lazy" data-ref="' + esc(a.ref) + '">' }; }), N = (punya.length ? ['Milik saya'] : []).concat(Object.keys(K)); if (punya.length) K['Milik saya'] = punya;
  Modal.buka({ judul: judul, lebar: true, kaki: false, isi: '<div class="pel"></div>', pasang: function (fm, m) { var g = N[0], w = $('.pel', fm), lukis = function () { w.innerHTML = chipElemen(N, g, 'data-pk') + kisiElemen(K[g] || [], 'data-pe'); isiMedia(w); }; lukis(); fm.addEventListener('click', function (e) { var c = e.target.closest('[data-pk]'), t = e.target.closest('[data-pe]'); if (c) { g = c.dataset.k; lukis(); } if (t) { m.tutup(true); f(t.dataset.r); } }); } });
}
function isianKategori(v) { var K = KATEGORI_ELEMEN.concat((Data.ada('aset.list', {}) || []).filter(function (a) { return a.platform && a.kategori; }).map(function (a) { return a.kategori; })).filter(function (k, i, s) { return s.indexOf(k) === i; }); return isian('kategori', 'Kategori', v || 'Bunga', { pilih: K }) + isian('baru', 'Kategori baru (boleh kosong)', '', { maks: 30, ph: 'mis. Adat Bugis' }); }
Aksi.edKoleksi = function () { var x = E; unggahAset('ANIMASI', true).then(function (h) { if (h.length && E === x) gambarKiri(); }); };
Aksi.ubahAset = function (b) { var a = (Data.ada('aset.list', {}) || []).filter(function (y) { return y.id === b.dataset.id; })[0]; if (!a) return; Modal.buka({ judul: 'Ubah elemen', isi: isian('nama', 'Nama', a.nama, { maks: 80 }) + isianKategori(a.kategori || 'Lainnya'), kirim: function (d) { return Data.tulis('aset.ubah', { id: a.id, nama: d.nama, kategori: d.baru.trim() || d.kategori }, { sesudah: [['aset.list', {}]] }).then(function () { toast('Elemen diperbarui'); Router.segarkan(true); }, function (e) { if (/Aksi tidak dikenal/.test(e.message)) e.message = galatBaru(e); throw e; }); } }); };

/* ---------- adegan 3D tersimpan */
function miniAdegan(g) { return '<span class="adg">' + (g || []).map(function (h) { var q = /^orn:([a-z-]+)$/.exec(h.a), n = function (v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }, gy = 'left:' + n(h.x, 0) + '%;width:' + n(h.l, 30) + '%;' + (h.d ? 'bottom:' + (n(h.y, 0) - 50) / 2.16 : 'top:' + n(h.y, 0) / 2.16) + '%;transform:rotate(' + n(h.r, 0) + 'deg)' + (h.b ? ' scaleX(-1)' : ''); return q && Ornamen.daftar[q[1]] ? '<i style="' + gy + '">' + Ornamen.svg(q[1], h.w) + '</i>' : Media.urai(h.a) ? '<img alt="" style="' + gy + '" data-ref="' + esc(h.a) + '">' : ''; }).join('') + '</span>'; }
function adegan3() {
  var z = St3, L = []; if (!z.S) return; henti3s(); var m = Modal.buka({ judul: 'Adegan tersimpan', lebar: true, kaki: false, isi: '<button type="button" class="tb u" data-g="simpan"' + (z.b.hiasan.length ? '' : ' disabled') + '>' + ik('tambah') + 'Simpan adegan ini</button><div class="adl"><p class="redup">Memuat…</p></div>' }), f = m.form;
  function muat() { return Data.ambil('adegan.list', {}, { paksa: true }).then(function (h) { if (!m.el.isConnected) return; L = h; $('.adl', f).innerHTML = L.length ? L.map(function (a, i) { return '<div class="adk"><button type="button" data-g="pakai" data-n2="' + i + '">' + miniAdegan(a.g) + '<b class="potong">' + esc(a.n) + '</b><small class="redup">' + (a.semua ? 'Bersama · ' : '') + a.p + ' posisi · ' + a.d + ' dtk</small></button>' + (!a.semua || Sesi.admin() ? '<button type="button" class="tb i t bahaya" data-g="hapus" data-n2="' + i + '" aria-label="Hapus ' + esc(a.n) + '">' + ik('hapus') + '</button>' : '') + '</div>'; }).join('') : '<p class="redup">Belum ada. Simpan adegan yang sudah jadi, lalu pakai lagi di undangan lain.</p>'; isiMedia(f); }, function (e) { if (m.el.isConnected) $('.adl', f).innerHTML = '<p class="redup">' + esc(galatBaru(e)) + '</p>'; }); }
  f.addEventListener('click', function (e) {
    var t = e.target.closest('[data-g]'), a = t && L[+t.dataset.n2]; if (!t || t.disabled || St3 !== z) return;
    if (t.dataset.g === 'simpan') return Modal.buka({ judul: 'Simpan adegan', isi: isian('nama', 'Nama adegan', '', { maks: 40, ph: 'mis. Taman bunga', fokus: 1 }) + (Sesi.admin() ? '<label class="cek"><input type="checkbox" name="semua"> Untuk semua pengguna</label>' : ''), kirim: function (d) { return Data.tulis('adegan.simpan', { nama: d.nama, semua: d.semua ? 1 : 0, isi: { kam: z.b.kam, hiasan: z.b.hiasan, latar: z.b.latar } }).then(function () { toast('Adegan disimpan'); muat(); }, function (y) { if (/Aksi tidak dikenal/.test(y.message)) y.message = galatBaru(y); throw y; }); } });
    if (t.dataset.g === 'hapus') return Modal.tanya('Hapus adegan?', '“' + a.n + '” hilang dari daftar. Undangan yang sudah memakainya tidak berubah.', 'Hapus', function () { return Data.tulis('adegan.hapus', { s: a.s, c: a.c, semua: a.semua }).then(muat); });
    t.classList.add('proses'); Data.ambil('adegan.ambil', { s: a.s, c: a.c, semua: a.semua }).then(function (h) {
      if (St3 !== z) return; m.tutup(true); h = Templat.salin(h); catat3(); z.b.kam = h.kam; z.b.kam.on = 1; z.b.hiasan = (h.hiasan || []).map(function (y) { y.id = 'h' + Templat.id(); return y; }); if (h.latar) z.b.latar = h.latar; z.h = ''; z.i = 0; siapkan3(z.b); ulang3(); Tindak3.putar(); toast('“' + a.n + '” dipasang', '', 'Urungkan', function () { if (St3 === z) Tindak3.undo(); });
    }, function (y) { t.classList.remove('proses'); toast(galatBaru(y), 'salah'); });
  }); muat();
}
