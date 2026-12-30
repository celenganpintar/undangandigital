/* editor-lapis.js — lapisan satu halaman seperti di Photoshop: gambar, teks, dan isi bawaan dalam satu urutan depan-belakang.
   Susunan biasa: hiasan belakang → isi bawaan → hiasan depan. Bila isi bawaan diselipkan di antara gambar, urutannya disimpan di b.lap (belakang → depan). */
function lapis3(b) { return !!(b.kam && b.kam.on); }
function zLapis(h) { return Gerak.angka(h.z === '' || h.z === null ? undefined : h.z, -100, 100, h.depan ? 40 : -40); }
function blokLapis(b) { var S = elBag(b.id), B = S ? Array.from(S.querySelectorAll('[data-k]')).map(function (e) { return e.dataset.k; }) : [], d = function (k) { return ((b.blok || {})[k] || {}).depan ? 1 : 0; }; return B.filter(function (k, i) { return B.indexOf(k) === i; }).sort(function (x, y) { return d(x) - d(y); }).map(function (k) { return 'k:' + k; }); }
/* semua unsur dari paling belakang ke paling depan */
function urutLapis(b) {
  var H = b.hiasan, B = blokLapis(b), kunci = function (h) { return 'h:' + h.id; }; if (lapis3(b)) { var Z = H.slice().sort(function (x, y) { return zLapis(x) - zLapis(y) || H.indexOf(x) - H.indexOf(y); }); return Z.filter(function (h) { return zLapis(h) <= 0; }).map(kunci).concat(B, Z.filter(function (h) { return zLapis(h) > 0; }).map(kunci)); }
  var semua = H.filter(function (h) { return !h.depan; }).map(kunci).concat(B, H.filter(function (h) { return h.depan; }).map(kunci)); if (!Array.isArray(b.lap)) return semua; var L = b.lap.filter(function (k, i) { return semua.indexOf(k) > -1 && b.lap.indexOf(k) === i; }), sisa = semua.filter(function (k) { return L.indexOf(k) < 0; }), bw = sisa.filter(function (k) { return k[0] === 'h' && !objekHias(b, k).depan; }), bl = sisa.filter(function (k) { return k[0] === 'k'; }), i = L.findIndex(function (k) { return k[0] === 'k'; });
  L.splice.apply(L, [i < 0 ? L.length : i, 0].concat(bl)); return bw.concat(L, sisa.filter(function (k) { return bw.indexOf(k) < 0 && bl.indexOf(k) < 0; }));
}
function objekHias(b, ky) { return b.hiasan.filter(function (h) { return 'h:' + h.id === ky; })[0] || {}; }
function simpanLapis(b, L) {
  var B = blokLapis(b), K1 = L.filter(function (k) { return k[0] === 'k'; }), i0 = L.findIndex(function (k) { return k[0] === 'k'; }), i1 = K1.length ? L.lastIndexOf(K1[K1.length - 1]) : -1, H = b.hiasan, urut = function (x, y) { return L.indexOf('h:' + x.id) - L.indexOf('h:' + y.id); };
  if (lapis3(b)) {      // di halaman 3D urutan ditentukan jarak ke kamera: jarak yang ada dibagikan ulang menurut susunan baru
    var bagi = function (A, depan) { var z = A.map(function (h) { var v = zLapis(h); return depan ? Math.max(5, v > 0 ? v : 20) : Math.min(-5, v < 0 ? v : -20); }).sort(function (x, y) { return x - y; }); A.forEach(function (h, i) { h.z = z[i]; h.depan = depan ? 1 : 0; }); }; H.sort(urut);
    bagi(H.filter(function (h) { return i0 < 0 ? zLapis(h) <= 0 : L.indexOf('h:' + h.id) < i0; }), false); bagi(H.filter(function (h) { return i0 < 0 ? zLapis(h) > 0 : L.indexOf('h:' + h.id) > i0; }), true); return;
  }
  H.sort(urut); H.forEach(function (h) { h.depan = i1 < 0 || L.indexOf('h:' + h.id) > i1 ? 1 : 0; }); if (!K1.length || (i1 - i0 + 1 === K1.length && K1.join() === B.join())) delete b.lap; else b.lap = L.slice(0, 199);
}
function tindih(a, z) { if (!a || !z) return false; var r = a.getBoundingClientRect(), q = z.getBoundingClientRect(); return r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1; }
function elKy(ky) { return ky[0] === 'h' ? elHs(ky.slice(2)) : E.S.elBlok(E.b, ky.slice(2)); }
/* arah: 1 = melewati satu unsur di depannya, -1 = di belakangnya, 'atas'/'bawah' = ujung. Yang dilewati adalah unsur yang bertindihan. */
function geserLapis(arah) {
  var b = bg(), P = kunciKini(), L = urutLapis(b); P = L.filter(function (k) { return P.indexOf(k) > -1; }); if (!P.length) return; var sisa = L.filter(function (k) { return P.indexOf(k) < 0; }), naik = arah === 1 || arah === 'atas', tepi = naik ? L.slice(L.length - P.length) : L.slice(0, P.length); if (tepi.join() === P.join()) return toast(naik ? 'Sudah paling depan.' : 'Sudah paling belakang.');
  var U = naik ? L : L.slice().reverse(), m = Math.max.apply(null, P.map(function (k) { return U.indexOf(k); })), lanjut2 = U.slice(m + 1).filter(function (k) { return P.indexOf(k) < 0; }), t; if (!lanjut2.length) { t = naik ? sisa[sisa.length - 1] : sisa[0]; } else if (arah === 1 || arah === -1) {
    t = lanjut2.filter(function (k) { return P.some(function (p) { return tindih(elKy(p), elKy(k)); }); })[0] || lanjut2[0]; if (t[0] === 'k' && P[0][0] === 'h' && !b.lap) { var bl = lanjut2.filter(function (k) { return k[0] === 'k'; }); t = bl[bl.length - 1]; } } else t = lanjut2[lanjut2.length - 1];
  catat(); sisa.splice(sisa.indexOf(t) + (naik ? 1 : 0), 0); var i = sisa.indexOf(t) + (naik ? 1 : 0); simpanLapis(b, sisa.slice(0, i).concat(P, sisa.slice(i))); gambarBagian(); gambarKiri(); berubah();
}
Aksi.hsDepan = function () { geserLapis(1); }; Aksi.hsBelakang = function () { geserLapis(-1); }; Aksi.hsPalingDepan = function () { geserLapis('atas'); }; Aksi.hsPalingBelakang = function () { geserLapis('bawah'); };
function tombolLapis() { return '<div class="ubn lpb">' + [['atas2', 'Paling depan', 'hsPalingDepan'], ['depan', 'Maju', 'hsDepan'], ['belakang', 'Mundur', 'hsBelakang'], ['bawah2', 'Paling belakang', 'hsPalingBelakang']].map(function (x) { return '<button type="button" data-a="' + x[2] + '">' + ik(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>'; }
Aksi.blLapis = function (b) { Pop.buka(b, 'lapis', '<b>Depan – belakang</b>' + tombolLapis() + '<button type="button" class="tb k" data-a="edLapisan">' + ik('lapis') + 'Lihat semua lapisan</button>'); };

/* ---------- panel: baris paling atas = paling depan, semuanya bisa ditarik */
Aksi.edLapisan = function () { Pop.tutup(); if (E.gw && innerWidth <= 900) Aksi.gwTutup(); E.kiri = 'lapis'; gambarKiri(); bukaPanel('kr'); var o = $('#lp .on'); if (o) o.scrollIntoView({ block: 'center' }); };
function panelLapisan() {
  var b = bg(), pil = kunciKini(), S = elBag(), kc = function (a, at, i, l) { return '<button class="kc" data-a="' + a + '" ' + at + ' aria-label="' + l + '" title="' + l + '">' + ik(i) + '</button>'; };
  var baris = function (ky) {
    var h = ky[0] === 'h' ? objekHias(b, ky) : null, k = ky.slice(2), o = h || (b.blok || {})[k] || {}, e = h ? null : S && E.S.elBlok(b.id, k), t = e && teksBlok(k) ? e.textContent.replace(/\u200B/g, '').replace(/\s+/g, ' ').trim() : ''; if (!h && !e) return '';
    return '<div class="bgn ' + (pil.indexOf(ky) > -1 ? 'on ' : '') + (o.sembunyi ? 'mati ' : '') + (o.grup ? 'ber' : '') + '" data-id="' + esc(ky) + '"><span class="pg" data-pegang title="Tarik untuk mengubah urutan">' + ik('geser') + '</span><button class="nm" data-a="lpPilih" data-ky="' + esc(ky) + '"><span class="orn1">' + (h ? gbrHias(h.aset, h.warna) : ik(t ? 'huruf' : /^(wf|ft|sbk|amp|gal)/.test(k.split('_').pop()) ? 'foto' : 'kotak')) + '</span><span class="potong">' + esc(h ? namaHias(h.aset, h) : t.slice(0, 30) || namaBlok(k)) + '</span></button>' + (h ? kc('hsNama', 'data-id="' + h.id + '"', 'edit', 'Ubah nama') + kc('hsMata', 'data-id="' + h.id + '"', o.sembunyi ? 'mati' : 'mata', 'Tampilkan atau sembunyikan') + kc('hsKunci', 'data-id="' + h.id + '"', h.kunci ? 'kunci' : 'kunci2', 'Kunci atau buka kunci') : kc('lpMata', 'data-k="' + esc(k) + '"', o.sembunyi ? 'mati' : 'mata', 'Tampilkan atau sembunyikan')) + '</div>';
  };
  return judulPanel('Lapisan', 'Paling atas = paling depan. Tarik untuk mengubah urutan.') + (pil.length ? tombolLapis() : '') + '<p class="kcl redup ket-x" style="margin:0">Ketuk dua kali namanya, atau tekan pensil, untuk memberi nama sendiri.</p><div class="tumpuk" style="gap:7px" id="lp">' + urutLapis(b).reverse().map(baris).join('') + '</div>';
}
function pasangLapis(l) {
  if (!l) return; l.addEventListener('dblclick', function (e) { var k = e.target.closest('.nm') && e.target.closest('.bgn'); if (k && k.dataset.id[0] === 'h') Aksi.hsNama({ dataset: { id: k.dataset.id.slice(2) } }); }); l.addEventListener('pointerdown', function (e) {
    var p = e.target.closest('[data-pegang]'); if (!p) return; e.preventDefault(); var k = p.closest('.bgn'), W = $('#ek'), kv = $('#kv iframe'), ids = function () { return Array.from(l.children).map(function (x) { return x.dataset.id; }); }, a0 = ids().join(), x = E; k.classList.add('angkat'); kv.style.pointerEvents = 'none';
    var g = function (m) { var t = null; Array.from(l.children).forEach(function (x) { if (x === k || t) return; var r = x.getBoundingClientRect(); if (m.clientY < r.top + r.height / 2) t = x; }); if (k.nextElementSibling !== t) l.insertBefore(k, t); var s = W.getBoundingClientRect(); if (m.clientY > s.bottom - 40) W.scrollTop += 9; if (m.clientY < s.top + 40) W.scrollTop -= 9; };
    var s = function () { removeEventListener('pointermove', g); removeEventListener('pointerup', s); removeEventListener('pointercancel', s); kv.style.pointerEvents = ''; k.classList.remove('angkat'); if (E !== x || !l.isConnected) return; var a = ids(); if (a.join() === a0) return; catat(); simpanLapis(bg(), a.reverse()); gambarBagian(); berubah(); gambarKiri(); };
    addEventListener('pointermove', g); addEventListener('pointerup', s); addEventListener('pointercancel', s);
  });
}
/* yang lebih depan di titik yang sama: hiasan a atau isi bawaan k */
function hiasDiDepan(bid, a, k) { var L = urutLapis(bg(bid)); return L.indexOf('h:' + a.dataset.h) > L.indexOf('k:' + k); }
