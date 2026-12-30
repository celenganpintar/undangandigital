/* editor-gerak.js — tambahan editor: teks bebas, isi bawaan yang bisa dipindah, garis waktu keyframe, jalur gambar tangan, animasi keluar, dan latar video.
   P = alamat nilai yang sedang diubah: 'H' (hiasan/teks bebas terpilih) atau 'T' (isi bawaan terpilih). */
var MODE_GERAK = [['', 'Sekali'], ['ulang', 'Ulang terus'], ['bolak', 'Bolak-balik'], ['gulir', 'Ikut guliran']];
var LAJU_GERAK = [['halus', 'Halus'], ['rata', 'Rata'], ['pelan', 'Melambat'], ['cepat', 'Makin cepat'], ['pantul', 'Memantul'], ['lenting', 'Melenting']];
var MASUK_TEKS = [['tx-kata', 'Per kata'], ['tx-huruf', 'Per huruf'], ['tx-baris', 'Per baris'], ['tx-tulis', 'Seperti ditulis']];
var NAMA_BLOK = [[/^kpl|^jd/, 'Judul'], [/^tgl/, 'Tanggal'], [/^kecil|^txkecil/, 'Teks kecil'], [/^txtgl/, 'Tanggal'], [/^sapa/, 'Nama tamu'], [/^tbbuka/, 'Tombol buka'], [/^cat/, 'Catatan'], [/^amp/, 'Amplop'], [/^wf|^ft|^sbk/, 'Foto'], [/^htg/, 'Hitung mundur'], [/^gal/, 'Galeri'], [/^grs/, 'Daftar'], [/^dlok/, 'Lokasi'], [/^ak/, 'Tombol'], [/^txsumber/, 'Sumber'], [/^tx/, 'Teks'], [/^dan/, 'Tanda &'], [/^dc/, 'Warna'], [/^lbr/, 'Kalender'], [/^frm/, 'Formulir'], [/^rek/, 'Rekening'], [/^ucp|^ucl/, 'Ucapan']];
function namaBlok(k) { var q = String(k).split('_').pop(); for (var i = 0; i < NAMA_BLOK.length; i++) if (NAMA_BLOK[i][0].test(q)) return NAMA_BLOK[i][1]; return 'Isi bagian'; }
/* tulisan asal sebuah blok, agar bisa langsung disunting dari panel yang sama */
function isianBlok(b, k) { var D = Templat.DEF[b.tipe].isi, c = /^kpl|^jd/.test(k) ? 'judul' : /^kecil|^txkecil/.test(k) ? 'atas' : /^tgl/.test(k) ? 'tanggal' : /^txtgl/.test(k) ? 'sub' : /^cat/.test(k) ? 'catatan' : /^tbbuka/.test(k) ? 'tombol' : /^sapa/.test(k) ? 'sapa' : /^txsumber/.test(k) ? 'sumber' : /^tx/.test(k) ? 'teks' : ''; if (b.tipe === 'penutup' && /^jdnama/.test(k)) c = 'nama'; return c && D.filter(function (f) { return f.k === c; })[0]; }

function blokKini() { return E && !E.h && E.k && E.k.b === E.b && E.S && E.S.elBlok(E.b, E.k.k) ? E.k.k : ''; }
function elBlok() { var k = blokKini(); return k ? E.S.elBlok(E.b, k) : null; }
function nilaiBlok() { var b = bg(), k = E.k && E.k.k; return (b && b.blok && b.blok[k]) || {}; }
function buatBlok() { var b = bg(), k = E.k.k; if (!b.blok || typeof b.blok !== 'object') b.blok = {}; if (!b.blok[k]) b.blok[k] = {}; bungkusBlok(b.blok[k]); var e = elBlok(); if (e) e.__h = b.blok[k]; return b.blok[k]; }
function pilihBlok(k, bid) { if (bid) E.b = bid; E.h = ''; E.k = { b: E.b, k: k }; if (E.kanan !== 'gerak' && E.kanan !== 'jalur') E.kanan = 'posisi'; tandaiKanvas(); gambarKiri(); gambarKanan(); pakaiRol(); }
/* unsur terpilih, apa pun jenisnya */
function unsur() { return E.h ? { P: 'H', e: elHs(), o: hs() } : blokKini() ? { P: 'T', e: elBlok(), o: nilaiBlok() } : null; }
function modeJalur() { return !!(E && E.kanan === 'jalur' && (E.h || blokKini())); }

