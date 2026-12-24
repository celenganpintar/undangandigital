/* editor-banyak.js — memilih banyak unsur, mengelompokkan, daftar lapisan, filter foto, dan efek tulisan.
   Kunci unsur: 'h:<id>' untuk hiasan/teks baru, 'k:<kunci>' untuk isi bawaan bagian. */
function unsurDari(ky) {
  var id = ky.slice(2), b = bg(), h, e, o; if (ky[0] === 'h') { h = b.hiasan.filter(function (x) { return x.id === id; })[0]; e = h && elHs(id); return e ? { ky: ky, P: 'H', o: h, e: e } : null; }
  e = E.S && E.S.elBlok(E.b, id); if (!e) return null; o = b.blok && b.blok[id]; return { ky: ky, P: 'T', o: o || {}, e: e, id: id };
}
/* catatan isi bawaan baru dibuat saat benar-benar diubah */
function catatanU(u) { if (u.P === 'H') return u.o; var b = bg(); if (!b.blok || typeof b.blok !== 'object') b.blok = {}; if (!b.blok[u.id]) b.blok[u.id] = {}; u.o = b.blok[u.id]; u.e.__h = u.o; return u.o; }
function gambarU(u) { if (u.P === 'H') E.S.gayaHiasan(u.e, u.o); else E.S.gayaBlok(u.e, u.o); }
/* daftar unsur bila lebih dari satu yang dipilih, selain itu null */
function banyak() { if (!E || E.h || !E.m || E.mb !== E.b || blokKini()) return null; var L = E.m.map(unsurDari).filter(Boolean); return L.length > 1 ? L : null; }
function kunciKini() { var L = banyak(); return L ? L.map(function (u) { return u.ky; }) : E.h ? ['h:' + E.h] : blokKini() ? ['k:' + blokKini()] : []; }
function anggota(ky) { var u = unsurDari(ky), g = u && u.o.grup, b = bg(); if (!g) return [ky]; return b.hiasan.filter(function (h) { return h.grup === g; }).map(function (h) { return 'h:' + h.id; }).concat(Object.keys(b.blok || {}).filter(function (k) { return b.blok[k] && b.blok[k].grup === g; }).map(function (k) { return 'k:' + k; })); }
function samaIsi(a, b) { return a.length === b.length && a.every(function (x) { return b.indexOf(x) > -1; }); }
function satuGrup() { var k = kunciKini(); return k.length > 1 && !!unsurDari(k[0]).o.grup && samaIsi(anggota(k[0]), k); }
function pilihSatu(ky) { if (ky[0] === 'h') pilihHiasan(ky.slice(2), E.b); else pilihBlok(ky.slice(2), E.b); if (!E.banyak) sisiUnsur(); }
function pilihBanyak(L, bid) {
  if (bid) E.b = bid; if (L.length === 1) return pilihSatu(L[0]); if (!L.length) { E.h = ''; E.k = null; E.m = null; tandaiKanvas(); gambarKiri(); gambarKanan(); return; }
  E.h = ''; E.k = null; E.m = L; E.mb = E.b; E.kanan = 'banyak'; tandaiKanvas(); gambarKiri(); gambarKanan(); if (innerWidth > 900) bukaPanel('kn');
}

