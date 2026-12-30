/* studio3-pandu.js — v2.20: alat yang memudahkan menyusun adegan 3D. Pembidik kamera (ketuk wajah), tampilan samping, kedalaman per kelompok,
   ganti gambar di semua adegan, "hanya gambar ini", dan peringatan gambar buram. Dipakai bersama studio3.js. */

/* penggeser zoom: 0 = 1x, 100 = paling dekat, di bawah 0 = menjauh */
function geserZoom3(v) { return v < 1 ? Math.round((v - 1) / .02) : Math.round(Math.log(v) / Math.log(ZOOM3) * 100); }
function dariGeser3(t) { return t < 0 ? 1 + t * .02 : Math.pow(ZOOM3, t / 100); }

/* ---------- kamera ke satu titik. c = titik di lapisan gambar h (px dari tengah layar, sebelum diperbesar), m = perbesaran yang diinginkan.
   Kamera maju selama gambar itu masih jelas (tidak sampai menembusnya); sisanya dikerjakan lensa. */
function kameraKe3(h, p0, c, m) {
  var z = St3, p = Object.assign({}, p0), d0 = h.lekat ? 1000 : z.S.tiga.skala(h, z.b.kam, p0).d0, L = (+h.L || 0) - (+p0.L || 0), D = Math.max(-600, Math.min(750, d0 + L - Math.max(300, d0 / m))), d = d0 + L - D, w = lebarHP3() / 100;
  setZoom3(p, 1000 / (1000 - D)); if (D > 749) p.s = 4; var o = Math.max(1, Math.min(12, m * d / d0)); if (o > 1.001) p.o = Math.round(o * 1000) / 1000; else delete p.o; p.x = jepit3(c.x * d0 / 1000 / w, 850); p.y = jepit3(c.y * d0 / 1000 / w, 160); return p;
}
function bidik3(on) { var z = St3, k = $('.s3k', z.el), o = $('.s3bd', k); if (!on) { z.bidik = 0; if (o) o.remove(); return; } z.bidik = 1; if (o) return; o = document.createElement('div'); o.className = 's3bd'; o.setAttribute('aria-label', 'Ketuk atau tarik kotak pada bagian yang ingin didekati'); o.innerHTML = '<p>Ketuk wajahnya, atau tarik kotak di sekelilingnya</p><i hidden></i>'; k.appendChild(o); pasangBidik3(z, o); }
function pasangBidik3(z, o) {
  var A = null, m = $('i', o), titik = function (e) { var r = z.fr.getBoundingClientRect(); return [(e.clientX - r.left) / z.skala, (e.clientY - r.top) / z.skala]; }, lukis = function (b) { var f = z.fr.getBoundingClientRect(), r = o.getBoundingClientRect(); m.hidden = false; m.style.cssText = 'left:' + (f.left - r.left + Math.min(A[0], b[0]) * z.skala) + 'px;top:' + (f.top - r.top + Math.min(A[1], b[1]) * z.skala) + 'px;width:' + Math.abs(A[0] - b[0]) * z.skala + 'px;height:' + Math.abs(A[1] - b[1]) * z.skala + 'px'; };
  o.addEventListener('pointerdown', function (e) { if (e.button) return; try { o.setPointerCapture(e.pointerId); } catch (x) { } A = titik(e); });
  o.addEventListener('pointermove', function (e) { if (A) lukis(titik(e)); }); o.addEventListener('pointercancel', function () { A = null; m.hidden = true; });
  o.addEventListener('pointerup', function (e) { if (!A) return; var a = A, b = titik(e); A = null; m.hidden = true; if (St3 === z) dekati3(a, b); });
}
function dekati3(a, b) {
  var z = St3, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, bw = Math.abs(a[0] - b[0]), bh = Math.abs(a[1] - b[1]), tarik = Math.max(bw, bh) * z.skala > 16, k = kena3(cx, cy).filter(function (e) { return e.dataset.h; })[0], h = k && k.__h, p, q, m, w = lebarHP3(), t = Math.min(tinggiHP3(), z.S.tiga.cari(z.b.id).clientHeight), dari, baru = z.bidikBaru, c;
  if (!h) return bisik3('Tidak ada gambar di titik itu. Ketuk tepat di gambarnya', true); if (h.lekat) return bisik3('Gambar ini tetap di layar, kamera tidak bisa mendekatinya', true);
  p = kini3(); q = z.S.tiga.skala(h, z.b.kam, p); if (!q.s) return; if (!tarik) { bw = Math.max(36, Math.min(w * .5, k.offsetWidth * q.s * .24)); bh = bw * 1.25; }
  c = { x: (cx - w / 2 + (+p.x || 0) * w / 100 * q.g) / q.s, y: (cy - t / 2 + (+p.y || 0) * w / 100 * q.g) / q.s }; m = q.s * Math.min((tarik ? .88 : .62) * w / Math.max(8, bw), (tarik ? .74 : .5) * t / Math.max(8, bh));
  bidik3(false); if (baru) { sisip3(); p = kini3(); } else { henti3s(); catat3(); } dari = Object.assign({}, p); acuanIsi3(p); if (p.g) p.m = 1; if (baru) { p.d = 2.5; p.m = 1; } var n = kameraKe3(h, p, c, m); p.x = n.x; p.y = n.y; p.s = n.s; if (n.o) p.o = n.o; else delete p.o; z.v = 'kam'; z.m = 'kam'; z.h = ''; gambar3(); pindah3(dari); bisik3('Kurang pas? Cubit atau seret untuk menyesuaikan', true);
}

