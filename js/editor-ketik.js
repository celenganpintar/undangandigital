/* editor-ketik.js — mengetik langsung di kanvas, gaya berbeda per kata dalam satu kotak, dan data acara sebagai label (tanpa rumus).
   Isi tetap teks biasa berpenanda {{...}} (h.tk); gaya per kata disimpan terpisah sebagai rentang h.tr = [{a, z, w, f, b, i, uk}]. */
var RX_DATA = /\{\{\s*[a-z0-9_]+\s*(?:\|\s*[a-z]+\s*)?\}\}/g, NOL = '\u200B';

/* ---------- daftar data acara yang bisa disisipkan */
function labelData() { var L = { tamu: 'Nama tamu' }; E.jenis.skema.forEach(function (s) { L[s.k] = s.label; }); return L; }
function nilaiData(t) { return U.isi(t, Object.assign({}, St3 && St3.acara || E.d.acara, { tamu: 'Bapak Ahmad & Keluarga' }), labelData()); }
function daftarData() {
  var L = [], f = String(E.jenis.format_judul || ''), S = E.jenis.skema, isi = function (v) { var n = U.isi(v, Object.assign({}, E.d.acara, { tamu: 'Bapak Ahmad & Keluarga' })).trim(); return /[^\s&]/.test(n) ? n : ''; };
  if ((f.match(RX_DATA) || []).length > 1) L.push({ t: /pria/.test(f) ? 'Nama kedua mempelai' : 'Nama di judul', v: f, c: 'pengantin pasangan nama berdua' });
  S.forEach(function (s) { if (/^(foto|tautan)$/.test(s.tipe)) return; L.push({ t: s.label, v: '{{' + s.k + '}}', c: /pria/.test(s.k) ? 'pengantin mempelai suami' : /wanita/.test(s.k) ? 'pengantin mempelai istri' : /ortu/.test(s.k) ? 'ayah ibu bapak' : '', nm: /^(panggilan|nama|ortu|tempat)/.test(s.k) }); if (s.tipe === 'tanggal') L.push({ t: s.label + ' (angka)', v: '{{' + s.k + '|angka}}' }); });
  var i = L.findIndex(function (x) { return /tanggal/.test(x.v); }); L.splice(i < 0 ? L.length : i, 0, { t: 'Nama tamu', v: '{{tamu}}', c: 'undangan kepada' }); L.forEach(function (x) { x.n = isi(x.v); }); return L;
}
function barisData(L, at) { return L.map(function (x) { return '<button type="button" ' + at + ' data-v="' + esc(x.v) + '"><b>' + esc(x.t) + '</b><small class="potong">' + esc(x.n || 'Belum diisi') + '</small></button>'; }).join(''); }

/* ---------- gaya per huruf ↔ rentang */
function gayaPer(tk, tr) { var G = []; Templat.ruas(tk, tr).forEach(function (r) { for (var i = 0; i < r.t.length; i++) G.push(r.g ? JSON.stringify(r.g) : ''); }); return G; }
function rentangGaya(G) { var o = [], i = 0, j; while (i < G.length) { for (j = i + 1; j < G.length && G[j] === G[i]; j++); if (G[i]) o.push(Object.assign({ a: i, z: j }, JSON.parse(G[i]))); i = j; } return o.length ? o.slice(0, 120) : undefined; }
function setGaya(g, k, v) { var o = g ? JSON.parse(g) : {}, n = {}; if (v === undefined || v === '') delete o[k]; else o[k] = v; ['w', 'f', 'b', 'i', 'uk'].forEach(function (y) { if (o[y] !== undefined) n[y] = o[y]; }); return Object.keys(n).length ? JSON.stringify(n) : ''; }

/* ---------- kotak ketik. e = elemen, o = {ambil, simpan, baris, maks, kaya, hias(span, g), selesai} */
/* Tiap kotak ketik memasang satu pendengar di dokumen. Panel sering digambar ulang, jadi kotak yang sudah tidak ada di layar harus dilepas;
   kalau tidak, editor makin berat dan seluruh kanvas lama tertahan di memori. */
