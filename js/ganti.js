/* ganti.js — menu Ganti (v2.9.0): semua gambar dan tulisan template dalam satu daftar. Gambar baru otomatis dipaskan ke tempat gambar lama,
   dengan animasi, urutan, dan adegan yang sama. Juga: pilihan adegan di kanvas editor untuk halaman 3D. */

/* ---------- batas isi gambar yang terlihat (tepi transparan tidak dihitung) dan perbandingan tingginya */
var BATAS_GB = {};
function batasGambar(ref) {
  if (BATAS_GB[ref]) return BATAS_GB[ref]; var q = /^orn:([a-z-]+)$/.exec(ref || ''), penuh = function (r) { return { r: r || 1, b: [0, 0, 1, 1] }; }, u = Media.urai(ref);
  if (q) { var m = /viewBox="([^"]+)"/.exec(Ornamen.svg(q[1])), v = m ? m[1].split(/[\s,]+/).map(Number) : [0, 0, 1, 1]; return (BATAS_GB[ref] = Promise.resolve(penuh(v[3] / v[2]))); } if (!u || u.f === 'json') return Promise.resolve(null);
  return (BATAS_GB[ref] = Media.muat(ref).then(function (s) { return new Promise(function (ok, no) { var g = new Image(); g.onload = function () { ok(g); }; g.onerror = no; g.src = s; }); }).then(function (g) {
    var r = (g.naturalHeight || 1) / (g.naturalWidth || 1), w = 160, h = Math.max(1, Math.min(600, Math.round(w * r))), c = document.createElement('canvas'), x, d, a = w, b = h, e = -1, f = -1; if (u.f === 'jpg') return penuh(r); try { c.width = w; c.height = h; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0, w, h); d = x.getImageData(0, 0, w, h).data; } catch (z) { return penuh(r); }
    for (var i = 0; i < h; i++) for (var j = 0; j < w; j++) if (d[(i * w + j) * 4 + 3] > 20) { if (j < a) a = j; if (j > e) e = j; if (i < b) b = i; if (i > f) f = i; } return e < 0 ? penuh(r) : { r: r, b: [a / w, b / h, (e + 1) / w, (f + 1) / h] };
  }).catch(function () { delete BATAS_GB[ref]; return null; }));
}
/* menaruh gambar baru di tempat gambar lama. el = elemen lama, sh = tinggi halaman, W = lebarnya (px). Yang menempel ke tepi tetap menempel. */
function pasPengganti(h, el, W, sh, A, B) {
  if (!el || !el.offsetWidth) return; var R = el.offsetHeight / el.offsetWidth, w0 = h.lebar, t0 = w0 * R, H = sh / W * 100, y0 = h.dasar ? H - t0 - (h.y - 50) : h.y; A = A || { b: [0, 0, 1, 1] }; B = B || { r: R, b: [0, 0, 1, 1] }; var cermin = function (b) { return h.balik ? [1 - b[2], b[1], 1 - b[0], b[3]] : b; }, a = cermin(A.b), b = cermin(B.b), vw = w0 * (a[2] - a[0]), vh = t0 * (a[3] - a[1]), fw = b[2] - b[0], fh = (b[3] - b[1]) * B.r;
  var kiri = h.x + w0 * a[0], kanan = kiri + vw, atas = y0 + t0 * a[1], bawah = atas + vh, muat = Math.min(vw / fw, vh / fh), l = vw >= 94 && vh >= H * .9 ? Math.max(vw / fw, vh / fh) : Math.min(Math.sqrt(vw * vh / (fw * fh)), muat * 1.35); l = Math.max(2, Math.min(200, l)); var lw = l * fw, lh = l * fh, tegak = !(+h.rot);
  /* bagian sampul harus tetap bertemu dengan pasangannya: tinggi pintu/tirai dan lebar amplop mengikuti yang lama */
  var rl = (h.peran || {}).p || '', pt = /^(pintu|tirai)-(kiri|kanan)$/.exec(rl); if (pt || rl === 'tutup') { l = Math.max(2, Math.min(200, pt ? vh / fh : vw / fw)); lw = l * fw; lh = l * fh; var x0 = !pt ? kiri : pt[2] === 'kiri' ? kanan - lw : kiri; h.x = bulat(x0 - l * b[0]); var t2 = atas - l * B.r * b[1]; h.y = bulat(h.dasar ? H - t2 - l * B.r + 50 : t2); h.lebar = bulat(l); return; }
  var x = tegak && kanan > 93 && kiri > 20 ? kanan - lw : tegak && kiri < 7 && kanan < 80 ? kiri : (kiri + kanan - lw) / 2, y = tegak && bawah > H * .92 ? bawah - lh : tegak && atas < H * .06 ? atas : (atas + bawah - lh) / 2, ty = y - l * B.r * b[1];
  h.x = bulat(x - l * b[0]); h.y = bulat(h.dasar ? H - ty - l * B.r + 50 : ty); h.lebar = bulat(l); Object.keys(h.pr && typeof h.pr === 'object' ? h.pr : {}).forEach(function (k) { var p = h.pr[k]; if (p && p.lebar) { var n = p.lebar * l / w0; if (p.x !== undefined) p.x = bulat(p.x + (p.lebar - n) / 2); p.lebar = bulat(n); } });
}
/* satu gambar di beberapa tempat diganti sekaligus. L = [{b, h}] */
function gantiGambar(L, ref) {
  var x = E; if (!L.length || !x) return Promise.resolve(); return Promise.all([batasGambar(L[0].h.aset), batasGambar(ref)]).then(function (r) { if (E !== x) return; catat(); pasangGanti(L, ref, r[0], r[1]); selesaiGanti(L.map(function (o) { return o.b.id; })); toast(L.length > 1 ? 'Diganti di ' + L.length + ' tempat' : 'Gambar diganti', '', 'Urungkan', Aksi.edUndo); });
}
function pasangGanti(L, ref, A, B) {
  var alat = ALAT; ALAT = 'hp'; try { L.forEach(function (o) { var h = o.h, s = elBag(o.b.id), e = s && s.querySelector('.hs[data-h="' + h.id + '"]'); if (Bentuk.nama(h.aset)) { BingkaiFoto.lepas(h, E.d); h.bt = BingkaiFoto.pasang(h.bt || {}, ref); } else { if (e && Media.urai(h.aset) || /^orn:/.test(h.aset)) pasPengganti(h, e, s.clientWidth, s.clientHeight, A, B); h.aset = ref; delete h.warna; } h.sg = E.id; }); } finally { ALAT = alat; }
}
function selesaiGanti(ids) { ids.filter(function (i, n) { return ids.indexOf(i) === n; }).forEach(function (i) { gambarBagian(i); }); gambarKiri(); gambarKanan(); berubah(); }