/* ---------- tampilan samping: kiri = kamera, kanan = jauh. Kartu gambar dan kameranya bisa diseret */
var SMP3 = { a: 262, b: -112 };      // rentang kedalaman yang digambar: 250 = kamera pada zoom 1x, 0 = bidang tulisan
function xSmp3(v, w) { return 26 + (w - 52) * (SMP3.a - Math.max(SMP3.b, Math.min(SMP3.a, v))) / (SMP3.a - SMP3.b); }
function vSmp3(x, w) { return SMP3.a - (x - 26) / (w - 52) * (SMP3.a - SMP3.b); }
function kamSmp3(p) { return 250 - 250 * (1 - 1 / Math.min(4, +p.s || 1)); }
function samping3() {      // dipanggil di setiap tampilan: di luar tab Samping lapisannya disembunyikan
  var z = St3, k = $('.s3sp', z.el), w = k.clientWidth, H = k.clientHeight, p = kini3(), j = +z.b.kam.kuat || 1; k.hidden = z.main || z.v !== 'tum' || !!z.miring; if (k.hidden || !k.clientWidth) { if (k.hidden) return; } w = k.clientWidth; H = k.clientHeight;
  var L = isiAdegan3(p).filter(function (h) { return !h.lekat; }).map(function (h) { return { h: h, v: (+h.z || 0) * j - ((+h.L || 0) - (+p.L || 0)) / 4 }; }).sort(function (a, b) { return b.v - a.v; }), atas = 44, jr = 54, n = Math.max(1, Math.floor((H - atas - 40) / jr)), ujung = [], kx = xSmp3(kamSmp3(p), w), tg = H / 2, tk = kamSmp3(p);
  L.forEach(function (o, i) { o.x = xSmp3(o.v, w); var a = 0; while (a < n && ujung[a] !== undefined && o.x - ujung[a] < 50) a++; if (a >= n) a = i % n; ujung[a] = o.x; o.y = atas + a * jr; });
  var sig = L.map(function (o) { return o.h.id; }).join() + p.id + w + 'x' + H; if (z.smp !== sig || !k.firstChild) { z.smp = sig; k.innerHTML = '<svg aria-hidden="true"></svg><small class="ki">Dekat</small><small class="ka">Jauh</small><button type="button" class="km" data-km="1" aria-label="Kamera. Seret untuk maju atau mundur">' + ik('video') + '</button>' + L.map(function (o) { return '<button type="button" class="kt" data-id="' + o.h.id + '" aria-label="' + esc(namaHias(o.h.aset, o.h)) + '">' + gbr3(o.h) + '</button>'; }).join(''); isiMedia(k); }
  var g = '<line class="t" x1="' + xSmp3(0, w) + '" x2="' + xSmp3(0, w) + '" y1="34" y2="' + (H - 30) + '"/><path class="v" d="M' + kx + ' ' + tg + 'L' + w + ' ' + (tg - (w - kx) * .5) + 'V' + (tg + (w - kx) * .5) + 'Z"/>' + L.map(function (o) { return '<line class="' + (o.h.id === z.h ? 'on' : o.v > tk - 22 ? 'lw' : '') + '" x1="' + o.x + '" x2="' + o.x + '" y1="30" y2="' + (H - 26) + '"/>'; }).join('');
  $('svg', k).innerHTML = g; var km = $('.km', k); km.style.left = kx + 'px'; km.style.top = tg + 'px'; L.forEach(function (o) { var b = $('.kt[data-id="' + o.h.id + '"]', k); if (!b) return; b.style.left = o.x + 'px'; b.style.top = o.y + 'px'; b.classList.toggle('on', o.h.id === z.h); b.classList.toggle('lw', o.v > tk - 22); });
}
function pasangSamping3(z) {
  var k = $('.s3sp', z.el), G = null, tb = document.createElement('button'); tb.type = 'button'; tb.className = 's3mr'; tb.dataset.s = 'miring'; tb.innerHTML = ik('kubus') + '<span>Lihat miring</span>'; $('.s3k', z.el).appendChild(tb);
  k.addEventListener('pointerdown', function (e) { var b = e.target.closest('.kt,.km'), h; if (!b || !z.S || e.button) return; e.preventDefault(); henti3s(); h = b.dataset.id && z.b.hiasan.filter(function (y) { return y.id === b.dataset.id; })[0]; G = { b: b, h: h, x: e.clientX, gerak: false, v0: h ? (+h.z || 0) : kamSmp3(kini3()) }; try { k.setPointerCapture(e.pointerId); } catch (x) { } });
  k.addEventListener('pointermove', function (e) {
    if (!G) return; var dx = e.clientX - G.x, w = k.clientWidth, v, p = kini3(), j = +z.b.kam.kuat || 1; if (!G.gerak) { if (Math.abs(dx) < 4) return; if (G.h && G.h.kunci) { G = null; return bisik3('Elemen ini dikunci', true); } G.gerak = true; catat3(); if (G.h) { z.h = G.h.id; pisah3s(G.h); z.h = G.h.id; z.basi = 1; } else { acuanIsi3(p); if (p.g) p.m = 1; } }
    if (G.h) { v = G.v0 - dx / (w - 52) * (SMP3.a - SMP3.b) / j; if (z.jaga && +G.h.L === +p.L) tetapSmp3(G.h, p, v); else if (z.jaga && !G.h.L && !p.L) tetapSmp3(G.h, p, v); else setZ3(G.h, v); bisik3(tulis3(G.h.z, 'z'), true); }
    else { v = Math.max(62.5, Math.min(400, G.v0 - dx / (w - 52) * (SMP3.a - SMP3.b))); p.s = Math.round(Math.max(.6, Math.min(4, 250 / v)) * 1000) / 1000; bisik3('Kamera ' + tulisZoom3(p), true); } samping3();
  });
  var habis = function () { if (!G) return; var g = G; G = null; z.kk = ''; if (g.gerak) { ulang3(); gambar3(); } else if (g.h) pilih3(z.h === g.h.id ? '' : g.h.id); }; k.addEventListener('pointerup', habis); k.addEventListener('pointercancel', habis);
}
/* di tampilan samping ukuran unsur tidak ikut dibengkokkan, jadi letaknya di layar bisa dihitung langsung */
function tetapSmp3(h, p, v) { tetap3(h, p, p, v); var e = elH3(h.id); if (e) St3.S.gayaHiasan(e, h); }