/* isi yang tersentuh di titik (x,y); tulisan dihitung dari hurufnya, bukan dari kotaknya yang selebar layar */
function blokDi(sec, x, y) {
  var p = null, l = 1e9; Array.from(sec.querySelectorAll('[data-k]')).forEach(function (e) {
    var r = e.getBoundingClientRect(), kena = false; if (e.querySelector('img,svg,button,input,textarea,.ft') || /ft|amp|htg|dc/.test(e.className)) kena = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; else { var g = sec.ownerDocument.createRange(); g.selectNodeContents(e); kena = Array.from(g.getClientRects()).some(function (q) { return x >= q.left - 6 && x <= q.right + 6 && y >= q.top - 5 && y <= q.bottom + 5; }); }
    if (kena && r.width * r.height < l) { l = r.width * r.height; p = e.dataset.k; }
  }); return p;
}
function kotakAsal(e) { var s = e.closest('.bag'), x = 0, y = 0, n = e; while (n && n !== s) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x, y: y, w: e.offsetWidth, h: e.offsetHeight, s: s }; }
/* kotak yang pas dengan hurufnya (bukan selebar layar), diukur tanpa geseran/putaran */
function kotakTinta(e) {
  var k = kotakAsal(e), s = e.style, b = [s.translate, s.scale, s.rotate], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, r = k.s.getBoundingClientRect(); if (!e.querySelector('img,svg,button,input,textarea,.ft,video') && !/ft|amp|htg|dc/.test(e.className) && !s.background) {
    s.translate = s.scale = s.rotate = 'none'; var g = e.ownerDocument.createRange(); g.selectNodeContents(e); Array.from(g.getClientRects()).forEach(function (q) { if (q.width < 1) return; x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom); }); s.translate = b[0]; s.scale = b[1]; s.rotate = b[2];
    if (x1 > x0) { var n = { x: x0 - r.left - 6, y: y0 - r.top - 4, w: x1 - x0 + 12, h: y1 - y0 + 8 }; n.ox = k.x + k.w / 2 - n.x; n.oy = k.y + k.h / 2 - n.y; return n; }
  } k.ox = k.w / 2; k.oy = k.h / 2; return k;
}
/* bingkai pilihan untuk isi bawaan */
function tandaiBlokKanvas() {
  if (!E.doc) return; Array.from(E.doc.querySelectorAll('.bk,.jls')).forEach(function (x) { x.remove(); }); var e = elBlok(); if (e) { var f = E.doc.createElement('div'); f.className = 'bk'; ['a', 'b', 'c', 'd', 'p'].forEach(function (k) { var i = E.doc.createElement('i'); i.className = 'hd ' + k; i.dataset.hd = k; f.appendChild(i); }); e.closest('.bag').appendChild(f); posisiBk(); } sikapKini();
}
function posisiBk() { var e = elBlok(), f = E.doc && E.doc.querySelector('.bk'); if (!e || !f) return; var k = kotakTinta(e), s = f.style; s.transformOrigin = k.ox + 'px ' + k.oy + 'px'; s.left = k.x + 'px'; s.top = k.y + 'px'; s.width = k.w + 'px'; s.height = k.h + 'px'; s.translate = e.style.translate; s.scale = e.style.scale; s.rotate = e.style.rotate; }
/* di tab Gerak, kanvas menampilkan unsur pada detik yang dipilih di garis waktu */
function sikapKini() {
  if (!E || !E.S) return; tandaiPoros(); Array.from(E.doc.querySelectorAll('.jls')).forEach(function (x) { x.remove(); }); var u = unsur(), l = E.sikap; if (l && l.isConnected && (!u || l !== u.e || !modeJalur())) { E.S.lepasSikap(l); E.sikap = null; }
  if (!modeJalur() || !u || !u.e) return posisiBk(); E.sikap = u.e; if (Gerak.titik(u.o.kf).length) E.S.sikap(u.e, (E.tl || {}).t || 0); else E.S.lepasSikap(u.e); posisiBk();
  var T = Gerak.tabel(u.o.jl); if (T) { var c = pusatAsal(u), W = u.e.closest('.und').clientWidth / 100 * Gerak.angka(u.o.jl.u, .1, 5, 1), n = 'http://www.w3.org/2000/svg', s = E.doc.createElementNS(n, 'svg'), p = E.doc.createElementNS(n, 'path'), t = E.doc.createElementNS(n, 'circle'); s.setAttribute('class', 'jls'); s.style.left = c.x + 'px'; s.style.top = c.y + 'px'; p.setAttribute('d', T.L.map(function (q, i) { return (i ? 'L' : 'M') + (q[0] * W).toFixed(1) + ' ' + (q[1] * W).toFixed(1); }).join('')); t.setAttribute('cx', T.L[0][0] * W); t.setAttribute('cy', T.L[0][1] * W); t.setAttribute('r', 5); s.appendChild(p); s.appendChild(t); u.e.closest('.bag').appendChild(s); }
}
function pusatAsal(u) { var k = kotakAsal(u.e), W = u.e.closest('.und').clientWidth / 100, x = k.x + k.w / 2, y = k.y + k.h / 2; if (u.P === 'T') { x += Gerak.angka(u.o.x, -400, 400, 0) * W; y += Gerak.angka(u.o.y, -900, 900, 0) * W; } return { x: x, y: y, s: k.s }; }

/* ---------- menggeser, membesarkan, memutar: isi bawaan (tempat asal) atau titik keyframe di detik ini */
var GS = null;
function titikDi(o, t, buat) { var a = o.kf && Array.isArray(o.kf.t) ? o.kf.t : null, f = a && a.filter(function (x) { return x && Math.abs(x.t - t) < .04; })[0]; if (f || !buat) return f; if (!o.kf || typeof o.kf !== 'object') o.kf = { d: 4, l: '' }; if (!Array.isArray(o.kf.t)) o.kf.t = []; if (!o.kf.t.length && t > .04) o.kf.t.push({ t: 0, x: 0, y: 0, s: 1, r: 0, o: 1, e: 'halus' }); var v = Gerak.nilaiKf(o.kf, t); f = { t: bulat(t), x: bulat(v.x), y: bulat(v.y), s: bulat(v.s), r: bulat(v.r), o: bulat(v.o), e: 'halus' }; o.kf.t.push(f); o.kf.t.sort(function (x, y) { return x.t - y.t; }); return f; }
function gerakMulai(e, x) {
  var bk = e.target.closest('.bk'), a = e.target.closest('.hs'), kf = modeJalur(); if (!bk && !(a && kf && a.dataset.h === E.h)) return false; if (GS && !GS.jari[e.pointerId]) { GS.jari[e.pointerId] = [e.clientX, e.clientY]; return gerakAcuan(); }
  if (!bk && hs().kunci) return true; x.S.henti3(); var u = unsur(); if (!u || !u.e) return false; var r = u.e.getBoundingClientRect(), t = (E.tl || {}).t || 0; GS = { u: u, kf: kf, t: t, W: u.e.closest('.und').clientWidth, cx: r.left + r.width / 2, cy: r.top + r.height / 2, hd: e.target.dataset.hd || '', jari: {}, gerak: false }; GS.jari[e.pointerId] = [e.clientX, e.clientY]; gerakAcuan(); try { (bk || a).setPointerCapture(e.pointerId); } catch (z) { } e.preventDefault(); return true;
}
function gerakAcuan() { var o = GS.u.P === 'T' ? nilaiBlok() : hs(), v = GS.kf ? Gerak.nilaiKf(o.kf, GS.t) : o; GS.v = { x: Gerak.angka(v.x, -400, 400, 0), y: Gerak.angka(v.y, -900, 900, 0), s: Gerak.angka(v.s, .05, 8, 1), r: Gerak.angka(v.r, -3600, 3600, 0) }; GS.j0 = {}; Object.keys(GS.jari).forEach(function (k) { GS.j0[k] = GS.jari[k].slice(); }); return true; }
function gerakGeser(e) {
  if (!GS || !GS.jari[e.pointerId]) return false; GS.jari[e.pointerId] = [e.clientX, e.clientY]; var n = Object.keys(GS.jari), a = GS.j0[e.pointerId], dx = e.clientX - a[0], dy = e.clientY - a[1], v = GS.v, B = function (q, l, h) { return Math.max(l, Math.min(h, q)); }; if (!GS.gerak && n.length < 2 && Math.hypot(dx, dy) < 3) return true;
  if (!GS.gerak) { GS.gerak = true; catat(); } var o = GS.u.P === 'T' ? buatBlok() : hs(), f = GS.kf ? titikDi(o, GS.t, true) : o, lo = GS.kf ? .05 : .2, hi = GS.kf ? 8 : 5;
  if (n.length === 2) { var p = GS.jari[n[0]], q = GS.jari[n[1]], p0 = GS.j0[n[0]], q0 = GS.j0[n[1]]; f.s = bulat(B(v.s * Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(8, Math.hypot(p0[0] - q0[0], p0[1] - q0[1])), lo, hi)); f.r = Math.round(v.r + (Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.atan2(q0[1] - p0[1], q0[0] - p0[0])) * 180 / Math.PI); }
  else if (GS.hd === 'p') { var s = v.r + (Math.atan2(e.clientY - GS.cy, e.clientX - GS.cx) - Math.atan2(a[1] - GS.cy, a[0] - GS.cx)) * 180 / Math.PI, m = Math.round(s / 45) * 45; f.r = Math.abs(s - m) < 4 ? m : Math.round(s); }
  else if (GS.hd) f.s = bulat(B(v.s * Math.hypot(e.clientX - GS.cx, e.clientY - GS.cy) / Math.max(8, Math.hypot(a[0] - GS.cx, a[1] - GS.cy)), lo, hi));
  else { var j = { dx: dx, dy: dy }; if (!GS.kf) { if (!GS.J) GS.J = siapJepret(E.doc.querySelector('.bk')); if (e.altKey) hapusBantu(); else j = jepret(GS.J, dx, dy, e.pointerType === 'mouse' ? 4 : 6); } f.x = bulat(v.x + j.dx / GS.W * 100); f.y = bulat(v.y + j.dy / GS.W * 100); }
  if (GS.kf) E.S.sikap(GS.u.e, GS.t); else E.S.gayaBlok(GS.u.e, o); posisiBk(); return true;
}
function gerakLepas(e, x) { if (!GS || !GS.jari[e.pointerId]) return false; delete GS.jari[e.pointerId]; GS.J = null; if (Object.keys(GS.jari).length) return gerakAcuan(); var g = GS; GS = null; hapusBantu(); if (g.gerak) { x.baruGeser = e.pointerType === 'mouse'; setTimeout(function () { x.baruGeser = false; }, 60); berubah(); gambarKanan(); } return true; }

