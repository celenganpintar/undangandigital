/* bingkai-foto.js — v2.19: elemen bentuk sebagai bingkai foto. Satu jendela "Atur foto" dipakai editor, Studio 3D, dan editor pelanggan.
   Letak dan bentuk bingkai tidak pernah berubah; yang diatur hanya foto di dalamnya (h.bt: foto, z = besar, ox/oy = geseran). */
var BingkaiFoto = {
  ada: function (h) { return !!(h && Bentuk.nama(h.aset)); },
  /* foto pengganti selalu mulai pas memenuhi kotak */
  pasang: function (bt, ref) { bt.foto = ref; ['z', 'px', 'py', 'ox', 'oy', 'utuh', 'utk'].forEach(function (k) { delete bt[k]; }); return bt; },
  /* bingkai seperti yang terlihat: foto pelanggan bila perannya sudah terisi */
  tampil: function (h, d) { return Templat.isiPeran(h, d) || h; },
  /* foto diganti khusus di satu tempat: bingkai itu tidak lagi mengikuti foto dari formulir */
  lepas: function (h, d) { if (Templat.isiPeran(h, d)) { delete h.fp; toast('Foto ini sekarang khusus di sini, tidak mengikuti Data Acara.'); } },
  tinggi: function (h) { return Math.max(2, Math.min(2000, +h.rentang || +(h.bt || {}).t || Bentuk.daftar[Bentuk.nama(h.aset)].t)); },
  pilih: function (judul) { return new Promise(function (ok) { if (window.E && E.S || window.St3 && St3) return pilihPengganti(judul || 'Pilih foto', function (r) { ok(r); }); pilihFoto('FOTO').then(function (r) { if (r && r.length) ok(r[0]); }).catch(function (e) { toast(e.message, 'salah'); }); }); },
  /* h = {aset, lebar, rentang, bt}. selesai(bt) dipanggil dengan pengaturan baru; o.ganti = false menyembunyikan tombol ganti */
  atur: function (h, selesai, o) {
    o = o || {}; var s = this, bt = JSON.parse(JSON.stringify(h.bt || {})), t = s.tinggi(h), jari = {}, awal = null, K, hb, m;
    if (!Media.urai(bt.foto)) return s.pilih().then(function (r) { s.pasang(bt, r); h = Object.assign({}, h, { bt: bt }); s.atur(h, selesai, o); });
    var ukuran = function () { var f = hb.__img, r = f && f.naturalWidth ? f.naturalHeight / f.naturalWidth : 0; return r ? { w: Math.max(100, t / r), r: r } : null; };
    var rapikan = function () { var u = ukuran(), w, tg, bx, by; if (bt.utuh && !u) return; if (bt.utuh) { bt.z = Math.min(100, t / u.r) / u.w; bt.ox = 0; bt.oy = (100 - u.w * bt.z * u.r * 100 / t) / 2; delete bt.utuh; delete bt.px; delete bt.py; } bt.z = Math.max(.1, Math.min(6, +bt.z || 1)); if (!u) return; if (bt.px !== undefined || bt.py !== undefined) { w = u.w * bt.z; bt.ox = (+bt.ox || 0) + (100 - w) * ((bt.px === undefined ? 50 : +bt.px) - 50) / 100; bt.oy = (+bt.oy || 0) + (100 - w * u.r * 100 / t) * ((bt.py === undefined ? 50 : +bt.py) - 50) / 100; delete bt.px; delete bt.py; } w = u.w * bt.z; tg = w * u.r * 100 / t; bx = (100 + w) / 2 - Math.min(20, w * .3); by = (100 + tg) / 2 - Math.min(20, tg * .3); bt.ox = Math.max(-bx, Math.min(bx, +bt.ox || 0)); bt.oy = Math.max(-by, Math.min(by, +bt.oy || 0)); };
    var gambar = function () { if (!K.isConnected) return; rapikan(); var c = Object.assign({}, bt); delete c.byg; delete c.tak; Bentuk.gaya(hb, { aset: h.aset, lebar: h.lebar, rentang: h.rentang, bt: c }, function (ref) { var i = document.createElement('img'); i.alt = ''; i.draggable = false; Media.gambar(i, ref, 1200, true); i.addEventListener('load', function () { setTimeout(gambar, 0); }); return i; }); var g = $('[data-af=z]', m.form); if (document.activeElement !== g) g.value = Math.round(Math.log(bt.z) / Math.log(6) * 100); $('output', m.form).textContent = Math.round(bt.z * 100) + '%'; };
    var besar = function (z, X, Y) { var z0 = +bt.z || 1; z = Math.max(.1, Math.min(6, z)); X = X || 0; Y = Y || 0; rapikan(); bt.ox = X + ((+bt.ox || 0) - X) * z / z0; bt.oy = Y + ((+bt.oy || 0) - Y) * z / z0; bt.z = z; gambar(); };
    m = Modal.buka({ judul: 'Atur foto di dalam bingkai', isi: '<div class="af"><div class="af-k"><div class="hs-b"></div></div><label class="af-z"><span>Ukuran foto</span><input type="range" data-af="z" min="-60" max="100" step="1" aria-label="Ukuran foto"><output></output></label><div class="baris af-t"><button type="button" class="tb k" data-af="penuh">Penuhi kotak</button><button type="button" class="tb k" data-af="utuh">Foto utuh</button>' + (o.ganti === false ? '' : '<button type="button" class="tb k" data-af="ganti">' + ik('foto') + 'Ganti foto</button>') + '</div></div>',
      kaki: '<button type="button" class="tb" data-tutup>Batal</button><button type="button" class="tb u" data-af="pakai">Pakai</button>',
      pasang: function (f) {
        K = $('.af-k', f); hb = $('.hs-b', f); var L = Math.min(300, innerWidth - 90, Math.max(120, (innerHeight * .46) / t * 100)); K.style.width = L + 'px'; K.style.setProperty('--w', L / Math.max(1, +h.lebar || 50) * 100 + 'px');
        var tk = function (e) { var r = K.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
        K.addEventListener('pointerdown', function (e) { e.preventDefault(); try { K.setPointerCapture(e.pointerId); } catch (x) { } jari[e.pointerId] = tk(e); awal = null; });
        K.addEventListener('pointermove', function (e) { var l = jari[e.pointerId], p, n, a, b, d, c; if (!l) return; p = tk(e); jari[e.pointerId] = p; n = Object.keys(jari); if (n.length > 1) { a = jari[n[0]]; b = jari[n[1]]; d = Math.hypot(a[0] - b[0], (a[1] - b[1]) * t / 100); c = [(a[0] + b[0]) / 2 - 50, (a[1] + b[1]) / 2 - 50]; if (awal && awal.d > 3) { bt.ox = (+bt.ox || 0) + c[0] - awal.c[0]; bt.oy = (+bt.oy || 0) + c[1] - awal.c[1]; besar(bt.z * d / awal.d, c[0], c[1]); } awal = { d: d, c: c }; return; } rapikan(); bt.ox += p[0] - l[0]; bt.oy += p[1] - l[1]; gambar(); });
        ['pointerup', 'pointercancel'].forEach(function (n) { K.addEventListener(n, function (e) { delete jari[e.pointerId]; awal = null; }); });
        K.addEventListener('wheel', function (e) { e.preventDefault(); var p = tk(e); besar((+bt.z || 1) * (e.deltaY < 0 ? 1.06 : 1 / 1.06), p[0] - 50, p[1] - 50); }, { passive: false });
        f.addEventListener('input', function (e) { if (e.target.dataset.af === 'z') besar(Math.pow(6, +e.target.value / 100)); });
        f.addEventListener('click', function (e) { var x = e.target.closest('button[data-af]'), u; if (!x) return; if (x.dataset.af === 'penuh') { ['z', 'px', 'py', 'ox', 'oy', 'utuh'].forEach(function (k) { delete bt[k]; }); gambar(); } else if (x.dataset.af === 'utuh') { u = ukuran(); if (!u) return; ['px', 'py', 'ox', 'oy'].forEach(function (k) { delete bt[k]; }); bt.z = Math.min(100, t / u.r) / u.w; gambar(); } else if (x.dataset.af === 'ganti') s.pilih().then(function (r) { s.pasang(bt, r); gambar(); }); else if (x.dataset.af === 'pakai') { rapikan(); ['z', 'ox', 'oy'].forEach(function (k) { bt[k] = Math.round(bt[k] * 1000) / 1000 || 0; }); if (bt.z === 1) delete bt.z; if (Math.abs(bt.ox) < .05) delete bt.ox; if (Math.abs(bt.oy) < .05) delete bt.oy; m.tutup(true); selesai(bt); } });
      } });
    gambar(); return m;
  }
};

/* ---------- peran foto: "Foto ini untuk siapa?" (editor dan Studio 3D) */
function bisaPeran(h) { var u; if (!h || h.aset === 'teks') return false; if (BingkaiFoto.ada(h)) return true; u = Media.urai(h.aset); return !!u && /^(png|webp|jpg)$/.test(u.f); }
function labelPeran(h) { return h && h.fp ? Templat.namaPeran(h.fp, E.jenis) : 'Untuk siapa?'; }
/* gambar biasa menjadi bingkai seukuran bagian yang terlihat; tampilannya tidak berubah */
function jadiBingkai(h, png) {
  if (BingkaiFoto.ada(h)) return Promise.resolve(true); var ref = h.aset, bebas = !h.rot && !h.balik && !h.rentang && !Object.keys(h.pr || {}).length && !Object.keys(h.jalur || {}).length && !(h.kf || []).length;
  return batasGambar(ref).then(function (B) {
    if (!B || !B.r) { toast('Gambar belum bisa dibaca. Coba lagi.', 'salah'); return false; } if (h.aset !== ref) return false; var b = png && bebas ? B.b : [0, 0, 1, 1], bw = b[2] - b[0], bh = b[3] - b[1], l = +h.lebar || 30, t = B.r * 100 * bh / bw, bt = { foto: ref, tak: 1, sudut: 0, t: Math.round(t * 1000) / 1000 }, W, z;
    if (h.rentang) { delete bt.t; t = +h.rentang; } if (bw < .995 || bh < .995) { W = 100 / bw; z = W / Math.max(100, t / B.r); bt.z = z; bt.ox = -b[0] / bw * 100 - (100 - W) / 2; bt.oy = -b[1] / bh * 100 - (100 - 100 / bh) / 2; ['z', 'ox', 'oy'].forEach(function (k) { bt[k] = Math.round(bt[k] * 1000) / 1000; }); h.x = bulat(h.x + l * b[0]); h.y = bulat(h.dasar ? h.y + l * B.r * (1 - b[3]) : h.y + l * B.r * b[1]); h.lebar = bulat(l * bw); }
    h.aset = 'btk:kotak'; h.bt = bt; delete h.warna; delete h.rasioAset; return true;
  });
}
Aksi.fpBuka = function () {
  var z = typeof St3 !== 'undefined' && St3, x = E, h = z ? hs3() : hs(); if (!x || !bisaPeran(h)) return; var L = Templat.daftarPeran(x.jenis), kini = h.fp || '', tb = function (k, l) { return '<button type="button" class="' + (k === kini ? 'on' : '') + '" data-fp="' + k + '">' + esc(l) + '</button>'; }, dasar = L.filter(function (k) { return !/_png$/.test(k); }), n = Math.max(6, +(/^galeri_(\d+)/.exec(kini) || [])[1] || 0), gl = ''; for (var i = 1; i <= Math.max(n, 10); i++) gl += tb('galeri_' + i, String(i));
  var m = Modal.buka({ judul: 'Foto ini untuk siapa?', kaki: false, isi: '<div class="fpp"><p class="kcl redup">Saat pelanggan memakai template, tempat ini diisi fotonya dari formulir.</p>' + dasar.map(function (k) { return '<div><b>' + esc(Templat.namaPeran(k, x.jenis)) + '</b><div class="pil">' + tb(k, 'Dengan latar') + tb(k + '_png', 'Tanpa latar') + '</div></div>'; }).join('') + '<div><b>Foto galeri ke-</b><div class="pil">' + gl + '</div></div><div><b>Hiasan</b><div class="pil">' + tb('', 'Bukan foto pelanggan') + '</div></div></div>',
    pasang: function (f, m) { f.addEventListener('click', function (e) { var b = e.target.closest('[data-fp]'); if (!b) return; var k = b.dataset.fp; m.tutup(true); if (k === kini) return; pasangPeran(h, k, z, x); }); } });
};
function pasangPeran(h, k, z, x) {
  var sah = function () { return E === x && (z ? St3 === z && z.b.hiasan.indexOf(h) > -1 : x.d.bagian.some(function (b) { return b.hiasan.indexOf(h) > -1; })); }; if (!sah()) return Promise.resolve();
  if (z) { henti3s(); catat3(); h = hs3() || h; } else catat(); var alat = ALAT; ALAT = 'hp';
  return (k ? jadiBingkai(h, /_png$/.test(k)) : Promise.resolve(true)).then(function (ok) { ALAT = alat; if (!ok || !sah()) return; if (k) h.fp = k; else delete h.fp; h.sg = E.id; if (z) { ulang3(); gambar3(); } else { E.kanan = tabHias(h.aset); gambarBagian(); gambarKiri(); gambarKanan(); berubah(); } toast(k ? 'Tempat ini untuk: ' + Templat.namaPeran(k, x.jenis) : 'Menjadi hiasan biasa'); }, function () { ALAT = alat; });
}

/* ---------- foto tanpa latar: dipastikan benar-benar transparan, lalu tepi kosongnya dipotong supaya pas di tempatnya */
function periksaPng(ref) {
  return Media.muat(ref).then(function (s) { return new Promise(function (ok, no) { var g = new Image(); g.onload = function () { ok(g); }; g.onerror = no; g.src = s; }); }).then(function (g) {
    var W = g.naturalWidth, H = g.naturalHeight, k = Math.min(1, 500 / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k)), c = document.createElement('canvas'), x, d, a = w, b = h, e = -1, f = -1, bening = 0, i, j, al; c.width = w; c.height = h; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0, w, h); d = x.getImageData(0, 0, w, h).data;
    for (i = 0; i < h; i++) for (j = 0; j < w; j++) { al = d[(i * w + j) * 4 + 3]; if (al < 20) bening++; else { if (j < a) a = j; if (j > e) e = j; if (i < b) b = i; if (i > f) f = i; } }
    if (bening < w * h * .02 || e < 0) return { ok: false, ref: ref }; a = Math.max(0, Math.floor((a - 1) / k)); b = Math.max(0, Math.floor((b - 1) / k)); e = Math.min(W, Math.ceil((e + 2) / k)); f = Math.min(H, Math.ceil((f + 2) / k)); if (e - a > W * .96 && f - b > H * .96) return { ok: true, ref: ref };
    c = document.createElement('canvas'); c.width = e - a; c.height = f - b; c.getContext('2d').drawImage(g, a, b, e - a, f - b, 0, 0, e - a, f - b); var jadi = function (m, q) { return new Promise(function (ok) { c.toBlob(ok, m, q); }); };
    return jadi('image/webp', .86).then(function (y) { return y && y.type === 'image/webp' ? { b: y, f: 'webp' } : jadi('image/png').then(function (p) { return { b: p, f: 'png' }; }); }).then(function (r) { return r.b && r.b.size < 1500000 ? Unggah.kirim({ blob: r.b, format: r.f, nama: 'Foto tanpa latar', gerak: false }, 'FOTO').then(function (q) { return { ok: true, ref: q.ref }; }) : { ok: true, ref: ref }; });
  });
}
/* memilih foto untuk sebuah kolom data. Kolom tanpa latar diperiksa dulu. Hasil: ref atau '' */
function pilihFotoData(k) {
  return pilihFoto('FOTO').then(function (r) {
    if (!r || !r.length) return ''; if (!/_png$/.test(k)) return r[0]; var t = toast('Memeriksa foto…');
    return periksaPng(r[0]).then(function (h) { t.remove(); if (h.ok) return h.ref; return new Promise(function (ok) { var pilih = 0; Modal.buka({ judul: 'Latar foto ini belum transparan', isi: '<p>Tempat ini untuk foto yang latarnya sudah dihapus (PNG transparan). Hapus dulu latarnya di HP atau aplikasi edit foto, lalu unggah lagi.</p>', kaki: '<button type="button" class="tb" data-tp>Tetap pakai</button><button type="button" class="tb u" data-ln>Pilih foto lain</button>', saatTutup: function () { if (!pilih) ok(''); }, pasang: function (f, m) { $('[data-tp]', f).onclick = function () { pilih = 1; m.tutup(true); ok(r[0]); }; $('[data-ln]', f).onclick = function () { pilih = 1; m.tutup(true); pilihFotoData(k).then(ok); }; } }); }); }, function () { t.remove(); return r[0]; });
  });
}