/* ---------- ketukan di kanvas. true = sudah ditangani */
function ketukBanyak(ky, bid, e, dalam) {
  var x = E, tambah = E.banyak || e.shiftKey || e.ctrlKey || e.metaKey; if (x.baruPilih) { x.baruPilih = false; return true; } if (tambah && !ky) return true; if (!ky) return dalam;
  if (tambah) { var L = bid === E.b ? kunciKini() : []; E.b = bid; var g = anggota(ky), ada = L.indexOf(ky) > -1; pilihBanyak(ada ? L.filter(function (k) { return g.indexOf(k) < 0; }) : L.concat(g.filter(function (k) { return L.indexOf(k) < 0; })), bid); return true; }
  var b0 = E.b; E.b = bid; var G = anggota(ky); if (G.length < 2) { E.b = b0; if (dalam) { E.b = bid; pilihSatu(ky); } return dalam; } E.b = b0; var kini = bid === b0 ? kunciKini() : []; if (kini.length === 1 && kini[0] === ky) { sisiUnsur(true); return true; } if (kini.length && kini.every(function (k) { return G.indexOf(k) > -1; })) { pilihSatu(ky); return true; }
  pilihBanyak(G, bid); if (innerWidth <= 900 && E.ed.classList.contains('buka')) bukaPanel('kn'); return true;
}
function kenaDi(d, e) { var s = null, a = d.elementsFromPoint(e.clientX, e.clientY).map(function (y) { if (!s) s = y.closest('.bag'); return y.closest('.hs'); }).filter(Boolean)[0], k = !a || !a.closest('.dpn') ? s && blokDi(s, e.clientX, e.clientY) : ''; return k ? 'k:' + k : a ? 'h:' + a.dataset.h : ''; }

/* ---------- bingkai pilihan banyak */
function tandaiBanyak() {
  if (!E.doc) return; Array.from(E.doc.querySelectorAll('.bks,.bko')).forEach(function (x) { x.remove(); }); var L = banyak(); if (!L) return; var S = elBag();
  L.forEach(function () { var o = E.doc.createElement('div'); o.className = 'bko'; S.appendChild(o); }); var f = E.doc.createElement('div'); f.className = 'bks'; ['a', 'b', 'c', 'd'].forEach(function (k) { var i = E.doc.createElement('i'); i.className = 'hd ' + k; i.dataset.hd = k; f.appendChild(i); }); S.appendChild(f); posisiBanyak();
}
function posisiBanyak() {
  var L = banyak(), S = elBag(); if (!L || !S) return; var R = S.getBoundingClientRect(), q = S.querySelectorAll('.bko'), a = [1e9, 1e9, -1e9, -1e9], p = function (e, r) { e.style.left = r.l + 'px'; e.style.top = r.t + 'px'; e.style.width = r.w + 'px'; e.style.height = r.h + 'px'; };
  L.forEach(function (u, i) { var r = kotakLayar(u.e, R); if (q[i]) p(q[i], r); a = [Math.min(a[0], r.l), Math.min(a[1], r.t), Math.max(a[2], r.l + r.w), Math.max(a[3], r.t + r.h)]; }); var k = { l: a[0], t: a[1], w: a[2] - a[0], h: a[3] - a[1] }, f = S.querySelector('.bks'); if (f) p(f, k); return k;
}
function awalU(u, W, H) { u.o0 = u.P === 'H' ? { x: u.o.x, y: tinggiDari(u.e, u.o, W, H), l: u.o.lebar, uk: (u.o.ts || {}).uk || 7, t: u.e.offsetHeight / W * 100 } : { x: u.o.x || 0, y: u.o.y || 0, s: Gerak.angka(u.o.s, .2, 5, 1) }; return u; }
function geserU(u, dx, dy) { if (u.P === 'H' && u.o.kunci) return; var o = catatanU(u); o.x = bulat(u.o0.x + dx); o.y = bulat(u.o0.y + dy); if (u.P === 'H') o.dasar = 0; gambarU(u); }
function selesaiU2(L, W, H) { L.forEach(function (u) { if (u.P === 'H' && !u.o.dasar) { jangkar(u.e, u.o, W, H); gambarU(u); } }); }