/* ---------- kedalaman per kelompok: Depan, Tengah, Belakang */
var KEL3 = [['depan', 'Depan', 45, 85], ['tengah', 'Tengah', -20, 15], ['belakang', 'Belakang', -85, -45]];
function tebakKel3(h, i, n, B) { var nm = String(namaHias(h.aset, h) || '').toLowerCase(), luas = B && (B.b[2] - B.b[0]) * (B.b[3] - B.b[1]); if (/latar|background|\bbg\b|langit|belakang|back/.test(nm)) return 'belakang'; if (/depan|front|daun|bunga|foreground/.test(nm)) return 'depan'; if (/pengantin|mempelai|pasangan|orang|couple|foto|pria|wanita/.test(nm)) return 'tengah'; if (B && luas > .985) return 'belakang'; return n < 2 ? 'tengah' : i === 0 ? 'belakang' : i === n - 1 && n > 2 ? 'depan' : 'tengah'; }
function aturDalam3(ids) {
  var z = St3, p = kini3(), L = (ids ? ids.map(function (i) { return z.b.hiasan.filter(function (h) { return h.id === i; })[0]; }) : isiAdegan3(p).slice().sort(function (a, b) { return a.z - b.z; })).filter(function (h) { return h && !h.lekat; }); if (!L.length) return;
  Promise.all(L.map(function (h) { return ids && Media.urai(h.aset) ? batasGambar(h.aset) : null; })).then(function (B) {
    if (St3 !== z) return; var K = L.map(function (h, i) { return ids ? tebakKel3(h, i, L.length, B[i]) : h.z > 30 ? 'depan' : h.z < -32 ? 'belakang' : 'tengah'; });
    Modal.buka({ judul: 'Depan, tengah, atau belakang?', tombol: 'Pakai', isi: '<div class="kl3"><p class="kcl redup">Jaraknya dihitung otomatis dan tetap bisa digeser.</p>' + L.map(function (h, i) { return '<div class="kl3b">' + gbr3(h) + '<span class="potong">' + esc(namaHias(h.aset, h)) + '</span><div class="s3s" data-i="' + i + '">' + KEL3.map(function (k) { return '<button type="button" data-kel="' + k[0] + '" class="' + (K[i] === k[0] ? 'on' : '') + '" aria-pressed="' + (K[i] === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>',
      pasang: function (f) { f.addEventListener('click', function (e) { var b = e.target.closest('[data-kel]'); if (!b) return; K[+b.parentNode.dataset.i] = b.dataset.kel; Array.from(b.parentNode.children).forEach(function (y) { y.classList.toggle('on', y === b); y.setAttribute('aria-pressed', y === b); }); }); },
      kirim: function () { if (St3 !== z) return; henti3s(); if (z.v === 'tum') satu3(); catat3(); KEL3.forEach(function (k) { var G = L.filter(function (h, i) { return K[i] === k[0] && z.b.hiasan.indexOf(h) > -1; }); G.forEach(function (h, i) { pisah3s(h); var v = G.length < 2 ? (k[2] + k[3]) / 2 : k[2] + (k[3] - k[2]) * i / (G.length - 1); if ((+h.L || 0) === (+p.L || 0)) tetap3(h, p, p, v); else setZ3(h, v); }); }); ulang3(); gambar3(); toast('Kedalaman diatur. Lihat di tab Samping.'); } });
  });
}

/* ---------- mengganti gambar: letak, kedalaman, adegan, dan animasinya tetap. Bila gambar lama dipakai juga di tempat lain, bisa diganti sekaligus */
function isiGambar3(h) { return Bentuk.nama(h.aset) ? (h.bt || {}).foto || '' : h.aset; }
function pasangGambar3(h, r, A, B) { var z = St3, S = z.S.tiga.cari(z.b.id); if (Bentuk.nama(h.aset)) { BingkaiFoto.lepas(h, z.x.d); h.bt = BingkaiFoto.pasang(h.bt || {}, r); } else { if (Media.urai(h.aset) || /^orn:/.test(h.aset)) pasPengganti(h, elH3(h.id), S.clientWidth, S.clientHeight, A, B); h.aset = r; delete h.warna; delete h.rasioAset; } }
function gantiGambar3() {
  var z = St3, h = hs3(); if (!h) return; pilihPengganti('Ganti gambar', function (r) {
    if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; var lama = isiGambar3(h); Promise.all([batasGambar(h.aset), batasGambar(r)]).then(function (q) {
      if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; henti3s(); catat3(); pasangGambar3(h, r, q[0], q[1]); ulang3(); gambar3();
      var L = lama && lama !== r ? z.b.hiasan.filter(function (y) { return y !== h && y.aset !== 'teks' && isiGambar3(y) === lama; }) : []; if (!L.length) return;
      toast('Gambar lama masih dipakai di ' + L.length + ' tempat lain', '', 'Ganti semua', function () { if (St3 !== z) return; L = L.filter(function (y) { return z.b.hiasan.indexOf(y) > -1 && isiGambar3(y) === lama; }); if (!L.length) return; henti3s(); catat3(); L.forEach(function (y) { pasangGambar3(y, r, q[0], q[1]); }); ulang3(); gambar3(); });
    });
  });
}

/* ---------- peringatan gambar buram: ukuran berkas dibanding ukuran tampilnya di HP tamu (layar 2x) */
/* hanya gambar yang benar-benar tampak di depan yang diperiksa, bukan yang tertutup gambar lain */
function buramDi3() { var w = lebarHP3(), t = tinggiHP3(), L = []; [[.5, .5], [.3, .35], [.7, .35], [.3, .7], [.7, .7]].forEach(function (p) { var e = kena3(w * p[0], t * p[1])[0], h = e && e.dataset.h && e.__h; if (h && L.indexOf(h) < 0) L.push(h); }); return L; }
function buram3() {
  var z = St3, k = $('.s3k', z.el), e = $('.s3br', k), h = null, p = z.kini, q; if (!z.main && !z.raf && z.v === 'kam' && p && zoomKam3(p) > 1.5) buramDi3().some(function (y) { var a = elH3(y.id), i = a && a.querySelector('.hs-u img'), r; if (!i || !i.naturalWidth || /^data:image\/svg|\.svg/.test(i.currentSrc || '') || a.style.visibility === 'hidden') return false; q = z.S.tiga.skala(y, z.b.kam, p).s * i.offsetWidth * 2 / i.naturalWidth; if (q < 2.6) return false; r = a.getBoundingClientRect(); if (r.right < 0 || r.bottom < 0 || r.left > lebarHP3() || r.top > tinggiHP3()) return false; h = y; return true; });
  if (!h) { if (e) e.remove(); return; } if (!e) { e = document.createElement('p'); e.className = 's3br'; k.appendChild(e); } e.textContent = namaHias(h.aset, h) + ' akan terlihat buram sedekat ini. Pakai foto yang lebih besar.';
}

Object.assign(Tindak3, {
  bidik: function () { var z = St3; henti3s(); if (z.bidik) { bidik3(false); return gambar3(); } z.v = 'kam'; z.m = 'kam'; z.h = ''; tatap3(); bidik3(true); if (innerWidth <= 900) z.lipat = true; gambar3(); },
  sendiri: function () { var z = St3; z.sendiri = z.sendiri ? 0 : 1; gambar3(); bisik3(z.sendiri ? 'Hanya gambar ini yang bergeser. Yang lain aman' : 'Semua gambar bisa dipilih lagi', true); },
  dalam: function () { aturDalam3(); },
  miring: function () { var z = St3; z.miring = z.miring ? 0 : 1; $('.s3mr span', z.el).textContent = z.miring ? 'Lihat samping' : 'Lihat miring'; tatap3(); samping3(); }
});
