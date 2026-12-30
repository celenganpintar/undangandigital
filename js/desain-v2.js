/* desain-v2.js (v2.15.0) — Template AI "desain v2": desain.json berformat editor + gambar, tanpa HTML dan JavaScript,
   sehingga seluruhnya bisa diedit dan aman diimpor pelanggan. Berisi validator, penyusun, prompt, kamus, impor, dan wizard 3D. */
var DesainV2 = (function () {
  'use strict';
  var BERKAS = /^aset\/[A-Za-z0-9_-]{1,60}\.(png|jpe?g|webp)$/i, FONTNAMA = /^[A-Za-z0-9 ]{2,40}$/,
    TIPE = ['sampul', 'utama', 'bebas', 'pembuka', 'tokoh', 'hitung', 'kalender', 'cerita', 'susunan', 'lokasi', 'galeri', 'dresscode', 'video', 'amplop', 'rsvp', 'ucapan', 'tanya', 'penutup'];
  function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function telusur(x, f, dalam) { if (dalam > 12) return; if (typeof x === 'string') return f(x); if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { telusur(x[k], f, dalam + 1); }); }
  function penanda() { return CC.KONTRAK.isian.map(function (x) { return x[0]; }); }
  /* o: isi desain.json; berkas: daftar nama di ZIP. Mengembalikan {galat, peringatan}. */
  function periksa(o, berkas) {
    var G = [], P = [], ada = {}, pakai = {}, kenal = penanda();
    (berkas || []).forEach(function (n) { ada[n] = 1; });
    if (!obj(o) || o.format !== 'undangan-desain' || o.versi !== 2) return { galat: ['desain.json harus memuat "format": "undangan-desain" dan "versi": 2.'], peringatan: [] };
    if (!String(o.nama || '').trim()) G.push('"nama" template wajib diisi.');
    if (!Array.isArray(o.bagian) || !o.bagian.length || o.bagian.length > 40) return { galat: G.concat('"bagian" harus berisi 1 sampai 40 halaman.'), peringatan: P };
    o.bagian.forEach(function (b, i) {
      var di = 'Halaman ' + (i + 1); if (!obj(b) || TIPE.indexOf(b.tipe) < 0) return G.push(di + ': tipe "' + (b && b.tipe) + '" tidak dikenal. Pilihan: ' + TIPE.join(', ') + '.');
      if (b.hiasan !== undefined && (!Array.isArray(b.hiasan) || b.hiasan.length > 80)) return G.push(di + ': "hiasan" harus daftar, paling banyak 80.');
      (b.hiasan || []).forEach(function (h, k) {
        var w = di + ' unsur ' + (k + 1); if (!obj(h)) return G.push(w + ': bukan objek.');
        var a = String(h.aset || ''); if (a === 'teks') { if (!String(h.tk || '').trim()) G.push(w + ': teks kosong.'); } else if (!/^(orn|btk):[a-z-]{2,30}$/.test(a) && !BERKAS.test(a)) G.push(w + ': "aset" harus "teks", "orn:…", "btk:…", atau "aset/nama.png".');
        ['x', 'y', 'lebar', 'z'].forEach(function (n) { if (h[n] !== undefined && typeof h[n] !== 'number') G.push(w + ': "' + n + '" harus angka.'); });
        if (h.z < -100 || h.z > 100) P.push(w + ': kedalaman z di luar -100..100, akan dibatasi.');
      });
      var k = b.kam; if (k && (!obj(k) || !Array.isArray(k.pos) || k.pos.length > 12 || k.pos.some(function (p) { return !obj(p) || !(p.s > 0 && p.s <= 6); }))) G.push(di + ': "kam.pos" berisi 1–12 posisi dengan "s" antara 0.1 dan 6.');
    });
    telusur(o, function (s) {
      if (/<\s*(script|iframe|object|embed)|javascript:/i.test(s)) G.push('Desain v2 tidak boleh memuat HTML atau JavaScript.');
      if (/^aset\//.test(s)) { if (!BERKAS.test(s)) G.push('Nama berkas tidak sah: ' + s.slice(0, 80) + ' (PNG, JPG, atau WebP).'); else if (berkas && !ada[s]) G.push('Berkas tidak ada di ZIP: ' + s); else pakai[s] = 1; }
      else if (/^(https?:)?\/\//i.test(s) && !/^https:\/\/(www\.|maps\.)?(youtube\.com|youtu\.be|google\.com|app\.goo\.gl)/i.test(s)) G.push('Tautan luar tidak diizinkan: ' + s.slice(0, 80));
      s.replace(/\{\{\s*([a-z0-9_]+)[^}]*\}\}/g, function (m, key) { if (kenal.indexOf(key) < 0) P.push('Penanda ' + m + ' tidak dikenal, akan tampil kosong.'); return m; });
    }, 0);
    (berkas || []).forEach(function (n) { if (/^aset\//.test(n) && !pakai[n]) P.push('Berkas tidak dipakai: ' + n); });
    var unik = function (l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }).slice(0, 30); };
    return { galat: unik(G), peringatan: unik(P) };
  }
  /* melengkapi desain.json dengan nilai bawaan editor; peta: nama berkas → rujukan aset */
  function susun(o, jenis, peta) {
    var d = Templat.kosong(jenis), t = o.tema || {}, ganti = function (x) { if (typeof x === 'string') return /^aset\//.test(x) ? (peta[x] || '') : x; if (Array.isArray(x)) return x.map(ganti); if (obj(x)) { var y = {}; Object.keys(x).forEach(function (k) { y[k] = ganti(x[k]); }); return y; } return x; };
    d.acara = { zona: 'WITA' };
    ['warna', 'font', 'anim'].forEach(function (k) { if (obj(t[k])) Object.assign(d.tema[k], t[k]); }); ['buka', 'partikel', 'bentuk', 'gerak'].forEach(function (k) { if (typeof t[k] === 'string') d.tema[k] = t[k]; });
    Object.keys(d.tema.font).forEach(function (k) { if (!FONTNAMA.test(d.tema.font[k])) d.tema.font[k] = 'Lora'; });
    d.bagian = o.bagian.map(function (s) {
      var b = Templat.bagianBaru(s.tipe, jenis, null, 0);
      if (s.varian) b.varian = s.varian; if (s.latar) b.latar = Templat.salin(s.latar); if (s.gaya) b.gaya = s.gaya; if (s.tepi) b.tepi = s.tepi; if (obj(s.isi)) Object.assign(b.isi, s.isi);
      b.hiasan = (s.hiasan || []).map(function (h) { var y = Templat.hiasanBaru(String(h.aset || '')); y.masuk = {}; y.depan = 1; Object.assign(y, Templat.salin(h)); y.id = 'h' + Templat.id(); if (typeof y.z === 'number') { y.z = Math.max(-100, Math.min(100, y.z)); y.depan = y.z > 0 ? 1 : 0; } return y; });
      if (s.kam) { b.kam = Templat.salin(s.kam); b.kam.on = 1; b.kam.pos = b.kam.pos.map(function (p) { return Object.assign({ x: 0, y: 0, s: 1, d: 3, t: 0 }, p, { id: 'p' + Templat.id() }); }); }
      return b;
    });
    return ganti(d);
  }
  /* wizard: beberapa gambar berlapis (urut belakang → depan) menjadi satu halaman 3D dengan kamera maju */
  function lorong(refs, jenis, ikut) {
    var n = refs.length, b = Templat.bagianBaru('bebas', jenis, null, 0); b.varian = 'satu'; b.latar = { jenis: 'warna', w1: '#151226' };
    b.hiasan = refs.map(function (r, i) { var z = n > 1 ? Math.round(-60 + i * 140 / (n - 1)) : 0, h = Templat.hiasanBaru(r.ref); h.x = 0; h.lebar = 100; h.y = Math.max(-100, Math.round((216 - 100 * (r.rasio || 2.16)) / 2)); h.z = z; h.depan = z > 0 ? 1 : 0; h.masuk = {}; h.slot = 'Lapis ' + (i + 1); return h; });
    b.kam = { on: 1, ay: 16, miring: 1, pos: [{ id: 'p' + Templat.id(), x: 0, y: 0, s: 1, d: 0, t: 1 }, { id: 'p' + Templat.id(), x: 0, y: 0, s: 2.5, d: 6, t: 2 }] }; if (ikut) b.kam.ikut = 1;
    return b;
  }
  function kamus() {
    return ['KAMUS DESAIN v2', '', 'desain.json: { "format":"undangan-desain", "versi":2, "nama", "kategori", "jenis_acara", "tema":{ "warna":{latar,utama,aksen,teks,kartu}, "font":{judul,isi,tulis} (nama Google Fonts), "buka", "partikel", "gerak" }, "bagian":[…] }',
      'bagian: { "tipe": ' + TIPE.join(' | ') + ', "varian", "latar", "isi", "hiasan":[…], "kam" }',
      'latar: {"jenis":"warna","w1":"#RRGGBB"} | {"jenis":"gradasi","w1","w2","sudut"} | {"jenis":"gambar","aset":"aset/x.jpg","gelap":0-90} | {"jenis":"slide","foto":["aset/a.jpg","aset/b.jpg"],"sd":5 (detik per gambar),"gelap"}. Latar video dipasang dari editor.',
      'hiasan (unsur): "aset" = "teks" | "aset/x.png" | "orn:nama" | "btk:kotak|bundar|hati|…"; "x","y","lebar" dalam PERSEN LEBAR layar (layar HP ≈ 100 × 216); "rot" derajat; "op" 0-100; "z" kedalaman -100 (jauh) .. 100 (dekat); "balik":1 cermin',
      'teks: "tk" isi (boleh {{penanda}}), "ts":{"uk": ukuran huruf % lebar, "w": warna, "f": font, "rata":"left|center|right", "tebal":1, "miring":1, "baris":1.3}',
      'animasi: "masuk":{"p":"pudar|naik|turun|geser-kiri|geser-kanan|membesar|blur","d":detik,"j":jeda}, "ulang":{"p":"ayun|melayang|putar|denyut","d":detik}',
      'kamera 3D: "kam":{"on":1,"pos":[{"x":0,"y":0,"s":1,"d":0,"t":1},{"s":2.5,"d":5,"t":2}],"ay":0-100 ayunan,"miring":1,"ikut":1 (mengikuti gulir)}; "s" = zoom, "d" = detik menuju posisi, "t" = diam. Lapisan dengan z besar dilewati kamera.',
      '', 'PENANDA DATA (terisi otomatis):'].concat(CC.KONTRAK.isian.map(function (x) { return '{{' + x[0] + '}} — ' + x[1]; })).join('\n');
  }
  function prompt(konsep) {
    return ['Buat template undangan digital dalam format DESAIN v2 untuk aplikasi saya.', konsep ? 'Konsep: ' + konsep : 'Konsep: (tulis konsep Anda)', '',
      'Keluaran: satu file ZIP berisi desain.json di akar dan gambar di folder aset/ (PNG transparan untuk lapisan, JPG untuk latar, maksimal 1.5 MB per gambar, lebar ≤ 1200 px). Tanpa HTML, CSS, atau JavaScript.',
      'Halaman: sampul (varian "bebas"), 1–2 halaman "bebas" dengan kamera 3D berlapis (latar, objek jauh, objek tengah, bingkai depan sebagai PNG terpisah), lalu hitung, lokasi, galeri, amplop, rsvp, ucapan, penutup.',
      'Jangan menggambar teks ke dalam gambar. Semua tulisan sebagai unsur "teks" dengan penanda data. Jangan memakai karakter, logo, atau karya berhak cipta.',
      'Kalau Anda tidak bisa membuat gambar, tulis desain.json-nya saja dan sebutkan gambar apa yang harus saya siapkan (nama berkas, ukuran, isi).', '', kamus()].join('\n');
  }
  return { periksa: periksa, susun: susun, lorong: lorong, kamus: kamus, prompt: prompt };
})();

/* ---------- antarmuka */
function unggahDesain(f, nama) { return Unggah.siapkan(f, /\.jpe?g$/i.test(nama) ? 'FOTO' : 'BINGKAI').then(function (h) { var j = /^jpg$/.test(h.format) ? 'FOTO' : 'BINGKAI'; return Unggah.kirim(h, j, { nama: nama.replace(/^aset\//, '').slice(0, 60), platform: Sesi.admin() }); }); }
function jenisAktif() { return Data.ambil('jenis.list', {}).then(function (J) { return J.filter(function (j) { return j.status === 'AKTIF'; }); }); }
function bacaDesain(file) {
  return muatSkrip('vendor/fflate.min.js').then(function () { return file.arrayBuffer(); }).then(function (ab) {
    if (ab.byteLength > 12 * 1048576) throw new Error('ZIP terlalu besar. Maksimal 12 MB.');
    var total = 0, Z = fflate.unzipSync(new Uint8Array(ab), { filter: function (f) { total += f.originalSize; if (total > 40 * 1048576) throw new Error('Isi ZIP terlalu besar.'); return true; } }), N = Object.keys(Z).filter(function (n) { return !/\/$|^__MACOSX|\.DS_Store$/.test(n); });
    if (N.length > 60) throw new Error('Terlalu banyak berkas di ZIP (maksimal 60).');
    var akar = N.filter(function (n) { return /(^|\/)desain\.json$/.test(n); })[0]; if (!akar) throw new Error('desain.json tidak ditemukan. Template HTML lama diimpor lewat menu Template AI oleh admin.');
    var pre = akar.slice(0, -'desain.json'.length), o; try { o = JSON.parse(new TextDecoder().decode(Z[akar])); } catch (e) { throw new Error('desain.json bukan JSON yang sah: ' + e.message.slice(0, 120)); }
    var B = {}; N.forEach(function (n) { if (n !== akar && n.indexOf(pre) === 0 && !/\.(md|txt)$/i.test(n)) B[n.slice(pre.length)] = Z[n]; });
    return { o: o, berkas: B };
  });
}
function imporDesain() {
  Unggah.TERIMA.ZIPD = '.zip'; Unggah.pilih('ZIPD').then(function (fs) {
    if (!fs.length) return; return Promise.all([bacaDesain(fs[0]), jenisAktif()]).then(function (h) {
      var p = h[0], J = h[1], R = DesainV2.periksa(p.o, Object.keys(p.berkas)), daftar = function (j, l) { return l.length ? '<h3>' + j + '</h3><ul>' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; };
      var jid = J.some(function (j) { return j.id === p.o.jenis_acara; }) ? p.o.jenis_acara : J[0].id;
      Modal.buka({ judul: 'Impor template AI', tombol: R.galat.length ? '' : 'Impor', kaki: R.galat.length ? '<button type="button" class="tb u" data-tutup>Tutup</button>' : undefined, isi: daftar('Harus diperbaiki', R.galat) + daftar('Perlu diperhatikan', R.peringatan) + (R.galat.length ? '' : isian('nama', 'Nama template', String(p.o.nama || '').slice(0, 60), { maks: 60 }) + isian('jenis', 'Jenis acara', jid, { pilih: J.map(function (j) { return [j.id, j.nama]; }) }) + '<p class="redup">' + Object.keys(p.berkas).length + ' gambar akan diunggah.</p>'),
        kirim: function (d) {
          var peta = {}, id = rid(), N = Object.keys(p.berkas).filter(function (n) { return /^aset\//.test(n); }), j = J.filter(function (x) { return x.id === d.jenis; })[0];
          return N.reduce(function (c, n) { return c.then(function () { return unggahDesain(new File([p.berkas[n]], n.slice(5)), n).then(function (a) { peta[n] = a.ref; }); }); }, Promise.resolve())
            .then(function () { return Data.tulis('template.baru', { rid: id, nama: d.nama, jenis_acara_id: j.id, kategori: p.o.kategori, platform: Sesi.admin() ? 1 : 0, desain: DesainV2.susun(p.o, j, peta) }, { sesudah: [['template.list', {}]] }); })
            .then(function (h) { Modal.tutupSemua(); bukaTemplatBaru(h, 'Template diimpor. Semua bagiannya bisa diedit.'); return false; });
        } });
    });
  }).catch(function (e) { toast(e.message, 'salah'); });
}
function formTiga() {
  Unggah.pilih('BINGKAI', true).then(function (fs) {
    if (!fs.length) return; if (fs.length < 2 || fs.length > 12) throw new Error('Pilih 2 sampai 12 gambar PNG.');
    fs = fs.slice().sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
    return jenisAktif().then(function (J) {
      var urut = fs.map(function (f) { return f.name; });
      Modal.buka({ judul: 'Template 3D dari ' + fs.length + ' gambar', tombol: 'Buat & edit', isi: '<p class="redup">Urutan dari paling belakang ke paling depan (menurut nama berkas): ' + esc(urut.join(' → ')) + '. Kedalaman, kamera, dan animasi bisa diubah di Studio 3D.</p>' + isian('nama', 'Nama template', '', { maks: 60 }) + isian('jenis', 'Jenis acara', J[0].id, { pilih: J.map(function (j) { return [j.id, j.nama]; }) }) + '<label class="cek"><input type="checkbox" name="ikut"> <span>Kamera mengikuti gulir tamu</span></label>',
        kirim: function (d) {
          if (!d.nama.trim()) throw Galat({ message: 'Isi nama', fields: { nama: 'Wajib diisi' } });
          var R = [], j = J.filter(function (x) { return x.id === d.jenis; })[0];
          return fs.reduce(function (c, f) { return c.then(function () { return new Promise(function (ok) { var u = URL.createObjectURL(f), g = new Image(); g.onload = function () { ok(g.naturalHeight / g.naturalWidth); URL.revokeObjectURL(u); }; g.onerror = function () { ok(0); }; g.src = u; }).then(function (r) { return unggahDesain(f, f.name).then(function (a) { R.push({ ref: a.ref, rasio: r }); }); }); }); }, Promise.resolve()).then(function () {
            var x = Templat.kosong(j); x.acara = { zona: 'WITA' }; x.bagian.splice(1, 1, DesainV2.lorong(R, j, d.ikut)); return Data.tulis('template.baru', { rid: rid(), nama: d.nama, jenis_acara_id: j.id, desain: x }, { sesudah: [['template.list', {}]] });
          }).then(function (h) { Modal.tutupSemua(); bukaTemplatBaru(h, 'Halaman 3D dibuat. Buka Studio 3D untuk mengatur kamera.'); return false; });
        } });
    });
  }).catch(function (e) { toast(e.message, 'salah'); });
}
function panduanV2() {
  Modal.buka({ judul: 'Template AI (desain v2)', kaki: '<button type="button" class="tb" data-x="kamus">Salin kamus data</button><button type="button" class="tb" data-x="contoh">Unduh contoh 3D</button><button type="button" class="tb u" data-x="prompt">Salin prompt</button>', isi: '<p class="redup">Minta AI membuat ZIP berisi desain.json dan gambar, lalu impor. Hasilnya bisa diedit seluruhnya di editor.</p>' + isian('konsep', 'Konsep yang Anda inginkan', '', { maks: 300 }),
    pasang: function (f) { f.addEventListener('click', function (e) { var x = e.target.closest('[data-x]'); if (!x) return; var salin = function (t) { navigator.clipboard.writeText(t).then(function () { toast('Tersalin'); }, function () { toast('Tidak bisa menyalin otomatis', 'salah'); }); };
      if (x.dataset.x === 'kamus') salin(DesainV2.kamus()); else if (x.dataset.x === 'prompt') salin(DesainV2.prompt($('#f-konsep', f).value.trim())); else { var a = document.createElement('a'); a.href = 'contoh/Contoh-3D-Berlapis.zip'; a.download = 'Contoh-3D-Berlapis.zip'; a.click(); } }); } });
}
