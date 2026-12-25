/* pratinjau.js — menggambar gambar pratinjau WhatsApp (1200×630) dari warna, font, hiasan, dan foto undangan pengguna sendiri. */
var Pratinjau = {
  W: 1200, H: 630,
  _img: function (src) { return new Promise(function (ok, no) { var g = new Image(); g.onload = function () { ok(g); }; g.onerror = function () { no(new Error('gambar tidak bisa dibaca')); }; g.src = src; }); },
  _foto: function (ref) { return Media.urai(ref) && /^(jpg|png|webp)$/.test(Media.urai(ref).f) ? Media.muat(ref).then(this._img) : Promise.resolve(null); },
  /* foto utama undangan: sampul → halaman utama → foto di tab Data */
  sumber: function (d) { var a = d.acara || {}, r = ''; d.bagian.forEach(function (b) { if (!r && !b.sembunyi && /^(sampul|utama)$/.test(b.tipe) && b.isi) { var f = String(b.isi.foto || ''); r = /^acara:/.test(f) ? a[f.slice(6)] || '' : f; if (!Media.urai(r)) r = ''; } }); return r || a.foto_utama || a.foto_pria || ''; },
  kunci: function (d, j) { var s = d.bagian.filter(function (b) { return b.tipe === 'sampul'; })[0] || {}, t = JSON.stringify([1, (d.pratinjau || {}).foto || '', this.sumber(d), d.tema.warna, d.tema.font, s.latar, s.gaya, s.hiasan, s.isi, d.acara, j.format_judul]), h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return 'k' + (h >>> 0).toString(36); },
  _isi: function (x, g, X, Y, w, h, atas) { var s = Math.max(w / g.naturalWidth, h / g.naturalHeight), a = w / s, b = h / s; x.drawImage(g, (g.naturalWidth - a) / 2, (g.naturalHeight - b) * (atas === undefined ? .5 : atas), a, b, X, Y, w, h); },
  _font: function (nama, teks) { var css = Font.css(nama), n = 0; return Font.pakai([nama]).then(function coba() { return document.fonts.load('60px ' + css.split(',')[0], teks).catch(function () { return []; }).then(function (f) { if (!f.length && ++n < 25) return new Promise(function (ok) { setTimeout(ok, 120); }).then(coba); }); }).then(function () { return css; }); },
  gambar: function (d, j) {
    var P = this, W = P.W, H = P.H, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.imageSmoothingQuality = 'high';
    if ((d.pratinjau || {}).foto) return P._foto(d.pratinjau.foto).then(function (g) {      // foto pilihan: tampil utuh, sisi kosong diisi versi buramnya
      if (!g) throw new Error('foto tidak ditemukan'); var k = document.createElement('canvas'); k.width = 48; k.height = 25; P._isi(k.getContext('2d'), g, 0, 0, 48, 25); x.drawImage(k, 0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, W, H);
      var s = Math.min(W / g.naturalWidth, H / g.naturalHeight), w = g.naturalWidth * s, h = g.naturalHeight * s; if (w / W > .8) P._isi(x, g, 0, 0, W, H, .3); else x.drawImage(g, (W - w) / 2, (H - h) / 2, w, h); return c;
    });
    var S = d.bagian.filter(function (b) { return b.tipe === 'sampul'; })[0] || { isi: {}, hiasan: [] }, w = d.tema.warna, f = d.tema.font || {}, l = S.latar || {}, y = S.gaya || {}, A = warnaAman, I = S.isi || {}, t = function (v) { return U.isi(v || '', d.acara).trim(); };
    var judul = t(I.judul) || t(j.format_judul) || 'Undangan', atas = t(I.atas) || j.sebutan || '', tgl = U.tanggal(d.acara.tanggal || ''), jenisL = l.jenis || 'tema', hias = (S.hiasan || []).filter(function (h) { return !h.sembunyi && !h.L && /^orn:[a-z-]+$/.test(h.aset || '') && Ornamen.daftar[h.aset.slice(4)]; });
    return Promise.all([P._font(y.fontJudul || f.judul, judul), P._font(y.fontIsi || f.isi, atas + tgl), P._foto(P.sumber(d)).catch(function () { return null; }), jenisL === 'gambar' ? P._foto(l.aset).catch(function () { return null; }) : null].concat(hias.map(function (h) { var r = Ornamen.rasio(h.aset.slice(4)); return P._img('data:image/svg+xml,' + encodeURIComponent(Ornamen.svg(h.aset.slice(4), h.warna).replace('<svg ', '<svg width="900" height="' + Math.round(900 * r) + '" '))).catch(function () { return null; }); }))).then(function (r) {
      var fj = r[0], fi = r[1], foto = r[2], lt = r[3], dasar = A(w.latar, '#FFFFFF'), u = A(y.judul, A(w.utama, '#333333')), tk = A(y.teks, A(w.teks, '#444444')), ak = A(y.aksen, A(w.aksen, '#8A6D3B'));
      if (jenisL === 'gradasi') { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, A(l.w1, dasar)); g.addColorStop(1, A(l.w2, A(w.kartu, dasar))); x.fillStyle = g; } else x.fillStyle = jenisL === 'warna' ? A(l.w1, dasar) : dasar; x.fillRect(0, 0, W, H);
      if (lt) { P._isi(x, lt, 0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, W, H); if (!y.judul) u = '#FFFFFF'; if (!y.teks) tk = '#F4F1EA'; }
      var L = 600;   // lebar sampul HP dipetakan ke sisi kiri & kanan kartu
      hias.forEach(function (h, i) { var g = r[4 + i]; if (!g) return; var lb = h.lebar / 100 * L, tg = lb * g.naturalHeight / g.naturalWidth, X = h.x + h.lebar / 2 < 50 ? h.x / 100 * L : W - (100 - h.x - h.lebar) / 100 * L - lb, Y = h.dasar ? H - tg - (h.y - 50) / 100 * L : h.y / 100 * L, cx = X + lb / 2, cy = Y + tg / 2; if (cx > W * .24 && cx < W * .76 && cy > H * .16 && cy < H * .84) return; x.save(); x.globalAlpha = (h.op === undefined ? 100 : h.op) / 100; x.translate(cx, cy); x.rotate((h.rot || 0) * Math.PI / 180); if (h.balik) x.scale(-1, 1); x.drawImage(g, -lb / 2, -tg / 2, lb, tg); x.restore(); });
      var tx = foto ? 385 : W / 2, lm = foto ? 600 : 820;
      if (foto) { var FX = 745, FY = 55, FW = 370, FH = 520, R = FW / 2, bt = function (m) { x.beginPath(); x.moveTo(FX - m, FY + FH + m); x.lineTo(FX - m, FY + R); x.arc(FX + R, FY + R, R + m, Math.PI, 0); x.lineTo(FX + FW + m, FY + FH + m); x.closePath(); }; x.save(); bt(0); x.clip(); P._isi(x, foto, FX, FY, FW, FH, .25); x.restore(); bt(12); x.strokeStyle = ak; x.lineWidth = 3; x.stroke(); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; var uk = 92, baris;
      var pecah = function () { x.font = uk + 'px ' + fj; var o = [], b = ''; judul.split(/\s+/).forEach(function (k) { var n = b ? b + ' ' + k : k; if (b && x.measureText(n).width > lm) { o.push(b); b = k; } else b = n; }); if (b) o.push(b); return o; };
      do { baris = pecah(); uk -= 4; } while (uk > 34 && (baris.length > 3 || baris.length * (uk + 4) * 1.16 > 330 || baris.some(function (b) { return x.measureText(b).width > lm; }))); uk += 4;
      var tb = baris.length * uk * 1.16, Y0 = H / 2 - (tb + (atas ? 64 : 0) + (tgl ? 74 : 0)) / 2; if (atas) { x.fillStyle = tk; x.font = '30px ' + fi; if ('letterSpacing' in x) x.letterSpacing = '5px'; x.fillText(atas.slice(0, 40), tx, Y0 + 18, lm); if ('letterSpacing' in x) x.letterSpacing = '0px'; Y0 += 64; }
      x.fillStyle = u; x.font = uk + 'px ' + fj; baris.forEach(function (b, i) { x.fillText(b, tx, Y0 + uk * 1.16 * (i + .5), lm); }); Y0 += tb; if (tgl) { x.fillStyle = ak; x.fillRect(tx - 36, Y0 + 14, 72, 3); x.fillStyle = tk; x.font = '32px ' + fi; x.fillText(tgl, tx, Y0 + 54, lm); }
      return c;
    });
  },
  /* dipanggil saat menerbitkan. Hanya mengunggah bila tampilannya berubah; kegagalan tidak pernah menghalangi penerbitan. */
  siapkan: function (e) {
    var P = this, k = P.kunci(e.d, e.jenis), kini = e.d.pratinjau || {}; if (kini.ref && kini.k === k) return Promise.resolve();
    return P.gambar(e.d, e.jenis).then(function (c) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('gambar kosong')); }, 'image/jpeg', .86); }); }).then(function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(b); }); })
      .then(function (b) { return Data.tulis('aset.unggah', { rid: rid(), jenis: 'PRATINJAU', format: 'jpg', nama: 'Pratinjau WA', b64: b }, { batas: 60000 }); })
      .then(function (a) { e.d.pratinjau = Object.assign({}, e.d.pratinjau, { ref: a.ref, k: k }); e.kotor++; }).catch(function (x) { toast('Gambar pratinjau WhatsApp belum diperbarui: ' + x.message, 'salah'); });
  }
};