var KETIK_HIDUP = [];
function sapuKetik() { KETIK_HIDUP = KETIK_HIDUP.filter(function (k) { if (k.e.isConnected) return true; k.lepas(); return false; }); }
function Ketik(e, o) {
  var s = this, d = e.ownerDocument; s.e = e; s.o = o; s.u = []; s.r = []; s.a = s.z = 0; s.lepasan = []; sapuKetik(); if (e.isConnected) KETIK_HIDUP.push(s);
  var on = function (t, n, f) { t.addEventListener(n, f); s.lepasan.push(function () { t.removeEventListener(n, f); }); };
  e.contentEditable = 'true'; e.spellcheck = false; e.setAttribute('role', 'textbox'); e.setAttribute('autocapitalize', 'sentences'); if (o.baris) e.setAttribute('aria-multiline', 'true');
  /* mengetuk label data: kursor diletakkan sesudahnya, jadi kotak selalu siap diketik */
  on(e, 'click', function (y) { var l = y.target.closest && y.target.closest('.lbd'); if (!l || d.activeElement === e && !d.getSelection().isCollapsed) return; e.focus({ preventScroll: true }); s.atur(s.jarak(l, 0, true)); s.pilih(); });
  on(e, 'beforeinput', function (y) { s.sebelum(y); });
  on(e, 'input', function (y) { y.stopPropagation(); if (s.sendiri) return; var q = s.baca(e); if (q.t.length > o.maks) { q.t = q.t.slice(0, o.maks); q.G = q.G.slice(0, o.maks); s.t = q.t; s.G = q.G; s.lukis(); s.atur(q.t.length); return s.kabari(); } if (q.t === s.t && q.G.join() === s.G.join()) return; s.catat('ketik'); s.t = q.t; s.G = q.G; s.pilih(); s.kabari(); if (!s.susun) s.saran(); });
  on(e, 'compositionstart', function () { s.susun = true; }); on(e, 'compositionend', function () { s.susun = false; s.pilih(); s.saran(); });
  on(e, 'paste', function (y) { y.preventDefault(); s.tempel((y.clipboardData || { getData: function () { return ''; } }).getData('text/plain')); });
  on(e, 'copy', function (y) { s.salin(y); }); on(e, 'cut', function (y) { if (s.salin(y)) s.ganti(s.a, s.z, ''); }); on(e, 'drop', function (y) { y.preventDefault(); }); on(e, 'dragstart', function (y) { y.preventDefault(); });
  on(e, 'keydown', function (y) { s.tombol(y); }); on(d, 'selectionchange', function () { if (s.susun) return; var a = s.a, z = s.z; if (s.pilih() && (a !== s.a || z !== s.z)) { Saran.tutup(s); if (o.geser) o.geser(); } });
  s.muat(true);
}
Ketik.prototype = {
  muat: function (paksa) { var q = this.o.ambil(), tk = String(q.tk === undefined || q.tk === null ? '' : q.tk).replace(/\r/g, ''), G = gayaPer(tk, this.o.kaya ? q.tr : null); if (!paksa && tk === this.t && G.join() === this.G.join()) return; this.t = tk; this.G = G; this.lukis(); this.a = this.z = Math.min(this.a, tk.length); },
  lepas: function () { this.lepasan.forEach(function (f) { f(); }); this.lepasan = []; Saran.tutup(this); },
  /* isi → layar. NOL memberi kursor tempat berpijak di samping label */
  lukis: function () {
    var s = this, e = s.e, d = e.ownerDocument, i = 0; e.textContent = '';
    while (i < s.t.length) { var g = s.G[i], j = i; while (j < s.t.length && s.G[j] === g) j++; var w = e, t = s.t.slice(i, j), m, k = 0; if (g) { w = d.createElement('span'); w.dataset.g = g; if (s.o.hias) s.o.hias(w, JSON.parse(g)); e.appendChild(w); } RX_DATA.lastIndex = 0;
      while ((m = RX_DATA.exec(t))) { w.appendChild(d.createTextNode(m.index > k ? t.slice(k, m.index) : NOL)); var c = d.createElement('span'); c.className = 'lbd'; c.contentEditable = 'false'; c.dataset.t = m[0]; c.textContent = nilaiData(m[0]); w.appendChild(c); w.appendChild(d.createTextNode(NOL)); k = m.index + m[0].length; } if (k < t.length) w.appendChild(d.createTextNode(t.slice(k))); i = j; }
    if (!s.t) e.appendChild(d.createTextNode(NOL)); if (/\n$/.test(s.t)) e.appendChild(d.createElement('br')); e.classList.toggle('ksg', !s.t);
  },
  /* layar → isi */
  baca: function (n) { var t = '', G = []; (function j(x, g) { Array.from(x.childNodes).forEach(function (c) { var v = ''; if (c.nodeType === 3) v = c.data.replace(/\u200B/g, '').replace(/\u00A0/g, ' ').replace(/\r/g, ''); else if (c.nodeType !== 1) return; else if (c.dataset.t) v = c.dataset.t; else { if (/^(DIV|P)$/.test(c.tagName) && t) { t += '\n'; G.push(g); } return j(c, c.dataset.g || g); } t += v; for (var i = 0; i < v.length; i++) G.push(g); }); })(n, ''); return { t: t, G: G }; },
  jarak: function (n, k, akhir) { var e = this.e, r = e.ownerDocument.createRange(), c = (n.nodeType === 1 ? n : n.parentNode).closest('.lbd'); r.setStart(e, 0); if (c && e.contains(c)) { if (akhir) r.setEndAfter(c); else r.setEndBefore(c); } else r.setEnd(n, k); return this.baca(r.cloneContents()).t.length; },
  pilih: function () { var q = this.e.ownerDocument.getSelection(); if (!q || !q.rangeCount || !this.e.isConnected) return false; var r = q.getRangeAt(0); if (!this.e.contains(r.startContainer) || !this.e.contains(r.endContainer)) return false; this.a = this.jarak(r.startContainer, r.startOffset); this.z = r.collapsed ? this.a : Math.max(this.a, this.jarak(r.endContainer, r.endOffset, true)); return true; },
  titik: function (n) {
    var h = null, ak = 0, e = this.e; (function j(x) { for (var i = 0; i < x.childNodes.length && !h; i++) { var c = x.childNodes[i]; if (c.nodeType === 3) { var p = c.data.replace(/\u200B/g, '').length; if (n <= ak + p) { var k = 0, s = n - ak; while (k < c.data.length && (s > 0 || c.data[k] === NOL)) { if (c.data[k] !== NOL) s--; k++; } h = [c, k]; return; } ak += p; } else if (c.nodeType === 1) { if (c.dataset.t) ak += c.dataset.t.length; else j(c); } } })(e);
    return h || [e, e.childNodes.length];
  },
  atur: function (a, z) { this.a = a; this.z = z === undefined ? a : z; var q = this.e.ownerDocument.getSelection(), p = this.titik(this.a), k = this.a === this.z ? p : this.titik(this.z); if (q) q.setBaseAndExtent(p[0], p[1], k[0], k[1]); },
  catat: function (j) { var w = Date.now(), n = { t: this.t, G: this.G, a: this.a, z: this.z }; if (!(j && j === this.uj && w - this.uw < 700)) { this.u.push(n); if (this.u.length > 100) this.u.shift(); } this.r = []; this.uj = j; this.uw = w; },
  mundur: function (d, k) { if (!d.length) return; k.push({ t: this.t, G: this.G, a: this.a, z: this.z }); var n = d.pop(); this.t = n.t; this.G = n.G; this.uj = ''; this.lukis(); this.atur(n.a, n.z); Saran.tutup(this); this.kabari(); },
  kabari: function () { this.e.classList.toggle('ksg', !this.t); this.o.simpan(this.t, rentangGaya(this.G)); },
  ganti: function (a, z, t, j) {
    var g = a < z ? this.G[a] : a > 0 && this.t[a - 1] !== '\n' ? this.G[a - 1] : this.G[a]; if (this.t.length - (z - a) + t.length > this.o.maks) { toast('Tulisan terlalu panjang.', 'salah'); return; }
    this.catat(j); this.t = this.t.slice(0, a) + t + this.t.slice(z); this.G = this.G.slice(0, a).concat(Array.from({ length: t.length }, function () { return g || ''; }), this.G.slice(z)); this.lukis(); this.atur(a + t.length); this.kabari();
  },
  tempel: function (t) { this.pilih(); t = String(t || '').replace(/\r\n?/g, '\n').replace(/\u200B/g, ''); if (!this.o.baris) t = t.replace(/\s*\n\s*/g, ' '); if (t) this.ganti(this.a, this.z, t); },
  salin: function (y) { this.pilih(); if (this.a === this.z || !y.clipboardData) return false; y.preventDefault(); y.clipboardData.setData('text/plain', nilaiData(this.t.slice(this.a, this.z))); return true; },
  /* satu huruf (atau satu label utuh) sebelum / sesudah kursor */
  satu: function (p, maju) { var s = maju ? this.t.slice(p) : this.t.slice(0, p), m = (maju ? /^\{\{[^{}]*\}\}/ : /\{\{[^{}]*\}\}$/).exec(s), L; if (m) return m[0].length; if (!s) return 0; L = window.Intl && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(maju ? s.slice(0, 40) : s.slice(-40)), function (x) { return x.segment; }) : Array.from(s); return (maju ? L[0] : L[L.length - 1]).length; },
  sebelum: function (y) {
    var s = this, t = y.inputType; if (y.isComposing || s.susun || !y.cancelable || /Composition/.test(t)) return; s.pilih(); var a = s.a, z = s.z;
    if (/^insert(Text|ReplacementText|FromPaste|FromDrop|FromYank)$/.test(t)) { var v = y.data; if (v === null || v === undefined) v = y.dataTransfer ? y.dataTransfer.getData('text/plain') : ''; y.preventDefault(); if (t === 'insertReplacementText' && y.getTargetRanges().length) { var q = y.getTargetRanges()[0]; a = s.jarak(q.startContainer, q.startOffset); z = Math.max(a, s.jarak(q.endContainer, q.endOffset, true)); } if (!s.o.baris) v = v.replace(/\n/g, ' '); if (v) { s.ganti(a, z, v, 'ketik'); s.saran(); } return; }
    if (/^insert(Paragraph|LineBreak)$/.test(t)) { y.preventDefault(); if (s.o.baris) s.ganti(a, z, '\n'); Saran.tutup(s); return; }
    if (/^history/.test(t)) { y.preventDefault(); return t === 'historyUndo' ? s.mundur(s.u, s.r) : s.mundur(s.r, s.u); }
    if (/^delete/.test(t)) { y.preventDefault(); if (a === z) { var R = y.getTargetRanges ? y.getTargetRanges()[0] : null, maju = /Forward/.test(t); if (R && !/^deleteContent(Backward|Forward)$/.test(t) && s.e.contains(R.startContainer) && s.e.contains(R.endContainer)) { a = s.jarak(R.startContainer, R.startOffset); z = Math.max(a, s.jarak(R.endContainer, R.endOffset, true)); } if (a === z) { if (maju) z += s.satu(z, true); else a -= s.satu(a); } } if (a !== z) { s.ganti(a, z, '', 'hapus'); s.saran(); } return; }
    if (/^format/.test(t)) y.preventDefault();
  },
  tombol: function (y) {
    var s = this, k = y.key.toLowerCase(), c = (y.ctrlKey || y.metaKey) && !y.altKey; if (c && k === 's') return; y.stopPropagation(); if (s.susun || y.isComposing) return;
    if (Saran.k === s && /^(arrowdown|arrowup|escape|tab|enter)$/.test(k)) { if (k === 'escape') { y.preventDefault(); return Saran.tutup(); } if (k === 'tab' || k === 'enter' && Saran.i >= 0) { y.preventDefault(); return Saran.pakai(Math.max(0, Saran.i)); } if (k !== 'enter') { y.preventDefault(); return Saran.sorot(k === 'arrowdown' ? 1 : -1); } }
    if (k === 'escape') { y.preventDefault(); s.e.blur(); if (s.o.selesai) s.o.selesai(); return; } if (!c) return;
    if (k === 'z') { y.preventDefault(); if (y.shiftKey) s.mundur(s.r, s.u); else s.mundur(s.u, s.r); } else if (k === 'y') { y.preventDefault(); s.mundur(s.r, s.u); } else if (k === 'b' || k === 'i' || k === 'u') { y.preventDefault(); if (s.o.format && k !== 'u') s.o.format(k); }
  },
  /* gaya untuk huruf yang diblok */
  gaya: function (k, v) { var a = this.a, z = this.z; if (a === z) return; this.catat('gaya' + k); this.G = this.G.map(function (g, i) { return i >= a && i < z ? setGaya(g, k, v) : g; }); this.lukis(); this.atur(a, z); this.kabari(); },
  gayaKini: function (k) { var L = this.G.slice(this.a, this.z).map(function (g) { return g ? JSON.parse(g)[k] : undefined; }); return L.every(function (x) { return x === L[0]; }) ? L[0] : undefined; },
  /* kata yang sedang diketik cocok dengan data acara → tawarkan */
  saran: function () {
    if (this.a !== this.z) return Saran.tutup(this); var m = /(?:^|[\s(&,.:"“])(@[\p{L}]*|[\p{L}]{3,})$/u.exec(this.t.slice(0, this.a).replace(RX_DATA, '\n')); if (!m) return Saran.tutup(this); var q = m[1].toLowerCase().replace('@', ''), awal = function (t) { return String(t || '').toLowerCase().split(/[\s()&,.]+/).some(function (w) { return w && w.indexOf(q) === 0; }); };
    var D = daftarData(), L = D.filter(function (x) { return awal(x.t); }); L = L.concat(D.filter(function (x) { return L.indexOf(x) < 0 && (awal(x.c) || x.nm && awal(x.n)); })); if (!L.length) return Saran.tutup(this); Saran.buka(this, L.slice(0, m[1][0] === '@' ? 20 : 6), m[1].length);
  }
};
/* ---------- daftar saran di bawah kursor */
var Saran = {
  k: null, i: -1,
  buka: function (k, L, n) {
    this.tutup(); var d = document.createElement('div'), e = k.e, w = e.ownerDocument.defaultView, r = e.ownerDocument.getSelection().getRangeAt(0).cloneRange(), q; d.className = 'srn'; d.setAttribute('role', 'listbox'); d.setAttribute('aria-label', 'Isi dari data'); d.innerHTML = barisData(L, 'role="option" data-srn'); document.body.appendChild(d); this.k = k; this.L = L; this.n = n; this.i = -1; this.el = d;
    q = r.getClientRects()[0] || e.getBoundingClientRect(); var f = w.frameElement, s = 1, x = 0, y = 0; if (f) { var R = f.getBoundingClientRect(); s = R.width / f.offsetWidth; x = R.left; y = R.top; } var bw = y + q.bottom * s + 6, tg = d.offsetHeight; d.style.left = Math.max(8, Math.min(innerWidth - d.offsetWidth - 8, x + q.left * s - 20)) + 'px'; d.style.top = (bw + tg > innerHeight - 8 ? Math.max(8, y + q.top * s - tg - 6) : bw) + 'px';
    var s0 = this; d.addEventListener('pointerdown', function (z) { z.preventDefault(); z.stopPropagation(); }); d.addEventListener('mousedown', function (z) { z.preventDefault(); }); d.addEventListener('click', function (z) { var b = z.target.closest('[data-srn]'); if (b) s0.pakai(Array.from(d.children).indexOf(b)); });
  },
  sorot: function (a) { var c = this.el.children; this.i = (this.i + a + c.length) % c.length; Array.from(c).forEach(function (b, i) { b.classList.toggle('on', i === Saran.i); }); c[this.i].scrollIntoView({ block: 'nearest' }); },
  pakai: function (i) { var k = this.k, x = this.L[i], n = this.n; this.tutup(); k.susun = false; k.ganti(k.a - n, k.a, x.v); },
  tutup: function (k) { if (!this.el || k && k !== this.k) return; this.el.remove(); this.el = this.k = null; this.i = -1; }
};
document.addEventListener('pointerdown', function (e) { if (Saran.el && !Saran.el.contains(e.target)) Saran.tutup(); }, true); addEventListener('resize', function () { Saran.tutup(); }); addEventListener('hashchange', function () { Saran.tutup(); });

/* ---------- mengetik di kanvas: E.sn = {id, H, k, e} */
function diSunting(e) { return !!(E && E.sn && E.sn.e.contains(e.target)); }
function elIsian(e, v) { var t = U.isi(v, E.d.acara, labelData()).trim(); if (!t) return null; return [e].concat(Array.from(e.querySelectorAll('*'))).filter(function (y) { return !y.closest('.kt') && y.textContent.trim() === t && !Array.from(y.children).some(function (c) { return !c.classList.contains('kt'); }); }).pop() || null; }
function mulaiSunting(ev, semua) {
  if (!E || !E.S || E.rol || E.banyak || modeJalur()) return false; if (E.sn) return true; var x = E, h = hs(), e, p, f, b = bg(), o; x.S.henti3();
  if (h) { if (h.aset !== 'teks' || h.kunci) return false; e = elHs().__tx; } else { var k = blokKini(); f = k && isianBlok(b, k); if (!f) return false; p = 'B.isi.' + f.k; e = elIsian(elBlok(), lihat(p) || ''); if (!e) return false; }
  Pop.tutup(); Menu.tutup(); if (h) { e.__sn = true; e.__rs = null; } delete e.__s; e.removeAttribute('aria-label'); e.style.opacity = e.style.clipPath = ''; if (e.getAnimations) e.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
  var sn = x.sn = { id: h ? h.id : '', b: b.id, H: !!h, e: e, p: p, v0: function () { return sn.k.t; } }; e.classList.add('snt'); x.doc.body.classList.add('snting');
  o = { baris: h || f.t === 'paragraf', maks: h ? 3000 : f.t === 'paragraf' ? 3000 : 500, kaya: !!h, selesai: akhiriSunting, geser: geserSunting, hias: function (s, g) { x.w.Undangan.gayaRuas(s, g); },
    ambil: function () { return h ? h : { tk: lihat(p) }; },
    simpan: function (tk, tr) {
      catat(h ? 'H.tk' : p); if (h) { var a = elHs(), S = a.closest('.bag'); if (h.dasar) { h.y = bulat(tinggiDari(a, h, a.closest('.und').clientWidth, S.clientHeight)); h.dasar = 0; } h.tk = tk; if (tr) h.tr = tr; else delete h.tr; x.S.gayaHiasan(a, h); posisiTertutup(); } else tulis(p, tk);
      sn.ubah = true; berubah(); segarkanIsian(h ? 'H.tk' : p, sn.k);
    },
    format: function (k) { var P = (h ? 'H.ts.' : 'T.') + (k === 'b' ? 'tebal' : 'miring'), g = gayaTulisan(); catat(); tulis(P, g && g.g[k === 'b' ? 'tebal' : 'miring'] ? 0 : 1); terapkan(P, true); } };
  sn.k = new Ketik(e, o); e.focus({ preventScroll: true }); if (innerWidth <= 900) Aksi.edLipat();
  var r = null; if (ev && !semua) { if (x.doc.caretPositionFromPoint) { var c = x.doc.caretPositionFromPoint(ev.clientX, ev.clientY); if (c) r = [c.offsetNode, c.offset]; } else if (x.doc.caretRangeFromPoint) { var q = x.doc.caretRangeFromPoint(ev.clientX, ev.clientY); if (q) r = [q.startContainer, q.startOffset]; } }
  if (semua) sn.k.atur(0, sn.k.t.length); else sn.k.atur(r && e.contains(r[0]) ? sn.k.jarak(r[0], r[1], true) : sn.k.t.length); if (innerWidth <= 900) setTimeout(function () { if (x.sn === sn) x.w.scrollTo({ top: x.w.scrollY + e.getBoundingClientRect().top - 70, behavior: 'smooth' }); }, 60); gambarBilah(); return true;
}
function akhiriSunting() {
  var x = E, sn = x && x.sn; if (!sn) return; x.sn = null; sn.k.lepas(); var e = sn.e; e.__sn = false; e.contentEditable = 'inherit'; e.removeAttribute('contenteditable'); e.removeAttribute('role'); e.classList.remove('snt', 'ksg'); if (x.doc) { x.doc.body.classList.remove('snting'); var q = x.doc.getSelection(); if (q) q.removeAllRanges(); } if (x.doc && x.doc.activeElement === e) e.blur();
  var b = x.d.bagian.filter(function (y) { return y.id === sn.b; })[0]; if (!b) return;
  if (sn.H) { var i = b.hiasan.findIndex(function (y) { return y.id === sn.id; }), h = b.hiasan[i], a = elHs(sn.id); if (!h) return; if (!h.tk.trim()) { b.hiasan.splice(i, 1); if (x.h === sn.id) x.h = ''; gambarBagian(b.id); gambarKiri(); gambarKanan(); berubah(); return; } if (a && a.__tx === e) { e.__rs = null; e.textContent = ''; x.S.gayaHiasan(a, h); if (sn.ubah) { jangkar(a, h, a.closest('.und').clientWidth, a.closest('.bag').clientHeight); x.S.gayaHiasan(a, h); } if (x.h === sn.id) tandaiTertutup(); } }
  else if (e.isConnected) { var t = U.isi(sn.v0(), x.d.acara, labelData()).trim(); if (t) { e.textContent = t; if (x.k) posisiBk(); } else gambarBagian(b.id); }
  gambarBilah();
}
/* bilah & panel mengikuti gaya huruf yang diblok; digambar ulang hanya bila gayanya memang lain */
var geserSunting = tunda(function () { if (!E || !E.sn || !E.sn.H) return; var k = E.sn.k, g = JSON.stringify([k.a !== k.z && k.z - k.a < k.t.length, ['w', 'f', 'b', 'i', 'uk'].map(function (n) { return k.gayaKini(n); })]); if (g === E.sn.gy) return; E.sn.gy = g; gambarBilah(); var f = document.activeElement; if (E.kanan === 'teks' && !(f && f.closest && f.closest('.ep-kanan'))) gambarKanan(); }, 90);
/* gaya yang bisa berlaku untuk sebagian huruf; bila seluruh tulisan diblok, gayanya milik kotak */
var GAYA_RUAS = { 'H.ts.w': 'w', 'H.ts.f': 'f', 'H.ts.tebal': 'b', 'H.ts.miring': 'i', 'H.ts.uk': 'uk' };
function diblok(p) { return GAYA_RUAS[p] && E && E.sn && E.sn.H && E.sn.k.a !== E.sn.k.z && E.sn.k.z - E.sn.k.a < E.sn.k.t.length ? E.sn.k : null; }
function lihatRuas(p) { var v = diblok(p).gayaKini(GAYA_RUAS[p]), h = hs(); if (v === undefined) return (h.ts || {})[p.slice(5)]; return p === 'H.ts.uk' ? bulat(((h.ts || {}).uk || 7) * v / 100) : v; }
function tulisRuas(p, v) { if (p === 'H.ts.uk' && v !== undefined) v = Math.max(20, Math.min(500, Math.round(v / ((hs().ts || {}).uk || 7) * 100))); diblok(p).gaya(GAYA_RUAS[p], v); }
/* gaya untuk seluruh kotak: gaya sejenis pada tiap kata ikut disamakan */
function ratakanRuas(p) { var h = hs(), k = GAYA_RUAS[p]; if (!h || !h.tr || k === 'uk') return; var G = gayaPer(h.tk, h.tr).map(function (g) { return setGaya(g, k); }), t = rentangGaya(G); if (t) h.tr = t; else delete h.tr; if (E.sn && E.sn.H) { E.sn.k.G = G; var a = E.sn.k.a; E.sn.k.lukis(); E.sn.k.atur(a); } }

/* tombol yang boleh dipakai sambil mengetik; tombol lain menyelesaikan ketikan dulu */
var SAMBIL_KETIK = /^(edFont|edAlat|blUkur|blPerataan|blSpasi|blEfek|blData|isiData|edPil|edHapusNilai|edKanan)$/;
document.addEventListener('click', function (e) { if (!E || !E.sn) return; var b = e.target.closest('[data-a]'); if (b && !SAMBIL_KETIK.test(b.dataset.a)) akhiriSunting(); }, true);
/* sesudah memilih gaya di bilah, kursor kembali ke tulisan */
function kembaliKetik() { setTimeout(function () { var a = document.activeElement; if (E && E.sn && !$('.modal') && !Pop.el && !(a && a !== E.fr && a !== document.body && a.closest('input,textarea,select,[contenteditable=true]'))) E.sn.e.focus({ preventScroll: true }); }, 0); }
document.addEventListener('click', function (e) { if (E && E.sn && e.target.closest('#bl button,.pop button')) kembaliKetik(); });
document.addEventListener('change', function (e) { if (E && E.sn && e.target.closest('#bl')) { e.target.blur(); kembaliKetik(); } });
/* tombol papan ketik di luar tulisan selagi mengetik */
function kunciSunting(e, ketik) {
  var k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey; if (e.key === 'Escape') { e.preventDefault(); akhiriSunting(); return true; } if (ketik) return false; if (c && (k === 'z' || k === 'y')) { e.preventDefault(); var s = E.sn.k; if (k === 'y' || e.shiftKey) s.mundur(s.r, s.u); else s.mundur(s.u, s.r); return true; } return !(c && k === 's');
}
/* tombol bilah tidak merebut kursor */
document.addEventListener('mousedown', function (e) { if (E && E.sn && e.target.closest('#bl button,.pop button') || e.target.closest('.dt')) e.preventDefault(); });

/* ---------- isian berlabel di panel */
function isianKetik(p, o) { return '<div class="ktk" data-p="' + p + '" data-baris="' + (o.area || '') + '" data-maks="' + (o.area ? 3000 : 500) + '" data-ph="' + esc(o.ph || '') + '" aria-label="' + esc(o.label) + '"' + (o.area ? ' style="min-height:' + (o.area * 24 + 22) + 'px"' : '') + '></div><button type="button" class="tb k t dt" data-a="blData" data-ke="' + p + '">' + ik('tambah') + 'Data</button>'; }
function pasangIsian(w) {
  $$('.ktk[data-p]', w).forEach(function (e) {
    if (e.__k || /^D\.bagian\./.test(e.dataset.p)) return; var p = e.dataset.p, H = p === 'H.tk'; e.__k = new Ketik(e, { baris: !!e.dataset.baris, maks: +e.dataset.maks, kaya: H, ambil: function () { return H ? hs() || {} : { tk: lihat(p) }; },
      simpan: function (tk, tr) { catat(p); if (H) { var h = hs(); if (!h) return; if (tr) h.tr = tr; else delete h.tr; } tulis(p, tk); terapkan(p); }, selesai: function () { }, hias: function (s, g) { if (g.b) s.style.fontWeight = 700; if (g.i) s.style.fontStyle = 'italic'; } });
    e.addEventListener('focus', function () { if (E && E.sn) akhiriSunting(); });
  });
}
/* tulisan di Studio 3D memakai kotak ketik yang sama */
function pasangKetik3() {
  var z = St3, e = z && $('.ktk[data-p="tk3"]', z.el), h = z && hs3(); if (!e || !h || e.__k) return;
  e.__k = new Ketik(e, { baris: true, maks: 3000, kaya: true, ambil: function () { return h; }, selesai: function () { }, hias: function (s, g) { if (g.b) s.style.fontWeight = 700; if (g.i) s.style.fontStyle = 'italic'; },
    simpan: function (tk, tr) { if (St3 !== z || !z.S) return; henti3s(); catat3('tk'); h.tk = tk; if (tr) h.tr = tr; else delete h.tr; $('.s3b h3', z.el).textContent = namaHias('teks', h); z.S.gayaHiasan(elH3(h.id), h); tatap3(); } });
}
function segarkanIsian(p, kecuali) { $$('.ktk[data-p="' + p + '"]').forEach(function (e) { if (e.__k && e.__k !== kecuali) e.__k.muat(); }); }
Aksi.blData = function (b) { E.ke = b.dataset.ke || ''; Pop.buka(b, 'data', '<div class="dtl">' + barisData(daftarData(), 'data-a="isiData"') + '</div>'); };
Aksi.isiData = function (b) {
  var v = b.dataset.v, e = E.ke && !(E.sn && E.ke === (E.sn.H ? 'H.tk' : E.sn.p)) && $('.ktk[data-p="' + E.ke + '"]'), k; Pop.tutup(); if (e && e.__k) { k = e.__k; if (document.activeElement !== e) { e.focus(); k.a = k.z = k.t.length; } } else { if (!E.sn && !mulaiSunting()) return; k = E.sn.k; E.sn.e.focus({ preventScroll: true }); }
  k.ganti(k.a, k.z, (k.a && !/\s$/.test(k.t.slice(0, k.a)) ? ' ' : '') + v);
};
