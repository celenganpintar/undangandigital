/* templat-editor.js — template: daftar (bawaan + buatan admin), menyunting desainnya di editor, dan gambar sampul otomatis. */

/* ---------- daftar. Ubahan admin untuk template bawaan datang dari server; tanpa ubahan dipakai desain asli di kode. */
function barisTemplat() { return Sesi.token && Sesi.boot ? Data.ada('template.list', {}) || [] : (Depan.k || {}).templat || []; }
function templatBawaan(semua) {
  var o = {}; barisTemplat().forEach(function (t) { if (t.kode) o[t.kode] = t; });
  return Object.keys(Templat.TEMA).map(function (k) { var T = Templat.TEMA[k], x = o[k] || {}, ubah = x.versi > 0; return { id: 'b:' + k, tid: 'bawaan-' + k, bawaan: k, platform: true, nama: x.nama || T.nama, ket: ubah ? '' : T.ket, kategori: x.kategori || T.kategori, gambar: ubah ? '' : 'ikon/t-' + k + '.webp', ref: x.gambar || '', warna: ubah && x.warna || T.tema.warna, ubah: ubah, versi: x.versi || 0, jenis_acara_id: '', asal: x.jenis_acara_id || 'pernikahan', status: x.status || 'TERBIT', depan: x.depan !== '0' }; }).filter(function (t) { return semua || t.status === 'TERBIT'; });
}
function templatLain(l) { return (l || []).filter(function (t) { return !t.kode; }).map(function (t) { return Object.assign({}, t, { tid: t.id, ref: t.gambar, gambar: '', ubah: true, asal: t.jenis_acara_id, depan: t.platform && t.depan === '1' }); }); }
function semuaTemplat(l) { return templatBawaan().concat(templatLain(l).filter(function (t) { return t.status === 'TERBIT'; })); }
/* yang bisa dicoba pengunjung di halaman depan */
function templatDepan() { return semuaTemplat(barisTemplat()).concat(aiDepan()).filter(function (t) { return t.depan; }); }
/* Template AI tidak ada di daftar template editor; bagi admin diambil dari menu Template AI, bagi pengunjung sudah ikut dari server */
function aiDepan() { return Sesi.token && Sesi.boot && Sesi.admin() ? (Data.ada('templatAI.list', {}) || []).filter(function (t) { return t.status === 'TERBIT' && t.versi; }).map(function (t) { return Object.assign({}, t, { tid: t.id, ref: t.gambar, gambar: '', ubah: true, platform: true, ai: 1, depan: !!t.depan }); }) : []; }
/* kartu template selalu gambar diam: sampul buatan admin, sampul bawaan, atau kartu warna bila belum ada */
function gambarSampul(t, atr) { return gambarTemplat({ nama: t.nama, warna: t.warna, ref: t.ref || (Media.urai(t.gambar) ? t.gambar : ''), gambar: t.kode && !t.versi ? 'ikon/t-' + t.kode + '.webp' : t.bawaan && !t.ubah ? 'ikon/t-' + t.bawaan + '.webp' : '' }, atr); }
function gambarTemplat(t, atr) { return Media.urai(t.ref) ? '<img alt="" ' + (atr || 'data-ref') + '="' + esc(t.ref) + '">' : t.gambar ? '<img src="' + t.gambar + '" alt="">' : mini({ nama: t.nama, warna: t.warna }); }