/* ---------- panel */
function panelLatarTeks(P, o) { return '<h3>Latar tulisan</h3>' + K.warna('Warna latar', P + '.lt', '#FFFFFF', true) + (warnaAman(o.lt) ? K.geser('Kejelasan latar', P + '.lo', 5, 100, 1, 85, '%') + K.geser('Sudut membulat', P + '.sudut', 0, 60, 1, 10) + K.geser('Jarak tepi', P + '.pad', 0, 60, 1, 12) : ''); }
function panelTeks(h) {
  var c = h.ts || {};
  return K.teks('Tulisan', 'H.tk', { area: 2 }) + K.font('Font', 'H.ts.f', true) + alatTulisan('H.ts') + K.warna('Warna', 'H.ts.w', E.d.tema.warna.utama, true) + K.geser('Ukuran', 'H.ts.uk', 1.5, 40, .1, 7) + isianSpasi('H.ts', { jarak: 0, baris: 1.25 }) + panelEfek('H.ts', c) + K.geser('Lengkung', 'H.ts.lk', -100, 100, 1, 0) + lanjut('Latar & garis tepi', panelLatarTeks('H.ts', c) + (warnaAman(c.lt) ? K.cek('Latar selebar kotak teks', 'H.ts.penuh') : '') + '<h3>Garis tepi huruf</h3>' + K.warna('Warna garis', 'H.ts.gw', '#FFFFFF', true) + (warnaAman(c.gw) ? K.geser('Tebal garis', 'H.ts.gt', 0, 6, .1, 0) : ''));
}
function tombolPeran(h) { return bisaPeran(h) ? '<button type="button" class="tb k fpt' + (h.fp ? ' on' : '') + '" data-a="fpBuka">' + ik('orang') + '<span>Foto ini untuk: <b>' + esc(h.fp ? Templat.namaPeran(h.fp, E.jenis) : 'hiasan biasa') + '</b></span></button>' : ''; }
/* elemen bentuk: isi foto atau warna, jenis bentuk, garis tepi, dan bayangan */
function panelBentuk(h) {
  var c = h.bt || {}, d = Bentuk.daftar[Bentuk.nama(h.aset)], f = Media.urai(BingkaiFoto.tampil(h, E.d).bt ? BingkaiFoto.tampil(h, E.d).bt.foto : '');
  return tombolPeran(h) + '<div class="baris"><button type="button" class="tb k u" data-a="' + (f ? 'bfAtur' : 'bfGanti') + '">' + ik('foto') + (f ? 'Atur foto di dalam kotak' : 'Isi foto') + '</button>' + (f ? '<button type="button" class="tb k" data-a="bfGanti">Ganti foto</button><button type="button" class="tb k t" data-a="bfKosong">Kosongkan</button>' : '') + '</div>'
    + K.cek('Bingkai tak terlihat (hanya fotonya)', 'H.bt.tak') + '<button type="button" class="tb k" data-a="hsKunci" data-id="' + h.id + '">' + ik('kunci') + 'Kunci letak bingkai</button>'
    + '<h3>Bentuk</h3><div class="orn">' + Object.keys(Bentuk.daftar).map(function (k) { var x = Bentuk.daftar[k], on = 'btk:' + k === h.aset; return '<button type="button" data-a="btGanti" data-k="' + k + '" aria-pressed="' + on + '" aria-label="' + x.label + '" title="' + x.label + '"' + (on ? ' style="outline:3px solid var(--biru)"' : '') + '>' + Bentuk.ikon(k) + '</button>'; }).join('') + '</div>' + K.geser('Ukuran', 'H.lebar', 1, 200, 1, 30, '%') + K.geser('Tinggi (% lebar)', ALAT === 'hp' ? 'H.bt.t' : 'H.rentang', 2, 2000, 1, c.t || d.t, '%') + panelRasio(h) + (d.sudut !== undefined ? K.geser('Sudut membulat', 'H.bt.sudut', 0, 50, 1, d.sudut, '%') : '')
    + '<h3>Warna isi</h3>' + K.warna(f ? 'Warna di belakang foto' : 'Warna', 'H.bt.w', E.d.tema.warna.aksen, true) + K.cek('Tanpa warna isi', 'H.bt.kosong') + '<h3>Garis tepi</h3>' + K.geser('Tebal garis', 'H.bt.g', 0, 24, .5, 0) + K.warna('Warna garis', 'H.bt.gw', E.d.tema.warna.aksen, true) + K.pil('Bayangan', 'H.bt.byg', [['', 'Tanpa'], ['halus', 'Halus'], ['kuat', 'Kuat']], '');
}
/* bingkai foto: ganti dan atur foto tetap bisa walaupun letaknya dikunci */
function ubahBingkai(h, f) { if (!E || !E.d.bagian.some(function (b) { return b.hiasan.indexOf(h) > -1; })) return; catat(); h.bt = h.bt || {}; f(h); h.sg = E.id; gambarBagian(); gambarKiri(); gambarKanan(); berubah(); }
Aksi.bfGanti = function () { var h = hs(); if (!BingkaiFoto.ada(h)) return; BingkaiFoto.pilih((h.bt || {}).foto ? 'Ganti foto' : 'Isi foto').then(function (r) { ubahBingkai(h, function () { BingkaiFoto.lepas(h, E.d); BingkaiFoto.pasang(h.bt, r); }); }); };
Aksi.bfAtur = function () { var h = hs(); if (!BingkaiFoto.ada(h)) return; var a = BingkaiFoto.tampil(h, E.d); BingkaiFoto.atur(a, function (bt) { ubahBingkai(h, function () { if (a !== h) { if (bt.foto !== a.bt.foto) BingkaiFoto.lepas(h, E.d); else bt.utk = bt.foto; } h.bt = bt; }); }); };
Aksi.bfKosong = function () { var h = hs(); if (BingkaiFoto.ada(h)) ubahBingkai(h, function () { BingkaiFoto.pasang(h.bt, ''); delete h.bt.foto; }); };
Aksi.btGanti = function (b) { var h = hs(); if (!h) return; catat(); h.aset = 'btk:' + b.dataset.k; if (h.bt) { delete h.bt.t; delete h.bt.sudut; } gambarBagian(); gambarKiri(); gambarKanan(); berubah(); };
function panelKeluar(P, o) { var k = o.keluar || {}; return '<h3>Animasi keluar</h3>' + K.pil('Gerakan', P + '.keluar.p', Gerak.KELUAR, '') + (k.p ? K.pil('Kapan keluar', P + '.keluar.w', [['', 'Saat digulir pergi'], ['waktu', 'Setelah beberapa detik']], '') + (k.w === 'waktu' ? K.geser('Keluar pada detik ke', P + '.keluar.t', 1, 60, .5, 6) : '') + K.geser('Durasi keluar', P + '.keluar.d', .2, 6, .1, 1, 'detik') + K.geser('Kekuatan', P + '.keluar.k', .2, 2, .1, 1) + '<button type="button" class="tb k" data-a="gkPutar">' + ik('main') + 'Lihat</button>' : ''); }
function panelBlok(b, k) {
  var u = Undangan2(), o = nilaiBlok(), t = E.kanan === 'gerak' ? 'gerak' : E.kanan === 'jalur' ? 'jalur' : E.kanan === 'foto' && adaFoto() ? 'foto' : E.kanan === 'detail' && komAda(elBlok()).length ? 'detail' : 'posisi', f = isianBlok(b, k), foto = /^(wf|ft|sbk|amp)/.test(k.split('_').pop());
  var s = kepalaPanel(namaBlok(k)) + '<div class="ep-tab">' + (komAda(elBlok()).length ? [['detail', 'Detail']] : []).concat([['posisi', foto || !teksBlok(k) ? 'Posisi' : 'Tulisan']], adaFoto() ? [['foto', 'Filter']] : [], [['gerak', 'Animasi']]).map(function (x) { return '<button data-a="edKanan" data-t="' + x[0] + '" class="' + (x[0] === t || (x[0] === 'gerak' && t === 'jalur') ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="ep-isi">' + (/^(gerak|jalur)$/.test(t) ? subTab([['gerak', 'Masuk & gerak'], ['jalur', 'Jalur bebas']], t) : '');
  if (t === 'detail') return s + panelDetail(elBlok()); if (t === 'foto') return s + panelFilter('T'); if (t === 'posisi') s += tombolAlat() + (f ? K.teks(f.label, 'B.isi.' + f.k, { area: f.t === 'paragraf' ? 4 : 0 }) + ketData(lihat('B.isi.' + f.k)) : '') + (foto ? tombolRata() : K.font('Font', 'T.f', true) + alatTulisan('T') + K.warna('Warna', 'T.w', E.d.tema.warna.utama, true)) + (k.indexOf('tbbuka') === 0 ? '' : K.geser('Opasitas', 'T.op', 0, 100, 1, 100, '%')) + K.geser('Ukuran', 'T.s', .2, 5, .05, 1, 'kali') + (foto ? '' : isianSpasi('T', (gayaTulisan() || { g: { jarak: 0, baris: 1.25 } }).g)) + (teksBlok(k) ? panelEfek('T', o) : '') + K.geser('Putar', 'T.r', -180, 180, 1, 0, '°') + tombolLapis() + K.cek('Sembunyikan dari tamu', 'T.sembunyi') + lanjut(foto ? 'Posisi tepat' : 'Latar & posisi', (foto ? '' : panelLatarTeks('T', o)) + '<h3>Posisi</h3>' + K.geser('Kiri – kanan', 'T.x', -100, 100, .5, 0) + K.geser('Atas – bawah', 'T.y', -200, 200, .5, 0) + K.geser('Lebar', 'T.lb', 20, 100, 1, 100, '%')) + '<button type="button" class="tb k t" data-a="blAsal">' + ik('undo') + 'Seperti semula</button>';
  else if (t === 'gerak') s += '<h3>Animasi saat muncul</h3>' + K.pil('Gerakan', 'T.masuk.p', [['', 'Otomatis']].concat(u.MASUK.slice(1), foto ? [] : MASUK_TEKS), '') + (b.tipe !== 'sampul' && (o.masuk || {}).p ? K.pil('Kapan masuk','T.masuk.w',[['','Saat terlihat'],['gulir','Mengikuti guliran']],'') : '') +
    ((o.masuk || {}).w === 'gulir' ? K.geser('Mulai masuk','T.masuk.ga',0,90,5,0,'% guliran') + K.geser('Selesai masuk','T.masuk.gb',10,100,5,100,'% guliran') : K.geser('Muncul setelah', 'T.masuk.j', 0, 20, .1, 0, 'detik')) + K.geser('Durasi', 'T.masuk.d', .2, 6, .1, 1, 'detik') + ((o.masuk || {}).p ? K.geser('Kekuatan', 'T.masuk.k', .2, 2, .1, 1) + K.cek('Ulangi setiap kali terlihat', 'T.masuk.ulang') : '') + '<button type="button" class="tb k" data-a="edCoba">' + ik('main') + 'Coba animasinya</button><button type="button" class="tb k" data-a="gwBuka">' + ik('jam') + 'Atur urutan di garis waktu</button>' + '<h3>Gerakan terus-menerus</h3>' + K.pil('Gerakan', 'T.ulang.p', u.ULANG, '') + ((o.ulang || {}).p ? K.geser('Lama satu putaran', 'T.ulang.d', 1, 60, 1, 6, 'detik') : '') + lanjut('Animasi keluar', panelKeluar('T', o));
  else s += panelGerak('T', o); return s;
}
function panelGerak(P, o) {
  var c = o.kf || {}, a = Gerak.titik(c), d = Gerak.angka(c.d, .2, 60, 4), t = E.tl && E.tl.t <= d ? E.tl.t : 0, i = -1, j = o.jl || {}, jl = Gerak.tabel(o.jl); E.tl = { t: t, d: d }; (c.t || []).forEach(function (f, n) { if (f && Math.abs(f.t - t) < .04) i = n; });
  var s = '<h3>Garis waktu</h3><p class="kcl redup">' + 'Pilih detik, lalu geser unsurnya di kanvas.' + '</p><div class="tl"><div class="tl-r">' + (c.t || []).map(function (f, n) { return '<button type="button" class="tl-k' + (n === i ? ' on' : '') + '" style="left:' + f.t / d * 100 + '%" data-a="tlPilih" data-i="' + n + '" aria-label="Titik ' + (n + 1) + ', detik ' + f.t + '"></button>'; }).join('') + '</div><input type="range" id="tlr" min="0" max="' + d + '" step=".05" value="' + t + '" aria-label="Detik di garis waktu"><output id="tlo">' + t.toFixed(1) + ' dtk</output></div><div class="baris"><button type="button" class="tb k" data-a="tlTambah"' + (i > -1 ? ' disabled' : '') + '>' + ik('tambah') + 'Titik di sini</button><button type="button" class="tb k u" data-a="gkPutar"' + (a.length > 1 || jl ? '' : ' disabled') + '>' + ik('main') + 'Putar</button>' + (i > -1 ? '<button type="button" class="tb k t bahaya" data-a="tlHapus" data-i="' + i + '">Hapus titik</button>' : '') + '</div>';
  if (i > -1) { var p = P + '.kf.t.' + i + '.'; s += '<div class="tumpuk kotak-t" style="gap:10px"><b class="kcl">Titik ' + (i + 1) + ' dari ' + a.length + '</b>' + K.geser('Kiri – kanan', p + 'x', -150, 150, .5, 0) + K.geser('Atas – bawah', p + 'y', -250, 250, .5, 0) + K.geser('Zoom', p + 's', .05, 5, .05, 1, 'kali') + K.geser('Putar', p + 'r', -720, 720, 1, 0, '°') + K.geser('Kejelasan', p + 'o', 0, 1, .05, 1) + (i ? K.pil('Laju menuju titik ini', p + 'e', LAJU_GERAK, 'halus') : '') + '</div>'; }
  if (a.length) s += K.geser('Lama seluruh gerakan', P + '.kf.d', .5, 30, .5, 4, 'detik') + K.geser('Mulai setelah', P + '.kf.j', 0, 20, .1, 0, 'detik') + K.pil('Putaran', P + '.kf.l', MODE_GERAK, '') + '<button type="button" class="tb k t bahaya" data-a="tlBersih">Hapus semua titik</button>';
  s += '<h3>Jalur gerak</h3><button type="button" class="tb u" data-a="jlGambar">' + ik('edit') + (jl ? 'Gambar ulang jalur' : 'Gambar jalur sendiri') + '</button><div class="cps">' + [['lingkaran', 'Lingkaran'], ['delapan', 'Angka 8'], ['gelombang', 'Gelombang'], ['lengkung', 'Lengkung'], ['jatuh', 'Jatuh melayang']].map(function (x) { return '<button type="button" data-a="jlBentuk" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
  if (jl) s += K.geser('Waktu tempuh', P + '.jl.d', .5, 60, .5, 6, 'detik') + K.pil('Laju', P + '.jl.e', LAJU_GERAK, 'rata') + K.pil('Putaran', P + '.jl.l', MODE_GERAK, '') + K.geser('Mulai setelah', P + '.jl.j', 0, 20, .1, 0, 'detik') + K.geser('Besar jalur', P + '.jl.u', .1, 4, .05, 1, 'kali') + K.cek('Arah dibalik', P + '.jl.balik') + K.cek('Menghadap arah jalan', P + '.jl.ikut') + '<button type="button" class="tb k t bahaya" data-a="jlHapus">Hapus jalur</button>'; return s;
}

/* poros goyang: titik diam di gambar, bisa ditarik di kanvas */
var POROS = [['20,20', 'Kiri atas'], ['50,0', 'Atas'], ['100,0', 'Kanan atas'], ['0,50', 'Kiri'], ['50,50', 'Tengah'], ['100,50', 'Kanan'], ['0,100', 'Kiri bawah'], ['50,100', 'Bawah'], ['100,100', 'Kanan bawah']];
function porosKini(u) { var d = u.p === 'ayun' ? 20 : 50; return [u.px === undefined ? d : u.px, u.py === undefined ? d : u.py]; }
function panelPoros(h) { var u = h.ulang || {}; if (!u.p) return ''; var q = porosKini(u).join(','); return K.geser(u.p === 'ayun' ? 'Kuat goyangan' : 'Kekuatan', 'H.ulang.k', .1, 10, .1, 1, 'kali') + (/^(ayun|putar|denyut)$/.test(u.p) ? K.is('Poros', '<div class="cps">' + POROS.map(function (x) { return '<button type="button" class="' + (x[0] === q ? 'on' : '') + '" data-a="porosPilih" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>', '', 'Atau tarik titik kuning di kanvas.') : ''); }
Aksi.porosPilih = function (b) { var q = b.dataset.k.split(','); catat(); var h = hs(); h.ulang.px = +q[0]; h.ulang.py = +q[1]; E.S.gayaPoros(elHs()); berubah(); gambarKanan(); };
function tandaiPoros() {
  if (!E.doc) return; Array.from(E.doc.querySelectorAll('.prs')).forEach(function (x) { x.remove(); }); var h = hs(), e = elHs(); if (!h || !e || h.kunci || E.kanan !== 'gerak' || !/^(ayun|putar|denyut)$/.test((h.ulang || {}).p || '')) return;
  var i = E.doc.createElement('i'), q = porosKini(h.ulang), x = E; i.className = 'prs'; i.title = 'Poros'; i.style.left = q[0] + '%'; i.style.top = q[1] + '%'; e.appendChild(i);
  i.addEventListener('pointerdown', function (ev) {
    ev.stopPropagation(); ev.preventDefault(); try { i.setPointerCapture(ev.pointerId); } catch (z) { } var g = false, s = Gerak.angka(h.rot, -360, 360, 0) * Math.PI / 180, p0 = porosKini(h.ulang), W = e.offsetWidth, H = e.offsetHeight, ks = [ev.clientX, ev.clientY];
    var m = function (v) { if (!g) { g = true; catat(); } var dx = v.clientX - ks[0], dy = v.clientY - ks[1], a = dx * Math.cos(-s) - dy * Math.sin(-s), c = dx * Math.sin(-s) + dy * Math.cos(-s); if (h.balik) a = -a; h.ulang.px = Math.round(Math.max(0, Math.min(100, p0[0] + a / W * 100))); h.ulang.py = Math.round(Math.max(0, Math.min(100, p0[1] + c / H * 100))); i.style.left = h.ulang.px + '%'; i.style.top = h.ulang.py + '%'; x.S.gayaPoros(e); };
    var l = function () { i.removeEventListener('pointermove', m); i.removeEventListener('pointerup', l); i.removeEventListener('pointercancel', l); if (g && E === x) { x.baruGeser = true; setTimeout(function () { x.baruGeser = false; }, 60); berubah(); gambarKanan(); } }; i.addEventListener('pointermove', m); i.addEventListener('pointerup', l); i.addEventListener('pointercancel', l);
  });
}
/* urutan masuk per gambar dan tulisan */
/* menghentikan semua yang terus bergerak di satu halaman */
Aksi.edDiam = function () { var b = bg(); catat(); b.latar = b.latar || {}; if (b.latar.jenis !== 'video') b.latar.gerak = 'diam'; b.latar.paralaks = 0; if (b.kam) b.kam.on = 0; b.hiasan.concat(Object.keys(b.blok || {}).map(function (k) { return b.blok[k]; })).forEach(function (o) { if (o.ulang) o.ulang.p = ''; if (o.gulir) o.gulir.p = ''; ['kf', 'jl'].forEach(function (n) { if (o[n] && o[n].l) o[n].l = ''; }); }); E.S.henti3(); gambarBagian(); berubah(); gambarKanan(); toast('Semua gerakan terus-menerus di halaman ini berhenti.', '', 'Urungkan', Aksi.edUndo); };
function panelSampul(b) {
  return '<button type="button" class="tb u" data-a="spPilih">' + ik('amplop') + 'Sampul siap pakai</button>' + panelCaraBuka(b) + '<h3>Gerakan sampul terbuka</h3>' + K.pil('Saat tombol Buka ditekan', 'D.tema.buka', Undangan2().BUKA, 'pudar') + K.geser('Lama membuka', 'D.tema.bukaD', .4, 3, .1, 1, 'kali') + '<button type="button" class="tb k" data-a="edCobaBuka">' + ik('main') + 'Coba membuka</button>' + (E.d.tema.buka === 'peran' ? panelBukaan(b) : '') + '<h3>Isi sampul</h3>' + K.pil('Saat undangan dibuka di HP', 'B.anim.awal', [['', 'Muncul lembut'], ['tanpa', 'Langsung tampil']], '');
}
Aksi.edCobaBuka = function () { Aksi.edPratinjau({ buka: 1 }); };
function panelUrut(b) {
  var u = b.urut || {}, s = '<button type="button" class="tb u" data-a="gwBuka">' + ik('jam') + 'Buka garis waktu halaman</button><p class="kcl redup">Atur kapan tiap unsur masuk, bergerak, dan keluar.</p>'; if (!u.on || u.wk) return s; s += '<h3>Urutan masuk</h3>' + K.cek('Masuk bergiliran', 'B.urut.on'); var L = Gerak.urutan(b), J = Gerak.jadwal(b), no = 0;
  if (!L.length) return s + '<p class="redup">Belum ada gambar di halaman ini.</p>';
  s += '<div class="tumpuk" style="gap:8px">' + L.map(function (x, i) {
    var k = x.u.slice(2), hi = x.u[0] === 'h', h = hi ? b.hiasan.filter(function (y) { return y.id === k; })[0] : null, nm = hi ? namaHias(h.aset, h) : namaBlok(k), m = i ? x.m : 'setelah'; if (m !== 'bersama') no++;
    return '<div class="urt' + (m === 'bersama' ? ' ikut' : '') + '"><div class="antara" style="flex-wrap:nowrap;gap:8px"><b class="no">' + no + '</b><button type="button" class="nm" data-a="urPilih" data-u="' + esc(x.u) + '">' + (hi ? gbrHias(h.aset, h.warna) : ik('huruf')) + '<span class="potong">' + esc(nm) + '</span></button><span class="kcl redup" style="flex:none">' + (J[x.u] === undefined ? 'gulir' : J[x.u].toFixed(1) + ' dtk') + '</span><button type="button" class="kc" data-a="urGeser" data-i="' + i + '" data-d="-1" aria-label="Naikkan ' + esc(nm) + '"' + (i ? '' : ' disabled') + '>' + ik('kiri') + '</button><button type="button" class="kc" data-a="urGeser" data-i="' + i + '" data-d="1" aria-label="Turunkan ' + esc(nm) + '"' + (i < L.length - 1 ? '' : ' disabled') + '>' + ik('kanan') + '</button></div><div class="antara" style="flex-wrap:nowrap;gap:8px">' + (i ? '<div class="cps" style="flex-wrap:nowrap">' + [['bersama', 'Bersama'], ['setelah', 'Setelah']].map(function (y) { return '<button type="button" class="' + (m === y[0] ? 'on' : '') + '" data-a="urMode" data-i="' + i + '" data-m="' + y[0] + '">' + y[1] + '</button>'; }).join('') + '</div>' : '<span class="kcl redup">Masuk pertama</span>') + '<label class="kcl jd-u">jeda <input type="number" data-ur="' + i + '" min="-10" max="30" step=".1" value="' + Gerak.angka(x.g, -10, 30, 0) + '" aria-label="Jeda ' + esc(nm) + ' dalam detik"></label></div></div>';
  }).join('') + '</div><div class="baris"><button type="button" class="tb k u" data-a="edPutar">' + ik('main') + 'Putar</button><button type="button" class="tb k" data-a="urTulisan">' + (L.some(function (x) { return x.u[0] === 'k'; }) ? 'Keluarkan tulisan' : 'Ikutkan tulisan') + '</button></div><h3>Susul otomatis</h3>' + K.geser('Jeda antar gambar', 'B.urut.g', 0, 5, .1, .2, 'detik') + '<button type="button" class="tb k" data-a="urOtomatis">Buat semua masuk bergiliran</button>' + K.cek('Ulangi setiap kali terlihat', 'B.urut.ulang'); return s;
}
function ubahUrut(f) { var b = bg(); catat(); b.urut = b.urut || { on: 1 }; b.urut.l = Gerak.urutan(b).map(function (x) { return { u: x.u, m: x.m, g: x.g }; }); f(b.urut.l, b); berubah(); gambarKanan(); }
Aksi.urMode = function (t) { ubahUrut(function (l) { l[+t.dataset.i].m = t.dataset.m; l[+t.dataset.i].g = 0; }); };
Aksi.urGeser = function (t) { ubahUrut(function (l) { var i = +t.dataset.i; l.splice(i + +t.dataset.d, 0, l.splice(i, 1)[0]); }); };
Aksi.urOtomatis = function () { ubahUrut(function (l, b) { l.forEach(function (x, i) { x.m = 'setelah'; x.g = i ? Gerak.angka(b.urut.g, 0, 5, .2) : 0; }); }); Aksi.edPutar(); };
Aksi.urTulisan = function () { var e = elBag(), k = e ? Array.from(e.querySelectorAll('[data-k]')).map(function (x) { return 'k:' + x.dataset.k; }) : []; ubahUrut(function (l, b) { if (l.some(function (x) { return x.u[0] === 'k'; })) b.urut.l = l.filter(function (x) { return x.u[0] !== 'k'; }); else b.urut.l = l.concat(k.map(function (u, i) { return { u: u, m: i ? 'bersama' : 'setelah', g: i ? .15 : 0 }; })); }); };
Aksi.urPilih = function (t) { var k = t.dataset.u.slice(2); E.dariU = 1; if (t.dataset.u[0] === 'h') pilihHiasan(k); else pilihBlok(k, E.b); E.kanan = 'gerak'; tandaiKanvas(); gambarKanan(); };
document.addEventListener('change', function (e) { var i = e.target.dataset && e.target.dataset.ur; if (!E || i === undefined || e.target.value === '' || !isFinite(+e.target.value)) return; ubahUrut(function (l) { l[+i].g = Math.max(-10, Math.min(30, +e.target.value)); }); });

/* ---------- aksi */
function dasarU() { return E.h ? hs() : buatBlok(); }
function selesaiU(uji) { berubah(); gambarKanan(); if (uji) E.S.uji3(E.b, true); }
Aksi.tambahTeks = function () { tambahHias('teks'); };
Aksi.blAsal = function () { catat(); var b = bg(); if (ALAT !== 'hp') { var o = nilaiBlok(); if (o.pr) delete o.pr[ALAT]; } else if (b.blok) delete b.blok[E.k.k]; gambarBagian(); selesaiU(); };
Aksi.gkPutar = function () { if (!E.S) return; var u = unsur(); if (u && u.e) keKanvas(u.e, true); E.S.uji3(E.b, true); };
Aksi.tlPilih = function (b) { E.S.henti3(); E.tl.t = dasarU().kf.t[+b.dataset.i].t; gambarKanan(); sikapKini(); };
Aksi.tlTambah = function () { catat(); titikDi(dasarU(), E.tl.t, true); selesaiU(); sikapKini(); };
Aksi.tlHapus = function (b) { catat(); var o = dasarU(); o.kf.t.splice(+b.dataset.i, 1); if (!o.kf.t.length) delete o.kf; selesaiU(); sikapKini(); };
Aksi.tlBersih = function () { catat(); delete dasarU().kf; E.tl.t = 0; selesaiU(); sikapKini(); };
function pasangJalur(t, l) { var o = dasarU(); o.jl = Object.assign({ d: 6, l: l || '', e: l === 'ulang' ? 'rata' : 'halus' }, o.jl && Array.isArray(o.jl.t) ? o.jl : {}, { t: t }); if (l) o.jl.l = l; delete o.jl.u; }
Aksi.jlBentuk = function (b) { var n = b.dataset.k; catat(); pasangJalur(Gerak.bentuk(n), n === 'lingkaran' || n === 'delapan' ? 'ulang' : n === 'jatuh' ? '' : 'bolak'); selesaiU(true); };
Aksi.jlHapus = function () { catat(); delete dasarU().jl; selesaiU(); sikapKini(); };
Aksi.jlGambar = function () {
  var u = unsur(), d = E.doc, x = E; if (!u || !u.e) return; E.S.henti3(); if (innerWidth <= 900) Aksi.edLipat(); keKanvas(u.e, true); E.S.lepasSikap(u.e); Array.from(d.querySelectorAll('.jls')).forEach(function (y) { y.remove(); });
  var w = d.createElement('div'), n = 'http://www.w3.org/2000/svg', s = d.createElementNS(n, 'svg'), p = d.createElementNS(n, 'path'), P = null; w.className = 'gbj'; w.innerHTML = '<p>Tarik garis dari unsur ini ke mana saja</p>'; s.appendChild(p); w.appendChild(s); d.body.appendChild(w);
  var beres = function () { w.remove(); document.removeEventListener('keydown', esc); d.removeEventListener('keydown', esc); }, esc = function (e) { if (e.key === 'Escape') { beres(); sikapKini(); } }; document.addEventListener('keydown', esc); d.addEventListener('keydown', esc);
  w.addEventListener('pointerdown', function (e) { if (P) return; P = [[e.clientX, e.clientY]]; try { w.setPointerCapture(e.pointerId); } catch (z) { } e.preventDefault(); });
  w.addEventListener('pointermove', function (e) { if (!P) return; var l = P[P.length - 1]; if (Math.hypot(l[0] - e.clientX, l[1] - e.clientY) < 3) return; P.push([e.clientX, e.clientY]); p.setAttribute('d', P.map(function (q, i) { return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join('')); });
  var sudah = function () {
    if (!P) return; var a = P; P = null; beres(); if (E !== x || !u.e.isConnected) return; var c = pusatAsal(u), r = c.s.getBoundingClientRect(), W = u.e.closest('.und').clientWidth / 100, q = a.map(function (z) { return [(z[0] - r.left - c.x) / W, (z[1] - r.top - c.y) / W]; }), pj = 0; for (var i = 1; i < q.length; i++) pj += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
    if (pj < 4) { toast('Jalurnya terlalu pendek. Coba tarik garis lebih panjang.', 'salah'); return sikapKini(); } var tol = .5, h; do { h = Gerak.sederhana(q, tol); tol *= 1.4; } while (h.length > 50); h = h.map(function (z) { return [Math.round(z[0] * 10) / 10, Math.round(z[1] * 10) / 10]; }); var tutup = h.length > 4 && Math.hypot(h[0][0] - h[h.length - 1][0], h[0][1] - h[h.length - 1][1]) < Math.max(6, pj * .06); if (tutup) h[h.length - 1] = h[0].slice();
    catat(); pasangJalur(h, tutup ? 'ulang' : 'bolak'); selesaiU(true); bukaPanel('kn');
  }; w.addEventListener('pointerup', sudah); w.addEventListener('pointercancel', function () { P = null; p.setAttribute('d', ''); });
};
document.addEventListener('input', function (e) { if (!E || e.target.id !== 'tlr') return; E.S.henti3(); E.tl.t = +e.target.value; $('#tlo').textContent = E.tl.t.toFixed(1) + ' dtk'; sikapKini(); });
document.addEventListener('change', function (e) { if (!E || e.target.id !== 'tlr') return; var o = E.h ? hs() : nilaiBlok(), d = E.tl.t; ((o.kf || {}).t || []).forEach(function (f) { if (Math.abs(f.t - E.tl.t) < E.tl.d * .025) d = f.t; }); E.tl.t = d; gambarKanan(); sikapKini(); });

/* perubahan nilai dari panel untuk hal-hal di berkas ini. true = sudah ditangani */
/* tombol pilihan mengikuti nilai baru tanpa menggambar ulang panel (penggeser sedang ditarik) */
function segarPil(p, v) { $$('[data-a=edPil][data-p="' + p + '"]').forEach(function (b) { var on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }
function terapkanGerak(p, panel) {
  if (/^H\.ulang\.k$/.test(p)) { E.S.gayaPoros(elHs()); berubah(); return true; }
  if (/^B\.urut\./.test(p)) { berubah(); if (!/\.g$/.test(p)) gambarKanan(); return true; }
  if (/^H\.masuk\.(w|ga|gb)$/.test(p)) { gambarBagian(); berubah(); if (panel) gambarKanan(); return true; }
  var m = /^([HT])\.(kf|jl|keluar)\b/.exec(p), u; if (m) {
    u = unsur(); if (/\.kf\.d$/.test(p) && E.tl) { var k = u.o.kf.d / E.tl.d; u.o.kf.t.forEach(function (f) { f.t = bulat(f.t * k); }); E.tl.t = bulat(E.tl.t * k); E.tl.d = u.o.kf.d; var r = $('#tlr'); if (r) { r.max = u.o.kf.d; r.value = E.tl.t; } }
    berubah(); if (panel) gambarKanan(); if (m[2] === 'kf' && /\.t\.\d+\./.test(p)) { E.S.henti3(); sikapKini(); } else if (panel) E.S.uji3(E.b, true); else sikapKini(); return true;
  }
  if (/^T\.masuk\.[jd]$/.test(p) && !sahMasuk2((nilaiBlok().masuk || {}).p)) { var bk = buatBlok(); bk.masuk.p = asalMasuk(bg(), E.k.k); segarPil('T.masuk.p', bk.masuk.p); }
  if (p[0] !== 'T') return false; var e = elBlok(); if (e) E.S.gayaBlok(e, nilaiBlok()); posisiBk(); berubah(); if (panel) gambarKanan(); if (/^T\.ulang/.test(p)) E.S.uji3(E.b, true); return true;
}

/* ---------- latar video: pilih/unggah, lalu ambil satu gambar sebagai pengganti bila video tidak bisa diputar */
/* foto yang otomatis membesar saat digulir (halaman utama & penutup) punya pilihan sendiri supaya benar-benar bisa dihentikan */
function pilGerakLatar(b) { var ot = /^(utama|penutup)$/.test(b.tipe) && /^(penuh|foto)$/.test(b.varian); return K.pil('Gerakan foto latar', 'B.latar.gerak', (ot ? [['diam', 'Diam'], ['', 'Zoom saat digulir']] : [['', 'Diam']]).concat([['zoom', 'Mendekat'], ['mundur', 'Menjauh'], ['kiri', 'Geser kiri'], ['kanan', 'Geser kanan'], ['naik', 'Ke atas'], ['turun', 'Ke bawah'], ['nafas', 'Bernapas'], ['jalan', 'Berjalan terus']]), ''); }
function punyaFotoLatar(b) { return /^(gambar|slide|video)$/.test((b.latar || {}).jenis) || /^(penuh|foto)$/.test(b.varian) || (b.tipe === 'sampul' && b.varian === 'kiri'); }
function panelLatarBaru(b, l, j) {
  if (j === 'slide') return isianBagian({ k: 'foto', label: 'Foto slideshow', t: 'fotoBanyak', maks: 10 }, 'B.latar.foto') + K.geser('Lama tiap foto', 'B.latar.sd', 2, 20, .5, 5, 'detik') + K.pil('Pergantian', 'B.latar.st', [['', 'Memudar'], ['geser', 'Bergeser']], '') + K.pil('Gerakan foto', 'B.latar.gerak', [['', 'Diam'], ['zoom', 'Zoom sinematik']], '');
  if (j === 'video') return K.is('Video latar', '<button type="button" class="tb k" data-a="edVideo">' + ik('video') + (Media.urai(l.aset) && /mp4|webm/.test(l.aset) ? 'Ganti video' : 'Pilih video') + '</button>', '', 'MP4 atau WebM, maksimal 3 MB, tanpa suara.') + K.foto('Gambar pengganti', 'B.latar.poster') + '<p class="kcl redup">Tampil bila video belum bisa diputar.</p>';
  return pilGerakLatar(b) + (l.gerak && l.gerak !== 'diam' ? K.geser(l.gerak === 'jalan' ? 'Waktu satu putaran' : 'Lama gerakan', 'B.latar.d', 4, 120, 1, l.gerak === 'jalan' ? 40 : 18, 'detik') : '') + (l.gerak === 'jalan' ? K.pil('Arah', 'B.latar.arah', [['', 'Ke kiri'], ['kanan', 'Ke kanan']], '') : '');
}
Aksi.edVideo = function (tombol) {
  var tetap = tombol && tombol.dataset.tetap;
  var x = E, bi = E.b, html = function () { var a = aset(['VIDEO']); return a.length ? a.map(function (v) { return '<div class="lagu">' + ik('video') + '<b class="potong" style="flex:1;min-width:0">' + esc(v.nama) + '</b><button type="button" class="tb k" data-v="' + esc(v.ref) + '">Pakai</button></div>'; }).join('') : '<p class="redup" style="text-align:center">Belum ada video. Potongan 5–12 detik sudah cukup, karena diputar berulang.</p>'; };
  var pakai = function (ref) {
    if (E !== x) return;
    if (tetap) {
      catat();
      var l = E.d.latarTetap = Object.assign({},E.d.latarTetap,{mode:'video',video:ref,poster:''});
      terapkan('D.latarTetap.video',true);
      posterVideo(ref).then(function (r) {
        if (!r || E !== x || E.d.latarTetap !== l || l.video !== ref || l.poster) return;
        l.poster = r; terapkan('D.latarTetap.poster',true);
      });
      return;
    }
    var b = bg(bi); if (!b) return; catat(); b.latar = Object.assign({}, b.latar, { jenis: 'video', aset: ref, poster: '' }); gambarBagian(bi); berubah(); if (E.b === bi) gambarKanan(); posterVideo(ref).then(function (r) { if (!r || E !== x) return; var c = bg(bi); if (!c || (c.latar || {}).aset !== ref || c.latar.poster) return; c.latar.poster = r; gambarBagian(bi); berubah(); if (E.b === bi && E.kanan === 'gaya') gambarKanan(); }); };
  Modal.buka({ judul: 'Pilih video latar', kaki: false, isi: '<button type="button" class="tb u" data-uv>' + ik('unggah') + 'Unggah video</button><div id="lv">' + html() + '</div>', pasang: function (f, m) { f.addEventListener('click', function (e) { var v = e.target.closest('[data-v]'); if (v) { m.tutup(true); return pakai(v.dataset.v); } if (e.target.closest('[data-uv]')) Unggah.langsung('VIDEO', false).then(function (a) { if (!a.length) return; if (f.isConnected) m.tutup(true); pakai(a[0].ref); }); }); } });
};
function posterVideo(ref) {
  return Media.muat(ref).then(function (u) { return new Promise(function (ok, no) { var v = document.createElement('video'), t = setTimeout(no, 12000); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onerror = no; v.onloadeddata = function () { v.currentTime = Math.min(.4, (v.duration || 1) / 2); }; v.onseeked = function () { clearTimeout(t); var k = Math.min(1, 1080 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(function (b) { if (b) ok(b); else no(); }, 'image/jpeg', .8); }; v.src = u; }); }).then(function (b) { return Unggah.kirim({ blob: b, format: 'jpg', nama: 'Gambar pengganti video', gerak: false }, 'LATAR'); }).then(function (a) { return a.ref; }).catch(function () { return ''; });
}
