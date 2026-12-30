/* bentuk.js — elemen bentuk (kotak, bundar, hati, dan lain-lain) yang bisa diisi foto atau warna. Disimpan sebagai hiasan: aset 'btk:nama', pengaturannya di h.bt */
var Bentuk = (function () {
  var angka = function (v, a, b, d) { v = parseFloat(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }, warna = function (v) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v : ''; };
  /* titik kurva → persen, dirapatkan ke kotak 100 × 100 */
  function pas(t) { var x = t.map(function (p) { return p[0]; }), y = t.map(function (p) { return p[1]; }), a = Math.min.apply(0, x), b = Math.max.apply(0, x), c = Math.min.apply(0, y), d = Math.max.apply(0, y); return t.map(function (p) { return [+((p[0] - a) / (b - a) * 100).toFixed(2), +((p[1] - c) / (d - c) * 100).toFixed(2)]; }); }
  function putar(n, f) { var t = []; for (var i = 0; i < n; i++) { var s = i / n * Math.PI * 2 - Math.PI / 2; t.push(f(s, i)); } return pas(t); }
  function segi(n, g) { return putar(n, function (s) { return [Math.cos(s + (g || 0)), Math.sin(s + (g || 0))]; }); }
  function kubahLancip() { var k = [], i, u, v; for (i = 0; i <= 24; i++) { u = i / 24; v = 1 - u; k.push([3 * v * u * u * 40 + u * u * u * 50, v * v * v * 40 + 3 * v * v * u * 16 + 3 * v * u * u * 17]); } return [[0, 100]].concat(k, k.slice(0, -1).reverse().map(function (p) { return [100 - p[0], p[1]]; }), [[100, 100]]); }
  function daun() { var t = [], i, s; for (i = 0; i <= 24; i++) { s = i / 24 * Math.PI / 2; t.push([100 - 100 * Math.cos(s), 100 - 100 * Math.sin(s)]); } for (i = 0; i <= 24; i++) { s = i / 24 * Math.PI / 2; t.push([100 * Math.cos(s), 100 * Math.sin(s)]); } return t; }
  /* r: sudut membulat lewat CSS; p: titik-titik tepi; t: tinggi bawaan (% dari lebar) */
  var D = {
    kotak: { label: 'Kotak', t: 100, sudut: 0 }, 'kotak-bulat': { label: 'Kotak bulat', t: 100, sudut: 12 }, potret: { label: 'Potret', t: 133, sudut: 5 },
    bundar: { label: 'Bundar', t: 100, r: function () { return '50%'; } }, oval: { label: 'Oval', t: 133, r: function () { return '50%'; } },
    kubah: { label: 'Lengkung', t: 140, r: function (t) { return '50% 50% 0 0 / ' + Math.min(100, 5000 / t) + '% ' + Math.min(100, 5000 / t) + '% 0 0'; } }, 'kubah-lancip': { label: 'Kubah', t: 145, p: kubahLancip() },
    daun: { label: 'Daun', t: 100, p: daun() },
    hati: { label: 'Hati', t: 92, p: putar(96, function (s) { var a = s + Math.PI / 2; return [16 * Math.pow(Math.sin(a), 3), -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }) },
    bunga: { label: 'Bunga', t: 100, p: putar(128, function (s) { var r = .84 + .16 * Math.abs(Math.cos(4 * s)); return [r * Math.cos(s), r * Math.sin(s)]; }) },
    wajik: { label: 'Wajik', t: 120, p: segi(4) }, 'segi-enam': { label: 'Segi enam', t: 115, p: segi(6) }, 'segi-delapan': { label: 'Segi delapan', t: 100, p: segi(8, Math.PI / 8) },
    bintang: { label: 'Bintang', t: 95, p: putar(10, function (s, i) { var r = i % 2 ? .45 : 1; return [r * Math.cos(s), r * Math.sin(s)]; }) }, segitiga: { label: 'Segitiga', t: 88, p: [[50, 0], [100, 100], [0, 100]] }
  };
  function nama(aset) { var q = /^btk:([a-z-]{2,20})$/.exec(aset || ''); return q && Object.prototype.hasOwnProperty.call(D, q[1]) ? q[1] : ''; }
  function poli(p) { return 'polygon(' + p.map(function (x) { return x[0].toFixed(2) + '% ' + x[1].toFixed(2) + '%'; }).join(',') + ')'; }
  function svgTitik(p) { return p.map(function (x) { return x[0].toFixed(2) + ',' + x[1].toFixed(2); }).join(' '); }
  var BAYANG = { halus: 'drop-shadow(0 3px 8px rgba(0,0,0,.22))', kuat: 'drop-shadow(0 6px 16px rgba(0,0,0,.42))' };
  /* foto digeser bebas atau lebih kecil dari bingkai (v2.19): letaknya dihitung dari ukuran asli foto. Tanpa itu, cara lama tetap dipakai persis.
     z = besar terhadap ukuran yang pas memenuhi bingkai; ox, oy = geseran dalam % lebar dan tinggi bingkai */
  function letak(f, c, t) {
    var s = f.style, z = angka(c.z, .1, 6, 1), ox = angka(c.ox, -400, 400, 0), oy = angka(c.oy, -400, 400, 0), bebas = z < 1 || z > 4 || ox || oy || c.utuh, r, w, h; f.__letak = bebas ? function () { letak(f, c, t); } : null;
    if (!f.__dengar) { f.__dengar = 1; f.addEventListener('load', function () { if (f.__letak) f.__letak(); }); }
    r = bebas && f.naturalWidth ? f.naturalHeight / f.naturalWidth : 0; if (!r) { if (s.position) ['position', 'width', 'height', 'left', 'top', 'maxWidth', 'objectFit'].forEach(function (k) { s[k] = ''; }); return; }
    if (c.utuh) { z = Math.min(100, t / r) / Math.max(100, t / r); ox = 0; oy = (100 - Math.max(100, t / r) * z * r * 100 / t) / 2; }      // foto tanpa latar: utuh, berdiri di dasar bingkai
    w = Math.max(100, t / r) * z; h = w * r * 100 / t; s.position = 'absolute'; s.maxWidth = 'none'; s.objectFit = 'fill'; s.width = w.toFixed(3) + '%'; s.height = h.toFixed(3) + '%'; s.left = ((100 - w) * (c.utuh ? 50 : angka(c.px, 0, 100, 50)) / 100 + ox).toFixed(3) + '%'; s.top = ((100 - h) * (c.utuh ? 50 : angka(c.py, 0, 100, 50)) / 100 + oy).toFixed(3) + '%'; s.transform = '';
  }
  /* menggambar atau memperbarui bentuk. buatFoto(ref, zoom) mengembalikan elemen gambar atau null */
  function gaya(e, h, buatFoto) {
    var d = D[nama(h.aset)], c = h.bt && typeof h.bt === 'object' ? h.bt : {}, t = angka(h.rentang || c.t, 2, 2000, d.t), i = e.firstChild, g = e.lastChild, z = angka(c.z, 1, 4, 1), tebal = c.tak ? 0 : angka(c.g, 0, 24, 0), gw = warna(c.gw) || 'var(--aksen)', ref = String(c.foto || '');
    if (!i) { i = document.createElement('div'); i.className = 'bt-i'; g = document.createElement('div'); g.className = 'bt-g'; e.appendChild(i); e.appendChild(g); }
    if (e.__ref !== ref) { e.__ref = ref; i.textContent = ''; e.__img = ref ? buatFoto(ref, z) : null; if (e.__img) i.appendChild(e.__img); }
    var f = e.__img, px = angka(c.px, 0, 100, 50) + '% ' + angka(c.py, 0, 100, 50) + '%', tb = 'calc(var(--w) * ' + tebal / 390 + ')', r = d.p ? '' : d.r ? d.r(t) : 'calc(var(--w) * ' + angka(h.lebar, 3, 200, 30) / 100 * angka(c.sudut, 0, 50, d.sudut) / 100 + ')';
    e.style.aspectRatio = '100 / ' + t; e.style.filter = c.tak ? '' : BAYANG[c.byg] || '';
    if (f) { f.style.objectPosition = px; f.style.transformOrigin = px; f.style.transform = z > 1 ? 'scale(' + z + ')' : ''; letak(f, c, t); }
    e.classList.toggle('bt-kosong', !f && !!(c.tak || c.kosong && !tebal)); e.classList.toggle('bt-foto', !!(f || c.tak));
    i.style.background = c.kosong || c.tak ? 'none' : warna(c.w) || (f ? 'none' : 'var(--aksen)'); i.style.borderRadius = r; i.style.clipPath = i.style.webkitClipPath = d.p ? poli(d.p) : '';
    g.style.borderRadius = r; g.style.border = !d.p && tebal ? tb + ' solid ' + gw : ''; g.innerHTML = d.p && tebal ? '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="' + svgTitik(d.p) + '" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' : '';
    if (g.firstChild) { g.firstChild.firstChild.style.stroke = gw; g.firstChild.firstChild.style.strokeWidth = tb; }
  }
  /* ikon kecil untuk panel editor */
  function ikon(n) { var d = D[n], t = d.t, w = t > 100 ? 100 / t * 80 : 80, hh = t > 100 ? 80 : 80 * t / 100, x = (100 - w) / 2, y = (100 - hh) / 2, a = ' fill="#8FA6CF" stroke="#4A6AA8" stroke-width="2"', s; if (d.p) s = '<polygon points="' + svgTitik(d.p.map(function (p) { return [x + p[0] * w / 100, y + p[1] * hh / 100]; })) + '"' + a + ' stroke-linejoin="round"/>'; else if (n === 'kubah') s = '<path d="M' + x + ' ' + (y + hh) + 'V' + (y + w / 2) + 'a' + w / 2 + ' ' + w / 2 + ' 0 0 1 ' + w + ' 0V' + (y + hh) + 'z"' + a + '/>'; else s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="' + (d.r ? w / 2 : w * d.sudut / 100) + '"' + (d.r ? ' ry="' + hh / 2 + '"' : '') + a + '/>'; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' + s + '</svg>'; }
  /* filter foto: pilihan siap pakai + kecerahan, kontras, warna */
  var SARING = [['', 'Asli', ''], ['hp', 'Hitam putih', 'grayscale(1)'], ['sepia', 'Sepia', 'sepia(.7)'], ['hangat', 'Hangat', 'sepia(.28) saturate(1.3)'], ['dingin', 'Dingin', 'saturate(.85) hue-rotate(14deg) brightness(1.05)'], ['cerah', 'Cerah', 'brightness(1.13) saturate(1.15)'], ['pudar', 'Pudar', 'contrast(.82) brightness(1.12) saturate(.75)'], ['drama', 'Dramatis', 'contrast(1.3) saturate(.8)']];
  function saring(f) { if (!f || typeof f !== 'object') return ''; var x = SARING.filter(function (y) { return y[0] && y[0] === f.p; })[0], c = angka(f.c, 40, 170, 100), k = angka(f.k, 40, 170, 100), s = angka(f.s, 0, 200, 100); return [(x || [])[2], c !== 100 && 'brightness(' + c / 100 + ')', k !== 100 && 'contrast(' + k / 100 + ')', s !== 100 && 'saturate(' + s / 100 + ')'].filter(Boolean).join(' '); }
  return { SARING: SARING, saring: saring, daftar: D, nama: nama, gaya: gaya, ikon: ikon };
})();