/* ---------- menggeser & mengubah ukuran bersama, serta kotak seleksi dengan mouse */
var GB = null, GM = null;
function mulaiGB(e, x) {
  var S = elBag(), W = S.clientWidth, H = S.clientHeight, L = banyak(); if (!L) return; x.S.henti3(); L.forEach(function (u) { awalU(u, W, H); }); var f = S.querySelector('.bks'), k = posisiBanyak(); GB = { id: e.pointerId, L: L, W: W, H: H, x0: e.clientX, y0: e.clientY, hd: e.target.dataset.hd || '', k: k, R: S.getBoundingClientRect(), gerak: false }; try { f.setPointerCapture(e.pointerId); } catch (z) { } e.preventDefault();
}
function banyakMulai(e, x) {
  var t = e.target, mouse = e.pointerType === 'mouse', tambah = E.banyak || e.shiftKey || e.ctrlKey || e.metaKey; if (e.button) return false; x.baruPilih = false; if (GB) return true;
  if (t.closest('.bks')) { if (!tambah || E.banyak) mulaiGB(e, x); return true; } if (t.closest('.bk,.prs,.hd')) return false; var a = t.closest('.hs'), s = t.closest('.bag');
  if (a && mouse && s) { if (tambah) return true; var b0 = E.b, ky = 'h:' + a.dataset.h; E.b = s.dataset.id; var G = anggota(ky); E.b = b0; if (G.length > 1 && !(E.b === s.dataset.id && kunciKini().length === 1 && G.indexOf(kunciKini()[0]) > -1)) { pilihBanyak(G, s.dataset.id); x.baruPilih = true; mulaiGB(e, x); return true; } return false; }
  if (!a && s && mouse) { GM = { id: e.pointerId, S: s, x0: e.clientX, y0: e.clientY, tambah: tambah }; e.preventDefault(); return true; } return false;
}
function banyakGeser(e) {
  if (GM && GM.id === e.pointerId) { var m = GM, w = e.clientX - m.x0, h = e.clientY - m.y0, R = m.S.getBoundingClientRect(); if (!m.el) { if (Math.hypot(w, h) < 6) return true; m.el = E.doc.createElement('div'); m.el.className = 'mrq'; m.S.appendChild(m.el); } m.r = { l: Math.min(e.clientX, m.x0) - R.left, t: Math.min(e.clientY, m.y0) - R.top, w: Math.abs(w), h: Math.abs(h) }; var s = m.el.style; s.left = m.r.l + 'px'; s.top = m.r.t + 'px'; s.width = m.r.w + 'px'; s.height = m.r.h + 'px'; return true; }
  if (!GB || GB.id !== e.pointerId) return false; var g = GB, dx = e.clientX - g.x0, dy = e.clientY - g.y0; if (!g.gerak) { if (Math.hypot(dx, dy) < 3) return true; g.gerak = true; catat(); }
  if (g.hd) {
    var cx = g.k.l + g.k.w / 2, cy = g.k.t + g.k.h / 2, k = Math.hypot(e.clientX - g.R.left - cx, e.clientY - g.R.top - cy) / Math.max(8, Math.hypot(g.x0 - g.R.left - cx, g.y0 - g.R.top - cy)); g.L.forEach(function (u) { var a = u.P === 'H' ? [4 / u.o0.l, 180 / u.o0.l] : [.2 / u.o0.s, 5 / u.o0.s]; k = Math.max(a[0], Math.min(a[1], k)); }); var X = cx / g.W * 100, Y = cy / g.W * 100;
    g.L.forEach(function (u) { if (u.o.kunci) return; var o = catatanU(u), z = u.o0; if (u.P === 'H') { o.lebar = bulat(z.l * k); if (o.aset === 'teks') { o.ts = o.ts || {}; o.ts.uk = bulat(Math.max(1.5, Math.min(60, z.uk * k))); } o.dasar = 0; o.x = bulat(X + (z.x + z.l / 2 - X) * k - o.lebar / 2); gambarU(u); o.y = bulat(Y + (z.y + z.t / 2 - Y) * k - u.e.offsetHeight / g.W * 50); gambarU(u); } else { var q = u.asal || (u.asal = kotakAsal(u.e)), ax = (q.x + q.w / 2) / g.W * 100, ay = (q.y + q.h / 2) / g.W * 100; o.s = bulat(z.s * k); o.x = bulat(X + (ax + z.x - X) * k - ax); o.y = bulat(Y + (ay + z.y - Y) * k - ay); gambarU(u); } });
  } else { if (!g.J) g.J = siapJepret(elBag().querySelector('.bks'), g.L.map(function (u) { return u.e; })); var j = e.altKey ? { dx: dx, dy: dy } : jepret(g.J, dx, dy, e.pointerType === 'mouse' ? 4 : 6); if (e.altKey) hapusBantu(); g.L.forEach(function (u) { geserU(u, j.dx / g.W * 100, j.dy / g.W * 100); }); }
  posisiBanyak(); return true;
}
function banyakLepas(e, x) {
  var tahan = function () { x.baruGeser = e.pointerType === 'mouse'; setTimeout(function () { x.baruGeser = false; }, 60); };
  if (GM && GM.id === e.pointerId) { var m = GM; GM = null; if (!m.el) return true; m.el.remove(); tahan(); if (e.type === 'pointercancel') return true; var bid = m.S.dataset.id, R = m.S.getBoundingClientRect(), K0 = bid === E.b && m.tambah ? kunciKini() : []; E.b = bid; var L = K0.slice(); Array.from(m.S.querySelectorAll('.hs:not(.terkunci),[data-k]')).forEach(function (y) { if (y.hidden) return; var r = kotakLayar(y, R), iw = Math.min(r.l + r.w, m.r.l + m.r.w) - Math.max(r.l, m.r.l), ih = Math.min(r.t + r.h, m.r.t + m.r.h) - Math.max(r.t, m.r.t); if (r.w < 2 || iw <= 0 || ih <= 0 || iw * ih < r.w * r.h * .5) return; anggota(y.dataset.h ? 'h:' + y.dataset.h : 'k:' + y.dataset.k).forEach(function (k) { if (L.indexOf(k) < 0) L.push(k); }); }); if (L.length) pilihBanyak(L, bid); else pilihBagian(bid); return true; }
  if (!GB || GB.id !== e.pointerId) return false; var g = GB; GB = null; hapusBantu(); if (g.gerak) { selesaiU2(g.L, g.W, g.H); x.baruPilih = false; tahan(); tandaiKanvas(); berubah(); gambarKanan(); } return true;
}