/* ---------- pemilih gambar: unggah, gambar milik sendiri, atau elemen */
function pilihPengganti(judul, f) {
  pilihElemen(judul, f); var p = $$('.modal .pel').pop(); if (!p) return; var m = p.closest('.modal'), b = document.createElement('button'); b.type = 'button'; b.className = 'tb u gt-u'; b.innerHTML = ik('unggah') + 'Unggah dari HP atau laptop'; p.parentNode.insertBefore(b, p); b.addEventListener('click', function () { Unggah.langsung('GAMBAR').then(function (a) { if (!a.length) return; if (m.isConnected) { var t = $('[data-tutup],.tutup,[aria-label="Tutup"]', m); if (t) t.click(); } f(a[0].ref); }); }); b.focus({ preventScroll: true });
}

/* ---------- daftar yang bisa diganti */
function daftarGanti() {
  return E.d.bagian.map(function (b, i) {
    var o = { b: b, i: i, G: [], O: [], F: [], T: [] }, D = Templat.DEF[b.tipe], P = 'D.bagian.' + i; if (b.sembunyi) return o;
    b.hiasan.forEach(function (h, n) { if (h.aset === 'teks') return o.T.push({ p: P + '.hiasan.' + n + '.tk', h: h, l: h.slot || 'Tulisan' }); var L = /^orn:/.test(h.aset) && !h.slot ? o.O : o.G, s = L.filter(function (y) { return y.h.aset === h.aset && !Bentuk.nama(h.aset) && (y.h.slot || '') === (h.slot || ''); })[0]; if (s) s.n.push(h); else L.push({ h: h, n: [h] }); });
    D.isi.forEach(function (f) { var v = (b.isi || {})[f.k], p = P + '.isi.' + f.k; if (f.t === 'foto') { if (fotoDipakai(b)) o.F.push({ p: p, l: f.label }); } else if (f.t === 'fotoBanyak') o.F.push({ p: p, l: f.label, banyak: f.maks || 20 }); else if (f.t === 'item') { var q = (f.f || []).filter(function (y) { return y.t === 'foto'; })[0]; if (q) (Array.isArray(v) ? v : []).forEach(function (y, n) { o.F.push({ p: p + '.' + n + '.' + q.k, l: (f.satuan || 'foto').replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + (n + 1) }); }); } else if (/^(judul|teks|atas|sub|nama|catatan)$/.test(f.k) && String(v || '').trim()) o.T.push({ p: p, l: f.label }); });
    if ((b.latar || {}).jenis === 'gambar') o.F.push({ p: P + '.latar.aset', l: 'Latar', latar: 1 }); return o;
  });
}
function fotoDipakai(b) { return !/^(teks|tengah|kartu|garis|bebas|polos)$/.test(b.varian || '') || b.tipe === 'tokoh'; }
function gbAcuan(p) { var v = lihat(p), m = /^acara:(\w+)$/.exec(v || ''); return Array.isArray(v) ? v[0] : m ? E.d.acara[m[1]] : v; }
function kartuGanti(o, x) { var h = x.h, foto = Bentuk.nama(h.aset) && (h.bt || {}).foto, n = h.slot || namaHias(h.aset, h); return '<div class="gtk' + (h.slot ? ' slot' : '') + '"><button type="button" class="gtg" data-a="gtGanti" data-b="' + o.b.id + '" data-id="' + x.n.map(function (y) { return y.id; }).join(',') + '" aria-label="Ganti ' + esc(n) + '"><span class="gti">' + (foto ? '<img alt="" data-ref="' + esc(h.bt.foto) + '">' : gbrHias(h.aset, h.warna)) + '</span>' + (h.sg === E.id ? '<i class="gtc" title="Sudah diganti">' + ik('centang') + '</i>' : '') + '<b class="potong">' + esc(n) + '</b><small>' + (x.n.length > 1 ? 'Dipakai ' + x.n.length + ' kali' : '<i class="ket-x">Ketuk untuk ganti</i>') + '</small></button><button type="button" class="gtm' + (h.slot ? ' on' : '') + '" data-a="gtTandai" data-b="' + o.b.id + '" data-id="' + x.n.map(function (y) { return y.id; }).join(',') + '" aria-label="Tandai ' + esc(n) + '" title="Tandai dan beri nama">' + ik('edit') + '</button></div>'; }
function kartuFoto(x) { var r = gbAcuan(x.p); return '<div class="gtk"><button type="button" class="gtg" data-a="' + (x.banyak ? 'edFotoBanyak' : 'gtFoto') + '" data-p="' + x.p + '" data-m="' + (x.banyak || '') + '"><span class="gti">' + (Media.urai(r) ? '<img alt="" data-ref="' + esc(r) + '">' : ik('gambar')) + '</span><b class="potong">' + esc(x.l) + '</b><small>' + (x.banyak ? (lihat(x.p) || []).length + ' foto · tambah' : Media.urai(r) ? '<i class="ket-x">Ketuk untuk ganti</i>' : 'Belum ada foto') + '</small></button></div>'; }
function panelGanti() {
  var L = daftarGanti(), ada = 0, s = L.map(function (o) {
    var G = o.G.slice().sort(function (a, b) { return (b.h.slot ? 1 : 0) - (a.h.slot ? 1 : 0); }), n = G.length + o.F.length + o.T.length + o.O.length; if (!n) return ''; ada += n;
    return '<details class="itm gth" data-it="gt' + o.b.id + '"' + (o.b.id === E.b || G.length ? ' open' : '') + '><summary><span>' + Templat.DEF[o.b.tipe].label + '</span><small class="redup">' + (G.length + o.F.length ? (G.length + o.F.length) + ' gambar' : '') + (G.length + o.F.length && o.T.length ? ' · ' : '') + (o.T.length ? o.T.length + ' tulisan' : '') + '</small>' + ik('kanan') + '</summary><div class="tumpuk">' + (G.length + o.F.length ? '<div class="gtl">' + G.map(function (x) { return kartuGanti(o, x); }).join('') + o.F.map(kartuFoto).join('') + '</div>' : '') + o.T.map(function (x) { return '<div class="is gtt"><span class="lb">' + esc(x.l) + '</span>' + isianKetik(x.p, { area: 1, label: x.l }) + '</div>'; }).join('') + (o.O.length ? '<h3 class="gto">Hiasan bawaan</h3><div class="gtl kecil">' + o.O.map(function (x) { return kartuGanti(o, x); }).join('') + '</div>' : '') + '</div></details>';
  }).join('');
  return judulPanel('Ganti isi', 'Ketuk gambar untuk menggantinya. Ukuran, letak, dan animasinya mengikuti yang lama.') + '<button type="button" class="tb u" data-a="gtBanyak">' + ik('unggah') + 'Unggah beberapa gambar sekaligus</button>' + (E.tpl ? '' : '<button type="button" class="tb" data-a="edRel" data-t="data">' + ik('data') + 'Ganti nama, tanggal, dan tempat</button>') + (ada ? s : '<p class="redup" style="text-align:center">Belum ada gambar atau tulisan tambahan.</p>') + (E.tpl ? '<p class="catatan">Tekan pensil pada gambar untuk memberi nama, misalnya “Foto pengantin pria”. Pemakai template melihatnya di urutan pertama.</p>' : '');
}
/* tulisan di daftar ini tidak bergantung pada halaman yang sedang dipilih */
function pasangGantiTeks(w) {
  $$('.ktk[data-p^="D.bagian."]', w).forEach(function (e) {
    var p = e.dataset.p, m = /^D\.bagian\.(\d+)\.(hiasan)?/.exec(p), b = E.d.bagian[+m[1]], h = m[2] ? b.hiasan[+p.split('.')[4]] : null; e.__k = new Ketik(e, { baris: true, maks: 3000, kaya: !!h, ambil: function () { return h || { tk: lihat(p) }; }, selesai: function () { }, hias: function (s, g) { if (g.b) s.style.fontWeight = 700; if (g.i) s.style.fontStyle = 'italic'; },
      simpan: function (tk, tr) { if (!E || E.d.bagian.indexOf(b) < 0) return; catat(p); if (h) { h.tk = tk; if (tr) h.tr = tr; else delete h.tr; var a = elBag(b.id), y = a && a.querySelector('.hs[data-h="' + h.id + '"]'); if (y) E.S.gayaHiasan(y, h); } else { tulis(p, tk); gambarBagian(b.id); } berubah(); } });
    e.addEventListener('focus', function () { if (E.b !== b.id) { E.b = b.id; E.h = ''; E.k = null; tandaiKanvas(); } if (h) keAdegan(b, h); keKanvas(elBag(), false, true); });
  });
}
function hiasDari(b) { var g = bg(b.dataset.b), I = b.dataset.id.split(','); return g ? g.hiasan.filter(function (h) { return I.indexOf(h.id) > -1; }).map(function (h) { return { b: g, h: h }; }) : []; }
Aksi.gtGanti = function (b) { var L = hiasDari(b), h; if (!L.length) return; h = L[0].h; E.b = L[0].b.id; E.k = null; E.h = ''; keAdegan(L[0].b, h); tandaiKanvas(); keKanvas(elBag(), false, true); pilihPengganti('Ganti ' + (h.slot || namaHias(h.aset, h)), function (r) { if (E && bg(L[0].b.id)) gantiGambar(L, r); }); };
Aksi.gtFoto = function (b) { var p = alamatFoto(b.dataset.p), x = E; pilihFoto(/latar/.test(p) ? 'LATAR' : 'FOTO').then(function (h) { if (!h.length || E !== x) return; catat(); tulis(p, h[0]); gambarSemua(); berubah(); }); };
/* nama buatan sendiri (h.slot): dipakai di Lapisan, garis waktu, Studio 3D, dan menu Ganti. Nama berkas aslinya tidak berubah */
function isiNama(h, simpan) { var asli = namaHias(h.aset, Object.assign({}, h, { slot: '' })); Modal.buka({ judul: 'Ubah nama', tombol: 'Simpan', isi: '<p class="redup">Hanya Anda yang melihat nama ini, tamu tidak. Gambar bernama tampil paling depan di menu Ganti.</p>' + isian('nama', 'Nama', h.slot || '', { maks: 40, ph: 'mis. Pengantin pria', fokus: 1 }) + '<p class="kcl redup" style="overflow-wrap:anywhere">Nama asli: ' + esc(asli) + '. Kosongkan untuk memakainya lagi.</p>', kirim: function (d) { simpan(d.nama.trim()); return Promise.resolve(); } }); }
function pasangNama(h, n) { if (n) h.slot = n; else delete h.slot; }
Aksi.gtTandai = function (b) { var L = hiasDari(b), x = E; if (L.length) isiNama(L[0].h, function (n) { if (E !== x) return; catat(); L.forEach(function (o) { pasangNama(o.h, n); }); gambarKiri(); gambarKanan(); segarWaktu(); berubah(); }); };
Aksi.hsNama = function (b) { var g = bg(), x = E, h = g && g.hiasan.filter(function (y) { return y.id === b.dataset.id; })[0]; if (h) isiNama(h, function (n) { if (E !== x || g.hiasan.indexOf(h) < 0) return; catat(); pasangNama(h, n); gambarKiri(); gambarKanan(); segarWaktu(); berubah(); }); };
/* beberapa berkas mengisi gambar menurut urutan daftar; yang bernama didahulukan */
Aksi.gtBanyak = function () {
  var x = E, S = []; daftarGanti().forEach(function (o) { o.G.forEach(function (g) { S.push({ L: g.n.map(function (h) { return { b: o.b, h: h }; }), s: g.h.slot ? 0 : 1 }); }); }); if (!S.length) return toast('Belum ada gambar unggahan di template ini. Ketuk hiasannya satu per satu untuk mengganti.', 'salah'); S = S.map(function (y, i) { y.i = i; return y; }).sort(function (a, b) { return a.s - b.s || a.i - b.i; });
  Unggah.langsung('GAMBAR', true).then(function (a) { if (!a.length || E !== x) return; var n = Math.min(a.length, S.length); return Promise.all(S.slice(0, n).map(function (y, i) { return Promise.all([batasGambar(y.L[0].h.aset), batasGambar(a[i].ref)]); })).then(function (r) { if (E !== x) return; catat(); var id = []; r.forEach(function (q, i) { pasangGanti(S[i].L, a[i].ref, q[0], q[1]); S[i].L.forEach(function (o) { id.push(o.b.id); }); }); selesaiGanti(id); toast(n + ' gambar diganti menurut urutan daftar', '', 'Urungkan', Aksi.edUndo); }); });
};
/* dari kanvas: tombol Ganti di bilah alat, atau ketuk dua kali gambarnya */
Aksi.edGanti = function () { var h = hs(), b = bg(); if (!h || h.aset === 'teks') return; pilihPengganti('Ganti ' + (h.slot || namaHias(h.aset, h)), function (r) { if (E && b.hiasan.indexOf(h) > -1) gantiGambar([{ b: b, h: h }], r); }); };

