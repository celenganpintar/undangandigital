/* editor-muat.js — menu Desain → Layar loading. Hasilnya tampil langsung di atas kanvas selama panel ini terbuka. */
function panelMuat() {
  var m = (E.d.tema.muat && typeof E.d.tema.muat === 'object') ? E.d.tema.muat : {}, P = 'D.tema.muat.', W = E.d.tema.warna, g = m.g || 'segel';
  var s = '<div class="ep-kpl kr"><button type="button" class="tb i t" data-a="muKembali" aria-label="Kembali ke Desain">' + ik('kiri') + '</button><h2>Layar loading</h2></div>' + K.pil('Yang tampil saat undangan dimuat', P + 'on', [['', 'Bawaan'], [1, 'Buatan sendiri']], ''); if (!m.on) return s;
  s += '<button type="button" class="tb u" data-a="muCoba">' + ik('main') + 'Coba</button><h3>Gambar</h3>' + K.pil('Jenis', P + 'g', [['segel', 'Segel'], ['inisial', 'Inisial'], ['gambar', 'Gambar sendiri'], ['tanpa', 'Tanpa gambar']], 'segel') + (g === 'gambar' ? '<div class="baris"><button type="button" class="tb k" data-a="muElemen">' + ik('bunga') + 'Pilih elemen</button><button type="button" class="tb k" data-a="muUnggah">' + ik('unggah') + 'Unggah PNG/GIF</button></div>' + (m.gbr ? '' : '<p class="catatan">Belum ada gambar yang dipilih.</p>') : '') + (g === 'inisial' && !(U.muat(E.d) || {}).ini ? '<p class="catatan">Isi nama panggilan di menu <b>Data</b> dulu.</p>' : '');
  if (g !== 'tanpa') s += K.geser('Ukuran', P + 'uk', 40, 260, 2, 110) + K.pil('Gerakan', P + 'an', [['denyut', 'Berdenyut'], ['putar', 'Berputar'], ['melayang', 'Melayang'], ['ayun', 'Berayun'], ['diam', 'Diam']], 'denyut');
  s += '<h3>Tulisan</h3>' + K.teks('Tulisan', P + 'teks', { ph: 'Kosong = tanpa tulisan' }) + K.font('Font', P + 'f', true) + K.geser('Ukuran huruf', P + 'fuk', 12, 48, 1, 22) + '<h3>Tanda memuat</h3>' + K.pil('Bentuk', P + 'tanda', [['', 'Tanpa'], ['garis', 'Garis berjalan'], ['titik', 'Titik-titik'], ['lingkar', 'Lingkaran']], '') + '<h3>Warna & latar</h3>' + K.warna('Warna latar', P + 'lt', W.latar, true) + K.warna('Warna tulisan', P + 'w', W.utama, true) + K.foto('Foto latar', P + 'latarGbr') + (m.latarGbr ? K.geser('Gelapkan foto', P + 'gelap', 0, 90, 1, 30, '%') : '') + '<h3>Lama tampil</h3>' + K.geser('Paling singkat', P + 'd', 0, 8, .5, 1.5, 'detik') + '<p class="kcl redup">Internet lambat bisa membuatnya lebih lama.</p>'; return s;
}
Aksi.edMuat = function () { E.kiri = 'muat'; gambarKiri(); bukaPanel('kr'); }; Aksi.muKembali = function () { E.kiri = 'tema'; gambarKiri(); };
function muGambar(r) { catat(); E.d.tema.muat.gbr = r; berubah(); gambarKiri(); }
Aksi.muElemen = function () { var x = E; pilihElemen('Gambar loading', function (r) { if (E === x && E.d.tema.muat) muGambar(r); }); };
Aksi.muUnggah = function () { var x = E; unggahAset('ANIMASI').then(function (h) { if (h.length && E === x && E.d.tema.muat) muGambar(h[0].ref); }); };
Aksi.muCoba = function () { Aksi.edPratinjau({}); };
/* lapisan contoh di atas kanvas */
function tampilMuat() {
  if (!E || !E.doc || !E.w.LayarMuat) return; var o = E.kiri === 'muat' && E.sisi === 'kr' ? U.muat(E.d) : null, l = E.doc.getElementById('cobaMuat'), k = o ? JSON.stringify(o) : ''; if (!o) { if (l) l.remove(); return; } if (l && l.__k === k) return;
  if (!l) { l = E.doc.createElement('div'); l.id = 'cobaMuat'; l.style.cssText = 'position:fixed;left:-1px;right:-1px;top:0;height:min(100%,var(--lhe,670px));z-index:3000;display:grid;overflow:hidden'; E.doc.body.appendChild(l); } l.__k = k; E.w.LayarMuat.gambar(l, o).style.minHeight = '100%';
}