/* ---------- tindakan bersama */
function rataBanyak(k) {
  var L = banyak(), S = elBag(), R = S.getBoundingClientRect(), W = S.clientWidth, H = S.clientHeight, q = posisiBanyak(), utuh = satuGrup(), T = utuh ? { l: 0, t: 0, w: W, h: H } : q; E.S.henti3(); catat();
  L.forEach(function (u) { awalU(u, W, H); var r = utuh ? q : kotakLayar(u.e, R), dx = 0, dy = 0; if (k === 'kiri') dx = T.l - r.l; if (k === 'tengah') dx = T.l + T.w / 2 - r.l - r.w / 2; if (k === 'kanan') dx = T.l + T.w - r.l - r.w; if (k === 'atas') dy = T.t - r.t; if (k === 'pusat') dy = T.t + T.h / 2 - r.t - r.h / 2; if (k === 'bawah') dy = T.t + T.h - r.t - r.h; geserU(u, dx / W * 100, dy / W * 100); }); selesaiU2(L, W, H); tandaiKanvas(); berubah();
}
Aksi.bnGrup = function () { var L = banyak(); if (!L) return; catat(); if (satuGrup()) { L.forEach(function (u) { delete catatanU(u).grup; }); toast('Kelompok dipisah'); } else { var g = 'g' + Templat.id(); L.forEach(function (u) { catatanU(u).grup = g; }); toast('Dikelompokkan'); } E.banyak = false; berubah(); gambarKiri(); gambarKanan(); };
function salinanBanyak(L) { var G = {}; return L.filter(function (u) { return u.P === 'H'; }).map(function (u) { var h = Templat.salin(u.o || u); if (h.grup) h.grup = G[h.grup] || (G[h.grup] = 'g' + Templat.id()); return h; }); }
Aksi.bnDuplikat = function () { var L = banyak(), b = bg(); if (!L) return; var B = salinanBanyak(L); if (!B.length) return toast('Isi bawaan tidak bisa diduplikat.'); if (b.hiasan.length + B.length > 40) return toast('Maksimal 40 hiasan per bagian.', 'salah'); catat(); B.forEach(function (h) { h.id = 'h' + Templat.id(); h.x = bulat(h.x + 4); h.y = bulat(h.y + (h.dasar ? -4 : 4)); h.kunci = 0; b.hiasan.push(h); }); gambarBagian(); berubah(); pilihBanyak(B.map(function (h) { return 'h:' + h.id; })); };
Aksi.bnHapus = function () { var L = banyak(), b = bg(); if (!L) return; catat(); var id = L.filter(function (u) { return u.P === 'H'; }).map(function (u) { return u.o.id; }); L.forEach(function (u) { if (u.P === 'T') catatanU(u).sembunyi = 1; }); b.hiasan = b.hiasan.filter(function (h) { return id.indexOf(h.id) < 0; }); E.m = null; gambarBagian(); berubah(); pilihBagian(E.b); toast(L.length + ' elemen dihapus', '', 'Urungkan', Aksi.edUndo); };
Aksi.bnKunci = function () { var L = banyak(); if (!L) return; catat(); L.forEach(function (u) { if (u.P === 'H') u.o.kunci = 1; }); berubah(); pilihBagian(E.b); toast('Dikunci. Buka lewat Lapisan.'); };
Aksi.bnMulai = function () { E.banyak = true; if (innerWidth <= 900) Aksi.edLipat(); gambarBilah(); };
Aksi.bnSelesai = function () { pilihBagian(E.b); };
function kunciBanyak(e) {
  var L = banyak(), c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), t = e.target; if (!L) return false; var f = c && !e.altKey && { g: Aksi.bnGrup, d: Aksi.bnDuplikat, c: Aksi.edSalin, x: Aksi.edPotong }[k]; if (f) { e.preventDefault(); f(); return true; } if (c) return false; if (k === 'delete' || k === 'backspace') { e.preventDefault(); Aksi.bnHapus(); return true; } if (k === 'escape') { pilihBagian(E.b); return true; } if (t.closest && t.closest('button,a') && t.ownerDocument === document) return false;
  var a = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; if (!a) return false; e.preventDefault(); catat('panah'); var S = elBag(), s = e.shiftKey ? 5 : .5; L.forEach(function (u) { awalU(u, S.clientWidth, S.clientHeight); geserU(u, a[0] * s, a[1] * s); }); selesaiU2(L, S.clientWidth, S.clientHeight); posisiBanyak(); berubah(); return true;
}
function panelBanyak() {
  var L = banyak(), g = satuGrup(); return kepalaPanel(g ? 'Kelompok (' + L.length + ')' : L.length + ' dipilih') + '<div class="ep-isi">' + tombolRata() + '<div class="ubn">' + [['grup', g ? 'Pisahkan' : 'Kelompokkan', 'bnGrup', g ? 'on' : ''], ['salin', 'Duplikat', 'bnDuplikat'], ['tempel', 'Salin', 'edSalin'], ['kunci2', 'Kunci', 'bnKunci'], ['lapis', 'Lapisan', 'edLapisan'], ['hapus', 'Hapus', 'bnHapus', 'bahaya']].map(function (x) { return '<button type="button" data-a="' + x[2] + '" class="' + (x[3] || '') + '">' + ik(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>' + (g ? '<p class="kcl redup">Ketuk sekali lagi untuk memilih satu elemen di dalamnya.</p>' : '');
}

/* ---------- daftar lapisan: paling atas = paling depan */
Aksi.edLapisan = function () { E.kiri = 'lapis'; gambarKiri(); bukaPanel('kr'); };
function panelLapisan() {
  var b = bg(), pil = kunciKini(), S = elBag(), baris = function (ky, gbr, nm, mati, lain, g) { return '<div class="bgn ' + (pil.indexOf(ky) > -1 ? 'on ' : '') + (mati ? 'mati ' : '') + (g ? 'ber' : '') + '" data-id="' + ky + '">' + (lain ? '<span class="pg" data-pegang title="Geser untuk mengubah urutan">' + ik('geser') + '</span>' : '') + '<button class="nm" data-a="lpPilih" data-ky="' + ky + '"><span class="orn1">' + gbr + '</span><span class="potong">' + esc(nm) + '</span></button>' + (lain || '') ; }, kh = function (h) { return baris('h:' + h.id, gbrHias(h.aset, h.warna), namaHias(h.aset, h), h.sembunyi, '<button class="kc" data-a="hsMata" data-id="' + h.id + '" aria-label="Tampilkan atau sembunyikan">' + ik(h.sembunyi ? 'mati' : 'mata') + '</button><button class="kc" data-a="hsKunci" data-id="' + h.id + '" aria-label="Kunci atau buka kunci">' + ik(h.kunci ? 'kunci' : 'kunci2') + '</button>', h.grup) + '</div>'; }, R = b.hiasan.slice().reverse(), blok = S ? Array.from(S.querySelectorAll('[data-k]')) : [];
  return '<div class="ep-kpl kr"><button type="button" class="tb i t" data-a="lpKembali" aria-label="Kembali">' + ik('kiri') + '</button><h2>Lapisan ' + esc(Templat.DEF[b.tipe].label) + '</h2></div><div class="tumpuk" style="gap:7px" id="lp">' + R.filter(function (h) { return h.depan; }).map(kh).join('') + '<div class="lp-t" data-id="-">' + ik('huruf') + '<span>Tulisan bawaan</span></div>' + R.filter(function (h) { return !h.depan; }).map(kh).join('') + '</div>' + (blok.length ? '<h3>Tulisan bawaan</h3><div class="tumpuk" style="gap:7px">' + blok.map(function (e) { var k = e.dataset.k, o = (b.blok || {})[k] || {}; return baris('k:' + k, ik(/^(wf|ft|sbk|amp|gal)/.test(k.split('_').pop()) ? 'foto' : 'huruf'), teksBlok(k) && e.textContent.trim() ? e.textContent.trim().slice(0, 30) : namaBlok(k), o.sembunyi, '', o.grup) + '<button class="kc" data-a="lpMata" data-k="' + esc(k) + '" aria-label="Tampilkan atau sembunyikan">' + ik(o.sembunyi ? 'mati' : 'mata') + '</button></div>'; }).join('') + '</div>' : '');
}
Aksi.lpKembali = function () { E.kiri = 'hiasan'; gambarKiri(); };
Aksi.lpPilih = function (b) { var ky = b.dataset.ky; if (ky[0] === 'h') pilihHiasan(ky.slice(2)); else pilihBlok(ky.slice(2), E.b); keKanvas(elHs() || elBlok(), true, true); bukaPanel('kr', true); };
Aksi.lpMata = function (b) { var u = unsurDari('k:' + b.dataset.k); if (!u) return; catat(); var o = catatanU(u); o.sembunyi = o.sembunyi ? 0 : 1; gambarU(u); berubah(); gambarKiri(); };
function pasangLapis(l) {
  if (!l) return; l.addEventListener('pointerdown', function (e) {
    var p = e.target.closest('[data-pegang]'); if (!p) return; e.preventDefault(); var k = p.closest('.bgn'), W = $('#ek'), kv = $('#kv iframe'), ids = function () { return Array.from(l.children).map(function (x) { return x.dataset.id; }); }, a0 = ids().join(); k.classList.add('angkat'); kv.style.pointerEvents = 'none';
    var g = function (m) { var t = null; Array.from(l.children).forEach(function (x) { if (x === k || t) return; var r = x.getBoundingClientRect(); if (m.clientY < r.top + r.height / 2) t = x; }); l.insertBefore(k, t); var s = W.getBoundingClientRect(); if (m.clientY > s.bottom - 40) W.scrollTop += 9; if (m.clientY < s.top + 40) W.scrollTop -= 9; };
    var s = function () { removeEventListener('pointermove', g); removeEventListener('pointerup', s); removeEventListener('pointercancel', s); kv.style.pointerEvents = ''; k.classList.remove('angkat'); var a = ids(); if (a.join() === a0) return; catat(); var t = a.indexOf('-'), b = bg(); b.hiasan.forEach(function (h) { h.depan = a.indexOf('h:' + h.id) < t ? 1 : 0; }); b.hiasan.sort(function (x, y) { return a.indexOf('h:' + y.id) - a.indexOf('h:' + x.id); }); gambarBagian(); berubah(); gambarKiri(); };
    addEventListener('pointermove', g); addEventListener('pointerup', s); addEventListener('pointercancel', s);
  });
}

/* ---------- filter foto. P = 'H' atau 'T' */
function adaFoto() { var h = hs(), u; if (h) { u = Media.urai(Bentuk.nama(h.aset) ? (h.bt || {}).foto : h.aset); return !!u && u.f !== 'json'; } var e = elBlok(); return !!(e && !teksBlok(blokKini()) && e.querySelector('.ft img,img')); }
function panelFilter(P) {
  var h = hs(), f = (h || nilaiBlok()).flt || {}, i = h ? null : elBlok().querySelector('img'), g = h ? '<img alt="" data-ref="' + esc(Bentuk.nama(h.aset) ? h.bt.foto : h.aset) + '"' : '<img alt="" src="' + esc(i ? i.src : '') + '"';
  return '<div class="flg">' + Bentuk.SARING.map(function (x) { var on = (f.p || '') === x[0]; return '<button type="button" data-a="edSaring" data-p="' + P + '.flt" data-k="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + g + ' style="filter:' + (x[2] || 'none') + '"><span>' + x[1] + '</span></button>'; }).join('') + '</div>' + K.geser('Kecerahan', P + '.flt.c', 40, 170, 1, 100) + K.geser('Kontras', P + '.flt.k', 40, 170, 1, 100) + K.geser('Warna', P + '.flt.s', 0, 200, 1, 100) + '<button type="button" class="tb k t" data-a="edSaringAsal" data-p="' + P + '.flt">' + ik('undo') + 'Seperti asli</button>';
}
Aksi.edSaring = function (b) { catat(); tulis(b.dataset.p + '.p', b.dataset.k); terapkan(b.dataset.p + '.p', true); };
Aksi.edSaringAsal = function (b) { catat(); tulis(b.dataset.p, undefined); terapkan(b.dataset.p + '.p', true); };

/* ---------- efek tulisan */
var EFEK = [['', 'Tanpa'], ['halus', 'Halus'], ['kuat', 'Kuat'], ['cahaya', 'Cahaya'], ['neon', 'Neon'], ['gema', 'Gema'], ['rongga', 'Garis'], ['timbul', 'Timbul']];
function panelEfek(P, o) {
  var g = (gayaTulisan() || { g: {} }).g, w = warnaAman(g.w, '#444444'), ts = { halus: '0 1px 6px rgba(0,0,0,.35)', kuat: '0 2px 3px rgba(0,0,0,.55)', cahaya: '0 0 8px #fff,0 0 14px #fff', neon: '0 0 2px #fff,0 0 6px ' + w + ',0 0 14px ' + w, gema: '2px 2px 0 ' + w + '77,4px 4px 0 ' + w + '38', timbul: '0 1px 0 #fff,0 -1px 1px rgba(0,0,0,.4)' };
  return '<h3>Efek</h3><div class="efg">' + EFEK.map(function (x) { var on = (o.byg || '') === x[0]; return '<button type="button" data-a="edPil" data-p="' + P + '.byg" data-v="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"><b style="color:' + w + ';' + (x[0] === 'rongga' ? '-webkit-text-stroke:1px ' + w + ';-webkit-text-fill-color:transparent' : 'text-shadow:' + (ts[x[0]] || 'none')) + (x[0] === 'cahaya' ? ';background:#8893A6' : '') + '">Ag</b><span>' + x[1] + '</span></button>'; }).join('') + '</div>';
}