/* ---------- kanvas editor per adegan: halaman 3D tidak lagi tampil bertumpuk */
function posisi3(b) { var k = b && b.kam; return k && k.on && Array.isArray(k.pos) && k.pos.length > 1 ? k.pos : null; }
function adeganEd(b) { var P = posisi3(b), v = (E.ad || {})[b.id]; return !P || v === '' ? null : P.filter(function (p) { return p.id === v; })[0] || P[0]; }
function diAdeganEd(h, p) { return !p || !Array.isArray(h.di) || !h.di.length || h.di.indexOf(p.id) > -1; }
function keAdegan(b, h) { var P = posisi3(b), p = P && adeganEd(b); if (!p || diAdeganEd(h, p)) return; var q = P.filter(function (y) { return h.di.indexOf(y.id) > -1; })[0]; if (q) { E.ad = E.ad || {}; E.ad[b.id] = q.id; } }
function saringAdegan() {
  if (!E || !E.doc) return; var st = E.doc.getElementById('ad3'), w = $('.adc'), b = bg(); if (!st) { st = E.doc.createElement('style'); st.id = 'ad3'; E.doc.head.appendChild(st); } if (b && E.h && hs()) keAdegan(b, hs());
  st.textContent = E.d.bagian.map(function (y) { var P = posisi3(y), p = P && adeganEd(y), S = '.bag[data-id="' + y.id + '"]:not(.jalan3)', k; if (!p) return ''; k = y.kam; var isi = k.akhir ? p === P[P.length - 1] : !Array.isArray(k.di) || !k.di.length || k.di.indexOf(p.id) > -1; return y.hiasan.filter(function (h) { return !diAdeganEd(h, p); }).map(function (h) { return S + ' .hs[data-h="' + h.id + '"]{visibility:hidden!important;pointer-events:none!important}'; }).join('') + (p.x || p.y ? S + '>.hz{translate:calc(var(--w)*' + -(+p.x || 0) / 100 + ') calc(var(--w)*' + -(+p.y || 0) / 100 + ')}' : '') + (isi ? '' : S + '>.isi{opacity:.16}'); }).join('\n');
  if (!w) return; var P = posisi3(b); w.hidden = !P; if (!P) return; var p = adeganEd(b); w.innerHTML = '<span>Adegan</span><div>' + P.map(function (y, i) { return '<button type="button" data-a="adPilih" data-id="' + y.id + '" class="' + (y === p ? 'on' : '') + '" aria-pressed="' + (y === p) + '" aria-label="Adegan ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '<button type="button" data-a="adPilih" data-id="" class="' + (p ? '' : 'on') + '">Semua</button></div>'; var on = $('.on', w), q = w.lastChild; if (on) q.scrollLeft = on.offsetLeft - q.clientWidth / 2;
}
Aksi.adPilih = function (t) { E.ad = E.ad || {}; E.ad[E.b] = t.dataset.id; if (E.h || E.k) pilihBagian(E.b); E.S.henti3(); tandaiKanvas(); };