/* memindahkan gaya (warna, font, latar, hiasan) dari sebuah desain; isi tulisan tidak disentuh */
function pakaiGaya(x, d) {
  var p = {}, mg = x.tema && x.tema.magnet; d.bagian.forEach(function (b) { if (!p[b.tipe]) p[b.tipe] = b; }); x.tema = Templat.salin(d.tema); if (mg !== undefined) x.tema.magnet = mg;
  x.bagian.forEach(function (b) { var n = p[b.tipe]; if (!n) return; ['varian', 'latar', 'tepi', 'gaya', 'anim', 'hiasan', 'kam', 'urut', 'blok', 'kom'].forEach(function (f) { if (n[f] === undefined) delete b[f]; else b[f] = Templat.salin(n[f]); }); b.hiasan = b.hiasan || []; var ganti = {}; b.hiasan.forEach(function (h) { var i = 'h' + Templat.id(); ganti['h:' + h.id] = 'h:' + i; h.id = i; }); if (b.urut && Array.isArray(b.urut.l)) b.urut = JSON.parse(JSON.stringify(b.urut).replace(/"(h:[^"]+)"/g, function (m, k) { return '"' + (ganti[k] || k) + '"'; })); }); return x;
}
/* desain siap pakai dari sebuah template bawaan untuk jenis acara j */
function desainBawaan(t, j) {
  var d = Templat.buat(t.bawaan, j); if (!t.ubah) return Promise.resolve(d);
  return panggil('template.ambil', { id: t.tid }, { baca: true }).then(function (r) { var u = r.data; if (j.id === t.asal) { u = Templat.salin(u); u.acara = { zona: 'WITA' }; return u; } pakaiGaya(d, u); if (u.musik) d.musik = Templat.salin(u.musik); return d; });
}

/* ---------- kartu dan menu di halaman Template */
function kartuTemplat(t, a) { return '<button type="button" class="kartu tpl" data-t="' + esc(t.id) + '"' + (a ? ' data-a="' + a + '"' : '') + '><div class="gb">' + (Media.urai(t.ref) ? mini({ nama: t.nama, warna: t.warna }) : '') + gambarSampul(t) + '</div><div style="padding:12px 14px"><b>' + esc(t.nama) + '</b><p class="kcl redup">' + esc(t.ket || t.kategori || '') + '</p></div></button>'; }
/* gambar kartu diambil lebih dulu di latar, supaya menu Template langsung terisi saat pertama dibuka */
function siapkanGambarTemplat() { if (siapkanGambarTemplat.sudah || !Sesi.token) return; var L = templatLain(barisTemplat()).concat(templatBawaan()).filter(function (t) { return Media.urai(t.ref); }).slice(0, 16); if (!L.length) return; siapkanGambarTemplat.sudah = true; var w = document.createElement('div'); w.hidden = true; w.setAttribute('aria-hidden', 'true'); document.body.appendChild(w); L.forEach(function (t, i) { setTimeout(function () { var g = new Image(); w.appendChild(g); Media.gambar(g, t.ref, 480); }, i * 150); }); setTimeout(function () { w.remove(); }, 40000); }
function bolehTemplat(t) { return t.platform ? Sesi.admin() : true; }
function kartuKelola(t) {
  if (!bolehTemplat(t)) return kartuTemplat(t, 'lihatTemplat'); return '<div class="tpl-w' + (t.status === 'TERBIT' ? '' : ' mati') + '">' + kartuTemplat(t, 'lihatTemplat') + '<button type="button" class="tb i tpl-m" data-a="menuTemplat" data-m="' + esc(t.id) + '" aria-label="Kelola template ' + esc(t.nama) + '">' + ik('titik') + '</button>' + (Sesi.admin() && t.depan && t.status === 'TERBIT' ? '<span class="tpl-d">Halaman depan</span>' : '') + '</div>';
}
Halaman.template = {
  judul: 'Template', muat: function () { return [['template.list', {}], ['jenis.list', {}]]; }, f: 'Semua',
  gambar: function (l) {
    var s = this, admin = Sesi.admin(), semua = templatBawaan(true).filter(function (t) { return admin || t.status === 'TERBIT'; }).concat(templatLain(l)), K = ['Semua', 'Bunga', 'Klasik', 'Mewah', 'Minimalis', 'Lainnya', 'Template Saya'], st = function (x) { return semua.filter(function (t) { return t.status === x; }); }, a = st('TERBIT').filter(function (t) { return s.f === 'Semua' || (s.f === 'Template Saya' ? !t.platform : t.kategori === s.f); }), G = function (x) { return '<div class="g4 tpls">' + x.map(kartuKelola).join('') + '</div>'; }, arsip = st('ARSIP'), buang = st('BUANG');
    var buat = Sesi.editor() === 'buat';
    return atas('Template', '~' + (admin ? 'Tekan titik tiga pada template untuk mengubah, menyembunyikan, atau menampilkannya di halaman depan.' : buat ? 'Template buatan Anda hanya terlihat oleh Anda.' : 'Pilih gaya, lalu ubah sesuka Anda.'), buat ? '<button class="tb u" data-a="tplBaru">' + ik('tambah') + 'Buat template</button>' : '') + '<div class="pil">' + K.map(function (k) { return '<button data-a="saringTemplat" data-k="' + k + '" class="' + (k === s.f ? 'on' : '') + '">' + k + '</button>'; }).join('') + '</div>' + (a.length ? G(a) : kosong('pita', 'Belum ada template di sini', 'Simpan desain undangan Anda sebagai template lewat menu titik tiga di Undangan Saya.')) + (arsip.length ? '<h2>Disembunyikan</h2>' + G(arsip) : '') + (buang.length ? '<h2>Dihapus, masih bisa dipulihkan</h2>' + G(buang) : '');
  }
};
Aksi.saringTemplat = function (b) { Halaman.template.f = b.dataset.k; Router.segarkan(true); };
function cariTemplat(id) { return templatBawaan(true).concat(templatLain(barisTemplat())).filter(function (x) { return x.id === id; })[0]; }
/* pengunjung harus melihat perubahan, jadi salinan setelan halaman depan di browser ini dibuang */
function depanBerubah() { Depan.jalan = null; try { localStorage.setItem('ud_dpv', Date.now()); } catch (e) { } }
function ubahTemplat(t, p, pesan) { return Data.tulis('template.ubah', Object.assign({ id: t.tid }, p), { sesudah: [['template.list', {}]] }).then(function () { depanBerubah(); toast(pesan); Router.segarkan(); }); }
function sunting(t) { Modal.tutupSemua(); Router.pergi('#/editor-template/' + t.tid); }
Aksi.menuTemplat = function (b) {
  var t = cariTemplat(b.dataset.m), g = function (p, m) { return function () { ubahTemplat(t, p, m).catch(function (e) { toast(e.message, 'salah'); }); }; }; if (!t) return;
  Menu.buka(b, t.status === 'BUANG' ? [{ ik: 'undo', t: 'Pulihkan', f: g({ status: 'TERBIT' }, 'Template dipulihkan') }] : [{ ik: 'edit', t: 'Edit desain', f: function () { sunting(t); } }, { ik: 'mata', t: 'Lihat', f: function () { Aksi.lihatTemplat({ dataset: { t: t.id } }); } }, { ik: 'gambar', t: 'Gambar sampul', f: function () { aturSampul(t); } },
    Sesi.admin() && t.platform && t.status === 'TERBIT' && (t.depan ? { ik: 'layar', t: 'Jangan tampilkan di halaman depan', f: g({ depan: 0 }, t.nama + ' tidak tampil lagi di halaman depan') } : { ik: 'layar', t: 'Tampilkan di halaman depan', f: g({ depan: 1 }, t.nama + ' tampil di halaman depan') }),
    t.status === 'ARSIP' ? { ik: 'mata', t: 'Tampilkan lagi', f: g({ status: 'TERBIT' }, 'Template ditampilkan lagi') } : { ik: 'mati', t: 'Sembunyikan', f: g({ status: 'ARSIP' }, 'Template disembunyikan') },
    t.bawaan && t.ubah && { ik: 'segar', t: 'Kembalikan ke asli', f: function () { Modal.tanya('Kembalikan ' + t.nama + ' ke desain asli?', 'Perubahan Anda pada template ini dihapus. Undangan yang sudah memakainya tidak berubah.', 'Kembalikan', function () { return Data.tulis('template.asli', { id: t.tid }, { sesudah: [['template.list', {}]] }).then(function () { depanBerubah(); toast('Desain asli dipakai lagi'); Router.segarkan(); }); }); } },
    { ik: 'hapus', t: 'Hapus', bahaya: true, f: function () { Modal.tanya('Hapus template ' + t.nama + '?', 'Undangan yang sudah memakainya tidak berubah.' + (t.bawaan ? ' Template bawaan masih bisa dipulihkan dari halaman ini.' : ' Template ini tidak bisa dikembalikan.'), 'Hapus', function () { return ubahTemplat(t, { status: 'HAPUS' }, 'Template dihapus'); }); } }]);
};
/* mengganti gambar di kartu: unggah sendiri, atau dibuat dari halaman sampulnya */
function aturSampul(t) {
  var berkas = null, blob = null, ai = !!t.ai; Modal.buka({ judul: 'Gambar sampul ' + t.nama, isi: '<div class="gsp"><div class="gsp-g">' + gambarSampul(t) + '</div><div class="tumpuk"><p class="ket-x redup">Gambar ini tampil di kartu template. Animasinya baru berjalan setelah ditekan Coba.</p><button type="button" class="tb" data-gu>' + ik('unggah') + 'Unggah gambar</button>' + (ai ? '' : '<button type="button" class="tb" data-go>' + ik('segar') + 'Ambil dari desain</button>') + '<p class="ket-x kcl redup">Paling pas gambar tegak, misalnya tangkapan layar HP.</p></div></div>', tombol: 'Simpan',
    pasang: function (f) {
      isiMedia(f); var lihat = function (b) { blob = b; $('.gsp-g', f).innerHTML = '<img alt="" src="' + URL.createObjectURL(b) + '">'; };
      $('[data-gu]', f).onclick = function () { Unggah.pilih('FOTO').then(function (x) { if (x.length) return sampulJpg(x[0]).then(lihat); }).catch(function (e) { toast(e.message, 'salah'); }); };
      if (!ai) $('[data-go]', f).onclick = function () { var b = this; b.classList.add('proses'); var J = Data.ada('jenis.list', {}) || [], j = J.filter(function (x) { return x.id === t.asal; })[0] || J[0]; (t.bawaan ? desainBawaan(t, j) : Data.ambil('template.ambil', { id: t.tid })).then(function (d) { return potretSampul(Templat.salin(d), j); }).then(lihat).catch(function () { toast('Gambar tidak bisa dibuat di browser ini. Unggah gambar saja.', 'salah'); }).then(function () { b.classList.remove('proses'); }); };
    },
    kirim: function () { if (!blob) { toast('Pilih gambar terlebih dahulu.', 'salah'); return false; } return unggahPotret(blob).then(function (g) { if (!g) throw new Error('Gambar belum terunggah. Coba lagi.'); return ai ? tulisAI('templatAI.atur', { id: t.id, nama: t.nama, kategori: t.kategori, untuk_paket: t.paket, gambar: g }, 'Gambar sampul disimpan').then(depanBerubah) : ubahTemplat(t, { gambar: g }, 'Gambar sampul disimpan'); }); }
  });
}
Aksi.lihatTemplat = function (b) {
  var t = cariTemplat(b.dataset.t), J = Data.ada('jenis.list', {}) || []; if (!t) return; var j = J.filter(function (x) { return x.id === t.asal; })[0] || J[0];
  modalPratinjau(t.nama, function () { return Promise.resolve(t.bawaan ? desainBawaan(t, j) : Data.ambil('template.ambil', { id: t.tid })).then(function (d) { return { d: Templat.denganContoh(d), jenis: j, contoh: true }; }); }, { kaki: (bolehTemplat(t) && t.status !== 'BUANG' ? '<button type="button" class="tb" data-x="edit">' + ik('edit') + 'Edit desain</button>' : '') + (t.status === 'TERBIT' && Sesi.editor() === 'buat' && !t.ai ? '<button type="button" class="tb" data-x="salin">' + ik('salin') + 'Salin jadi template saya</button>' : '') + (t.status === 'TERBIT' && (Sesi.admin() || !alurSederhana()) ? '<button type="button" class="tb u" data-x="pakai">Gunakan Template Ini</button>' : ''),
    klik: function (e, m) { var x = e.target.closest('[data-x]'); if (!x) return; if (x.dataset.x === 'edit') return sunting(t); m.tutup(true); if (x.dataset.x === 'salin') return salinTemplat(t, j); mulaiBuat(t); } });
};

/* ---------- v2.15.0: template buatan pelanggan berizin (dan admin) */
function bukaTemplatBaru(h, pesan) { toast(pesan); return Data.ambil('template.list', {}, { paksa: true }).then(function () { Router.pergi('#/editor-template/' + h.id); }); }
function salinTemplat(t, j) {
  return Data.tulis('template.duplikat', { rid: rid(), id: t.tid, jenis_acara_id: (j || {}).id || '', nama: (t.nama + ' (salinan)').slice(0, 60), kategori: t.kategori }, { sesudah: [['template.list', {}]] }).then(function (h) { return bukaTemplatBaru(h, 'Salinan dibuat. Template asal tidak berubah.'); }).catch(function (e) { toast(e.message, 'salah'); });
}
Aksi.tplBaru = function (b) {
  Menu.buka(b, [{ ik: 'tambah', t: 'Dari halaman kosong', f: function () { formTemplatBaru('kosong'); } }, { ik: 'lapis', t: '3D dari beberapa gambar PNG', f: function () { formTiga(); } }, { ik: 'unggah', t: 'Impor template AI (ZIP desain)', f: function () { imporDesain(); } }, { ik: 'salin', t: 'Salin template AI (HTML)', f: function () { pilihSalinAI(); } }, { ik: 'daftar', t: 'Panduan & prompt untuk AI', f: function () { panduanV2(); } }]);
};
/* template AI HTML/ZIP → salinan berformat editor; template asalnya tidak berubah */
function editSalinanAI(id, platform) {
  toast('Menyiapkan salinan yang bisa diedit…'); return Promise.all([panggil('templatAI.salin', { id: id }, { baca: true }), jenisAktif()]).then(function (h) {
    var t = h[0].data, j = h[1].filter(function (x) { return x.id === t.jenis_acara_id; })[0] || h[1][0];
    return KonversiAI.dari(t.isi.ai, j).then(function (k) { return Data.tulis('template.baru', { rid: rid(), dari_ai: id, platform: platform ? 1 : 0, nama: (t.nama + ' (bisa diedit)').slice(0, 60), kategori: t.kategori, jenis_acara_id: j.id, desain: k.desain }, { sesudah: [['template.list', {}]] }).then(function (b) { return bukaTemplatBaru(b, k.catatan); }); });
  }).catch(function (e) { toast(e.message, 'salah'); });
}
function pilihSalinAI() {
  panggil('templatAI.salin', { daftar: 1 }, { baca: true }).then(function (r) {
    var L = r.data; if (!L.length) return toast('Belum ada template AI yang tersedia untuk akun ini.');
    Modal.buka({ judul: 'Salin template AI', tombol: 'Salin & edit', isi: isian('id', 'Template', L[0].id, { pilih: L.map(function (t) { return [t.id, t.nama]; }) }), kirim: function (d) { Modal.tutupSemua(); editSalinanAI(d.id, false); return false; } });
  }).catch(function (e) { toast(e.message, 'salah'); });
}
function formTemplatBaru() {
  Data.ambil('jenis.list', {}).then(function (J) {
    J = J.filter(function (j) { return j.status === 'AKTIF'; });
    Modal.buka({ judul: 'Template baru', tombol: 'Buat & edit', isi: isian('nama', 'Nama template', '', { maks: 60 }) + isian('jenis', 'Jenis acara', J[0].id, { pilih: J.map(function (j) { return [j.id, j.nama]; }) }), kirim: function (d) {
      if (!d.nama.trim()) throw Galat({ message: 'Isi nama', fields: { nama: 'Wajib diisi' } });
      var j = J.filter(function (x) { return x.id === d.jenis; })[0];
      return Data.tulis('template.baru', { rid: rid(), nama: d.nama, jenis_acara_id: j.id, desain: Templat.kosong(j) }, { sesudah: [['template.list', {}]] }).then(function (h) { return bukaTemplatBaru(h, 'Template dibuat. Tambahkan gambar, teks, dan animasi.'); });
    } });
  }).catch(function (e) { toast(e.message, 'salah'); });
}

/* ---------- editor untuk template: editor yang sama, disimpan sebagai draf template */
Halaman['editor-template'] = {
  judul: 'Edit Template', penuh: true, lepas: function () { Halaman.editor.lepas(); },
  gambar: function (root, id, q, basi) {
    gayaEditor(); root.innerHTML = '<div class="muat-awal"><span class="putaran"></span>Membuka template…</div>';
    Promise.all([panggil('template.buka', { id: id }), Data.ambil('aset.list', {}), Data.ambil('template.list', {})]).then(function (h) {
      if (basi()) return; var r = h[0].data, t = r.templat, T = Templat.TEMA[t.kode], d = r.desain || Templat.buat(t.kode, r.jenis); d.acara = Templat.denganContoh({ acara: {}, bagian: [] }).acara;
      E = { id: id, tpl: { id: id, nama: t.nama || (T ? T.nama : 'Template'), kategori: t.kategori || (T ? T.kategori : 'Lainnya'), platform: t.platform, gambar: t.gambar, kode: t.kode }, u: { judul: t.nama || '', slug: '', versi_terbit: 0 }, jenis: r.jenis, d: d, versi: r.versi, b: '', h: '', kiri: 'bagian', kanan: 'isi', lebar: 390, zoom: 0, undo: [], redo: [], kotor: 0, simpanKe: 0, root: root }; bangunEditor(); if (r.draf) toast('Melanjutkan perubahan yang belum disimpan ke template.');
    }).catch(function (e) { if (!basi()) root.innerHTML = '<div class="muat-awal" style="flex-direction:column"><p>' + esc(e.message) + '</p><a class="tb u" href="#/template">Kembali</a></div>'; });
  }
};
function simpanEditorTemplat() {
  var x = E, p = x.tpl; Modal.buka({
    judul: 'Simpan template', tombol: 'Simpan', isi: '<p class="redup">' + (p.platform ? 'Mulai sekarang template ini dipakai semua pengguna' + (p.kode ? '' : ' yang memilihnya') + '. ' : '') + 'Undangan yang sudah dibuat tidak ikut berubah. Foto dan gambar yang Anda pasang langsung di desain ikut tersimpan.</p>' + isian('nama', 'Nama template', p.nama, { maks: 60 }) + isian('kategori', 'Kategori', p.kategori, { pilih: ['Bunga', 'Klasik', 'Mewah', 'Minimalis', 'Lainnya'] }) + '<div class="is"><span class="lb">Gambar template</span><div id="gtp" style="width:150px;aspect-ratio:390/844;border-radius:14px;overflow:hidden;background:#EEF1F5;display:grid;place-items:center"><span class="putaran"></span></div></div>',
    pasang: function (f) { x.potret = potretSampul(x.d, x.jenis).then(function (b) { var w = $('#gtp', f); if (w) w.innerHTML = '<img alt="Gambar sampul template" style="width:100%;height:100%;object-fit:cover" src="' + URL.createObjectURL(b) + '">'; return b; }).catch(function () { var w = $('#gtp', f); if (w) w.innerHTML = '<span class="kcl redup" style="padding:10px;text-align:center">Gambar tidak bisa dibuat di browser ini. Kartu memakai warna template.</span>'; return null; }); },
    kirim: function (d) {
      if (!d.nama.trim()) throw Galat({ message: 'Isi nama', fields: { nama: 'Wajib diisi' } });
      return x.potret.then(function (b) { return b ? unggahPotret(b) : ''; })
        .then(function (ref) { return simpanDesain(x, true).then(function (o) { if (!o) throw new Error('Desain belum tersimpan. Coba lagi.'); return Data.tulis('template.terbit', { id: p.id, nama: d.nama, kategori: d.kategori, gambar: ref || '' }, { sesudah: [['template.list', {}]] }); }); })
        .then(function () { x.kotor = 0; depanBerubah(); Modal.tutupSemua(); toast('Template disimpan'); Router.pergi('#/template'); return false; });
    }
  });
}
function buangDrafTemplat() { var x = E; Modal.tanya('Buang perubahan?', 'Semua perubahan yang belum disimpan ke template akan hilang.', 'Buang', function () { clearTimeout(x.tm); x.kotor = 0; return Promise.resolve(x.jalan).then(function () { x.kotor = 0; clearTimeout(x.tm); return Data.tulis('template.draf', { id: x.id, buang: 1 }); }).then(function () { x.kotor = 0; Router.pergi('#/template'); }); }); }

/* ---------- gambar sampul: undangan digambar di bingkai tersembunyi seukuran HP, lalu dipotret menjadi JPG */
function dataUrl(b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(b); }); }
function ambilData(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error('gagal'); return r.blob(); }).then(dataUrl); }
function fontData(n) {
  var u = Media.urai(n); if (u) return Media.muat(n).then(ambilData).then(function (d) { return '@font-face{font-family:"f_' + u.id + '";src:url(' + d + ')}'; }); var b = Font._b(n); if (b === null) return Promise.resolve('');
  return fetch('https://fonts.googleapis.com/css2?family=' + encodeURIComponent(n).replace(/%20/g, '+') + (b ? ':wght@' + b : '') + '&display=swap').then(function (r) { return r.text(); }).then(function (c) { var a = c.match(/@font-face\s*\{[^}]+\}/g) || [], l = a.filter(function (x) { return !/unicode-range/.test(x) || /U\+0000-00FF/i.test(x); }); return Promise.all(l.map(function (x) { var q = /url\((['"]?)([^)'"]+)\1\)/.exec(x); return !q ? '' : /^data:/.test(q[2]) ? x : ambilData(q[2]).then(function (d) { return x.replace(q[2], d); }); })); }).then(function (a) { return a.join(''); });
}
function unggahPotret(b) { return dataUrl(b).then(function (s) { return Data.tulis('aset.unggah', { rid: rid(), jenis: 'PRATINJAU', format: 'jpg', nama: 'Gambar template', b64: s.split(',')[1] }, { batas: 60000 }); }).then(function (a) { return a.ref; }).catch(function () { return ''; }); }
function potretTerunggah(desain, jenis) { return potretSampul(desain, jenis).then(unggahPotret).catch(function () { return ''; }); }
function potretSampul(desain, jenis) {
  var W = 390, H = 790, K = 1.6, fr = document.createElement('iframe'), S; fr.src = 'u/?bingkai=1'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1; fr.style.cssText = 'position:fixed;left:-4000px;top:0;width:' + W + 'px;height:' + H + 'px;border:0;visibility:hidden'; document.body.appendChild(fr);
  var beres = function () { try { if (S) S.akhir(); } catch (e) { } fr.remove(); }, jaga = new Promise(function (ok, no) { setTimeout(function () { no(new Error('terlalu lama')); }, 25000); });
  var kerja = saatBingkai(fr).then(function (w) {
    var d = w.document, r = d.getElementById('undangan'); r.textContent = ''; d.documentElement.style.setProperty('--lhe', H + 'px'); d.documentElement.style.setProperty('--lh-sampul', H + 'px'); d.documentElement.classList.add('kanvas-hp'); S = w.Undangan.tampil(r, Templat.denganContoh(desain), { edit: true, contoh: true, jenis: jenis }).mulai(); var s = d.querySelector('.b-sampul') || d.querySelector('.bag'), im = Array.from(s.querySelectorAll('img')), n = 0;
    return new Promise(function (ok) { var t = setInterval(function () { if (im.every(function (i) { return i.src && i.complete; }) || ++n > 80) { clearInterval(t); setTimeout(ok, 350); } }, 100); }).then(function () {
      var asli = {}; (JSON.stringify(desain).match(/drv:[\w-]+:\w+:[01]/g) || []).forEach(function (x) { asli[Media.urai(x) ? Media.urai(x).id : ''] = x; }); im = Array.from(s.querySelectorAll('img')); var u = s.closest('.und').cloneNode(false), c = s.cloneNode(true), ic = Array.from(c.querySelectorAll('img'));
      c.querySelectorAll('video,iframe,canvas,script').forEach(function (e) { e.remove(); }); u.appendChild(c); var F = {}; F[((desain.tema || {}).font || {}).judul] = F[((desain.tema || {}).font || {}).isi] = F[((desain.tema || {}).font || {}).tulis] = 1; Object.keys(d.__font || {}).forEach(function (n) { if (Media.urai(n) || JSON.stringify(desain.bagian[0]).indexOf(n) > -1) F[n] = 1; }); delete F.undefined;
      return Promise.all([fetch(KONFIG.AKAR + 'css/undangan.css').then(function (r) { return r.text(); }), Promise.all(Object.keys(F).map(function (n) { return fontData(n).catch(function () { return ''; }); })), Promise.all(im.map(function (i, k) { var m = /\/d\/([\w-]+)=w/.exec(i.src), j = /^data:/.test(i.src) ? Promise.resolve(i.src) : m && asli[m[1]] ? Media.muat(asli[m[1]]).then(ambilData) : ambilData(i.src); return j.then(function (x) { ic[k].setAttribute('src', x); ic[k].removeAttribute('loading'); }, function () { ic[k].remove(); }); }))]).then(function (h) {
        var st = d.createElement('style'), bk = d.createElement('div'); st.textContent = h[0] + h[1].join('') + '*,*::before,*::after{animation:none!important;transition:none!important}body,div.pt{margin:0;width:' + W + 'px;height:' + H + 'px;overflow:hidden}'; bk.className = 'pt'; bk.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml'); bk.appendChild(st); bk.appendChild(u);
        var x = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><foreignObject width="100%" height="100%">' + new XMLSerializer().serializeToString(bk).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '') + '</foreignObject></svg>', g = new Image(); g.width = W; g.height = H; return new Promise(function (ok, no) { g.onload = ok; g.onerror = function () { no(new Error('gambar gagal')); }; g.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x); }).then(function () { return new Promise(function (ok) { setTimeout(ok, 250); }); }).then(function () {
          var k = document.createElement('canvas'), y = k.getContext('2d'); k.width = W * K; k.height = H * K; y.fillStyle = warnaAman(desain.tema.warna.latar, '#ffffff'); y.fillRect(0, 0, k.width, k.height); y.drawImage(g, 0, 0, k.width, k.height); return new Promise(function (ok, no) { k.toBlob(function (b) { if (b && b.size > 3000) ok(b); else no(new Error('gambar kosong')); }, 'image/jpeg', .86); });
        });
      });
    });
  });
  return Promise.race([kerja, jaga]).then(function (b) { beres(); return b; }, function (e) { beres(); throw e; });
}
