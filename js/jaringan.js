/* jaringan.js — satu-satunya jalan ke server, dipakai dashboard dan halaman undangan. GAS_URL kosong = mode demo di browser ini. */
var KONFIG = window.CONFIG || {};
KONFIG.DEMO = !/^https?:\/\//.test(KONFIG.GAS_URL || '');
/* vercel: link rapi /slug/kode dan pratinjau WhatsApp per undangan. statis (GitHub Pages): /u/?slug/kode */
KONFIG.VERCEL = !KONFIG.DEMO && (KONFIG.HOSTING ? KONFIG.HOSTING === 'vercel' : !/(\.github\.io|^localhost|^127\.|^$)/.test(location.hostname) || !!window.__VERCEL__);
KONFIG.AKAR = (function () { var s = document.currentScript && document.currentScript.src || ''; return s.replace(/js\/jaringan\.js.*$/, ''); })();
var Jaringan = {
  /* boleh: true = boleh diulang otomatis (aksi baca). Penulisan tidak pernah diulang diam-diam saat jaringan putus. */
  kirim: function (req, boleh, batas, sekali) { return KONFIG.DEMO ? Demo.panggil(req) : this._coba(req, boleh, batas || 45000, sekali ? 9 : 0); },
  /* n = jumlah percobaan sebelumnya; 9 = jangan diulang di sini, pemanggil mengatur sendiri */
  _coba: function (req, boleh, batas, n) {
    var self = this, c = new AbortController(), t = setTimeout(function () { c.abort(); }, batas), t0 = performance.now();
    var tunggu = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }).then(function () { return self._coba(req, boleh, batas, n + 1); }); };
    return fetch(KONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (s) { clearTimeout(t); var o; try { o = JSON.parse(s); if (!o || typeof o.ok !== "boolean" || (!o.ok && !o.error)) throw new Error(); } catch (e) { throw new Error('Jawaban server tidak terbaca'); } if (o.v) self.versi = o.v; Media.lapor('api', { aksi: req.action, ms: Math.round(performance.now() - t0), ok: o.ok, kode: o.error && o.error.code, ke: n + 1 }); return o; })
      .then(function (o) { return !o.ok && o.error && o.error.code === 'SERVER_BUSY' && n < 4 ? tunggu(700 * (n + 1) * (.6 + Math.random() * .8)) : o; }, function (e) {
        clearTimeout(t); Media.lapor('api-gagal', { aksi: req.action, pesan: e && e.name === 'AbortError' ? 'waktu habis' : e && e.message, ke: n + 1 }); if (boleh && n < 2) return tunggu(600 * (n + 1) * (.7 + Math.random() * .6));
        var g = new Error(e && e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.'); g.code = 'JARINGAN'; throw g;
      });
  },
  aksi: function (action, payload, o) {
    o = o || {};
    return this.kirim({ action: action, token: o.token || '', payload: payload || {} }, o.baca, o.batas, o.sekali).then(function (r) { if (r.ok) return r.data; var e = new Error(r.error.message); e.code = r.error.code; e.fields = r.error.fields; throw e; });
  }
};
function muatSkrip(u) { muatSkrip.c = muatSkrip.c || {}; return muatSkrip.c[u] || (muatSkrip.c[u] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = KONFIG.AKAR + u + (/^js\//.test(u) ? '?v=2.19.0' : ''); s.onload = ok; s.onerror = function () { delete muatSkrip.c[u]; no(new Error('Gagal memuat ' + u)); }; document.head.appendChild(s); })); }

/* ---- Media: foto, gambar bergerak, musik, dan font. ref = 'drv:<id berkas>:<format>:<bergerak 0/1>' */
var Media = {
  MIME: { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', json: 'application/json', mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' }, c: {},
  urai: function (ref) { var m = /^drv:([\w-]{5,80}):(\w{2,5}):([01])$/.exec(ref || ''); return m && this.MIME[m[2]] ? { id: m[1], f: m[2], gerak: m[3] === '1' } : null; },
  /* Diagnostik HP: hanya mencatat bila admin menyalakannya (window.__D dipasang di u/index.html). Selain itu tidak melakukan apa pun. */
  lapor: function (n, d) { if (window.__D) window.__D(n, d); },
  /* Penyimpanan browser bisa menggantung tanpa error (ruang HP hampir penuh, basis data browser terkunci). Setiap langkahnya dibatasi:
     lewat batas = dianggap tidak ada, lalu berkas diambil dari internet. */
  batasi: function (janji, ms, ganti) { return new Promise(function (ok, no) { var t = setTimeout(function () { ok(ganti); }, ms); janji.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); no(e); }); }); },
  cacheMati: false,
  cacheBerkas: function () {
    var s = this; if (s.cacheMati) return Promise.resolve(null);
    try {
      if (!KONFIG.DEMO && window.caches) return (s._cb = s._cb || s.batasi(caches.open('media-v1'), 1500, 'macet').catch(function () { return null; }).then(function (c) {
        if (c === 'macet') { s.cacheMati = true; s.lapor('cache-macet', { langkah: 'open' }); return null; } if (!c) s._cb = null; return c;
      }));
    } catch (e) { }
    return Promise.resolve(null);
  },
  /* isi cache diperiksa dulu: kosong atau bukan format yang diminta = dibuang dan diunduh lagi */
  dariCache: function (u, k) {
    var s = this; return s.cacheBerkas().then(function (c) {
      if (!c) return null;
      var baca = Promise.resolve().then(function () { return c.match(k); }).then(function (r) { return r ? r.blob().then(function (b) { return s.sah(b, u.f).then(function (ok) { if (ok) return b; s.lapor('cache-rusak', { ref: u.id }); return Promise.resolve(c.delete(k)).then(function () { return null; }); }); }) : null; }).catch(function () { return null; });
      return s.batasi(baca, 2500, 'macet').then(function (b) { if (b === 'macet') { s.cacheMati = true; s.lapor('cache-macet', { langkah: 'match' }); return null; } return b; });
    });
  },
  /* mencocokkan beberapa byte awal dengan formatnya. Format tanpa tanda pengenal cukup tidak kosong dan bukan halaman HTML */
  sah: function (b, f) {
    if (!b || !b.size) return Promise.resolve(false);
    return new Response(b.slice(0, 64)).arrayBuffer().then(function (x) {
      var a = new Uint8Array(x), t = String.fromCharCode.apply(null, a);
      if (f === 'png') return t.slice(1, 4) === 'PNG'; if (f === 'webp') return t.slice(0, 4) === 'RIFF' && t.slice(8, 12) === 'WEBP';
      if (f === 'jpg') return a[0] === 255 && a[1] === 216; if (f === 'gif') return t.slice(0, 3) === 'GIF'; return !/^\s*<(!doctype\s+html|html)/i.test(t);
    }).catch(function () { return true; });
  },
  /* Batas waktu dihitung dari data terakhir yang datang, bukan total: HP dengan sinyal lemah tetap bisa menyelesaikan gambar besar. */
  unduh: function (url, segar) {
    var c = new AbortController(), t = 0, jaga = function (ms) { clearTimeout(t); t = setTimeout(function () { c.abort(); }, ms); }; jaga(28000);
    return fetch(url, { signal: c.signal, cache: segar ? 'reload' : 'default' }).then(function (r) {
      if (r.status === 404 || r.status === 400) { var e = new Error('Berkas tidak ada'); e.tetap = true; throw e; }
      if (!r.ok || /^text\/html/i.test(r.headers.get('Content-Type') || '')) throw new Error('Media tidak tersedia');
      if (!r.body || !r.body.getReader) { jaga(60000); return r.blob(); }
      var baca = r.body.getReader(), L = []; return (function lanjut() { jaga(12000); return baca.read().then(function (x) { if (x.done) return new Blob(L); L.push(x.value); return lanjut(); }); })();
    }).finally(function () { clearTimeout(t); });
  },
  segar: {},
  /* URL blob dari berkas asli. Disimpan di Cache browser, jadi hanya diunduh sekali. */
  muat: function (ref) {
    var u = this.urai(ref), self = this; if (!u) return Promise.reject(new Error('Berkas tidak valid'));
    if (this.c[u.id]) return this.c[u.id];
    var k = '/__media/' + u.id, segar = !!this.segar[u.id], t0 = performance.now(), asal = 'cache';
    var api = function () { asal = 'gas'; return Jaringan.aksi('publik.berkas', { id: u.id }, { baca: !/^(png|webp)$/.test(u.f), batas: 45000 }).then(function (d) { var b = atob(d.b64), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: self.MIME[u.f] }); }, function (e) { if (e.code === 'TIDAK_ADA') e.tetap = true; throw e; }); };
    var periksa = function (b) { return self.sah(b, u.f).then(function (ok) { if (!ok) throw new Error('Isi berkas tidak sesuai'); return new Blob([b], { type: self.MIME[u.f] }); }); };
    var ambil = function () {
      if (!KONFIG.VERCEL) return api().then(periksa); asal = 'vercel'; var url = '/api/media?id=' + u.id;
      /* salinan rusak juga bisa tersimpan di cache HTTP browser selama setahun: percobaan kedua selalu melewatinya */
      return self.unduh(url, segar).then(periksa).catch(function (e) { if (e.tetap) throw e; if (e.message === 'Isi berkas tidak sesuai' && !segar) return self.unduh(url, true).then(periksa); throw e; }).catch(function (e) { if (e.tetap) throw e; return api().then(periksa); });
    };
    return (this.c[u.id] = (segar ? Promise.resolve(null) : this.dariCache(u, k)).then(function (ada) {
      return ada || ambil().then(function (b) {
        self.cacheBerkas().then(function (c) { if (!c) return; var tulis = Promise.resolve().then(function () { return c.put(k, new Response(b)); }).catch(function () { }); self.tulisan[u.id] = tulis; tulis.then(function () { if (self.tulisan[u.id] === tulis) delete self.tulisan[u.id]; }); });
        return b;
      });
    }).then(function (b) { delete self.segar[u.id]; self.lapor('berkas', { ref: u.id, asal: asal, byte: b.size, ms: Math.round(performance.now() - t0) }); return URL.createObjectURL(b); }).catch(function (e) { delete self.c[u.id]; self.lapor('berkas-gagal', { ref: u.id, asal: asal, pesan: e && e.message, ms: Math.round(performance.now() - t0) }); throw e; }));
  },
  // Hanya buang generasi yang gagal. Elemen lain dengan id sama dapat sedang mencoba lagi.
  buangRusak: function (id, janji) {
    if (this.c[id] !== janji) return Promise.resolve();
    janji.then(function (src) { if (/^blob:/.test(src)) URL.revokeObjectURL(src); }, function () {});
    delete this.c[id]; this.segar[id] = 1;
    var self = this, k = '/__media/' + id;
    return self.batasi(Promise.resolve(self.tulisan[id]).then(function () { return self.cacheBerkas(); })
      .then(function (c) { if (c) return c.delete(k); }).catch(function () {}), 1500);
  },
  tulisan: {}, antre: [], aktif: 0,
  /* Enam tugas sekaligus. Tugas yang belum selesai dalam 12 detik tetap berjalan, tetapi tidak lagi menahan giliran gambar lain. */
  pompa: function () {
    var self = this;
    while (self.aktif < 6 && self.antre.length) {
      (function (tugas) {
        self.aktif++; var lepas = false, selesai = function () { if (lepas) return; lepas = true; clearTimeout(t); self.aktif--; self.pompa(); }, t = setTimeout(selesai, 12000);
        Promise.resolve().then(tugas).catch(function (err) { console.warn('Lapisan tidak dapat diproses',err); }).finally(selesai);
      })(self.antre.shift());
    }
  },
  /* Gambar yang tetap gagal dicoba lagi saat internet kembali atau tamu kembali ke halaman ini. */
  tertunda: new Map(),
  ulangi: function () { var L = this.tertunda; this.tertunda = new Map(); L.forEach(function (f, img) { if (img.isConnected && !img.naturalWidth) f(); }); },
  // Satu sumber asli untuk lapisan alpha. Jangan pasang thumbnail sementara.
  lapisan: function (img, ref, u) {
    var self = this, token = {}, n = 0;
    if (img.__media && img.__media.batal) img.__media.batal();          // permintaan lama pada elemen yang sama dilepas, supaya gilirannya tidak tertahan
    img.__media = token;
    img.decoding = 'async'; img.loading = 'eager';
    img.style.visibility = 'hidden';
    var kini = function () { return img.__media === token; };
    img.__siap = new Promise(function (selesai) {
      function jadwal() {
        var kerja = function () {
          if (!kini() || (!img.isConnected && (token.pernah || img.closest('.hs,.ft')))) return selesai(false);
          token.pernah = true;
          var janji = self.muat(ref);
          return janji.then(function (src) {
            if (!kini() || (!img.isConnected && img.closest('.hs,.ft'))) return false;
            return new Promise(function (ok, gagal) {
              var t = setTimeout(function () { if (img.complete && img.naturalWidth) ok(true); else gagal(new Error('Gambar tidak selesai dibaca')); }, 9000), akhir = function (f) { return function (v) { clearTimeout(t); f(v); }; };
              ok = akhir(ok); gagal = akhir(gagal); token.batal = function () { ok(false); };
              img.onerror = function () { self.lapor('decode-gagal', { ref: u.id }); gagal(new Error('Gambar tidak terbaca')); };
              img.onload = function () {
                if (!img.naturalWidth) return gagal(new Error('Gambar kosong'));
                if (!img.decode || u.gerak) return ok(true);
                /* decode() kadang tidak pernah menjawab saat HP kekurangan memori atau tab di latar belakang. Gambarnya sendiri sudah termuat, jadi tetap ditampilkan. */
                var td = setTimeout(function () { self.lapor('decode-lama', { ref: u.id }); ok(true); }, 1500);
                img.decode().then(function () { clearTimeout(td); ok(true); }, function () {
                  clearTimeout(td); if (img.complete && img.naturalWidth) ok(true); else gagal(new Error('Gambar tidak terbaca'));
                });
              };
              img.src = src;
            });
          }).then(function (siap) {
            token.batal = null;
            if (kini() && siap) {
              img.onload = img.onerror = null;
              img.style.visibility = '';
              img.classList.remove('gagal');
            }
            selesai(siap);
          }).catch(function (e) {
            if (!kini()) return selesai(false);
            img.onload = img.onerror = null;
            return self.buangRusak(u.id, janji).then(function () {
              if (!kini()) return selesai(false);
              if (e && e.tetap || ++n > 4) { img.classList.add('gagal'); if (!(e && e.tetap)) self.tertunda.set(img, function () { if (kini()) { n = 2; jadwal(); } }); return selesai(false); }
              setTimeout(jadwal, n === 1 ? 120 : n * 650);
            });
          });
        };
        // Setelah DOM terpasang, dahulukan sampul, lalu bagian yang dekat.
        Promise.resolve().then(function () {
          if (img.closest('.b-sampul,.lmu')) {
            img.fetchPriority = 'high';
            self.antre.unshift(kerja);
          } else self.antre.push(kerja);
          if (!self.terjadwal) {
            self.terjadwal = true;
            Promise.resolve().then(function () { self.terjadwal = false; self.pompa(); });
          }
        });
      }
      jadwal();
    });
    return img.__siap;
  },
  /* Foto biasa tetap memakai jalur ukuran layar. Hiasan, logo dan latar alpha memakai berkas asli. */
  gambar: function (img, ref, lebar, lapis) {
    var u = this.urai(ref), self = this, coba = 0, awal = null, token = {};
    if (!u) return;
    if (/^(png|webp)$/.test(u.f) && (lapis || img.matches('.lpg,.dp-logo,.dp-g') || img.closest('.hs-u,.dp-logo,.dp-g'))) return self.lapisan(img, ref, u);
    img.__media = token; var kini = function () { return img.__media === token; };
    var asli = function () {
      if (!kini()) return; img.onerror = null; var janji = self.muat(ref);
      return janji.then(function (x) { if (!kini()) return; img.classList.remove('gagal'); img.onerror = function () { self.lapor('decode-gagal', { ref: u.id }); self.buangRusak(u.id, janji).then(ulang); }; img.src = x; }).catch(ulang);
    }, ulang = function (e) {
      if (!kini()) return; img.onerror = null; img.classList.add('gagal'); if (e && e.tetap) return;
      if (coba++ < 4) setTimeout(function () { if (kini() && img.isConnected && !img.naturalWidth) { img.classList.remove('gagal'); (awal || asli)(); } }, 900 * coba);
      else self.tertunda.set(img, function () { if (kini()) { coba = 3; img.classList.remove('gagal'); (awal || asli)(); } });
    };
    if (KONFIG.DEMO || u.gerak || u.f === 'gif' || u.f === 'svg' || u.f === 'json') return asli();
    if (this.c[u.id]) return asli();                               // baru diunggah atau sudah pernah dimuat: berkas asli sudah ada di browser
    img.referrerPolicy = 'no-referrer';
    /* Drive kadang menolak atau menggantung permintaan pertama. Setelah 6 detik jalur cadangan ikut berjalan; unduhan yang lambat tetapi masih maju tidak dibatalkan. */
    var pasang = function (src, lalu) {
      if (!kini()) return; img.onerror = function () { if (kini()) lalu(); }; img.src = src;
      setTimeout(function () { if (!kini() || img.getAttribute('src') !== src || !img.isConnected || img.loading === 'lazy' || img.naturalWidth || img.complete) return; self.muat(ref).then(function (x) { if (kini() && !img.naturalWidth) { img.onerror = ulang; img.src = x; } }, function () { }); }, 6000);
    };
    awal = function () { pasang('https://lh3.googleusercontent.com/d/' + u.id + '=w' + lebar, function () { pasang('https://drive.google.com/thumbnail?id=' + u.id + '&sz=w' + lebar, asli); }); }; awal();
  },
  lebar: function (css) { var x = css * Math.min(window.devicePixelRatio || 1, 2.5); return x <= 480 ? 480 : x <= 800 ? 800 : x <= 1200 ? 1200 : 1600; }
};

window.addEventListener('online', function () { Media.ulangi(); });
window.addEventListener('pageshow', function (e) { if (e.persisted) Media.ulangi(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) Media.ulangi(); });

/* ---- Font: pilihan Google Fonts + font unggahan sendiri */
var Font = {
  G: {
    judul: { 'Cormorant Garamond': '400;600', 'Playfair Display': '400;600', 'Marcellus': '', 'Italiana': '', 'Cinzel': '400;600', 'Bodoni Moda': '400;600', 'Libre Baskerville': '400;700', 'DM Serif Display': '', 'Forum': '', 'Philosopher': '400;700', 'Amiri': '400;700', 'Fredoka': '400;600', 'Baloo 2': '400;700', 'Josefin Sans': '300;600' },
    tulis: { 'Great Vibes': '', 'Parisienne': '', 'Alex Brush': '', 'Allura': '', 'Sacramento': '', 'Pinyon Script': '', 'Dancing Script': '400;600', 'Tangerine': '400;700', 'Pacifico': '' },
    isi: { 'Lora': '400;600', 'EB Garamond': '400;600', 'Montserrat': '400;600', 'Quicksand': '400;600', 'Nunito': '400;700', 'Poppins': '400;600', 'Raleway': '400;600', 'Jost': '400;600', 'DM Sans': '400;600' }
  },
  _b: function (n) { for (var k in this.G) if (Object.prototype.hasOwnProperty.call(this.G[k], n)) return this.G[k][n]; return null; },
  css: function (n) { var u = Media.urai(n); if (u) return '"f_' + u.id + '", Georgia, serif'; return this._b(n) === null ? 'Georgia, serif' : '"' + n + '", ' + (this.G.tulis[n] !== undefined ? 'cursive' : this.G.isi[n] !== undefined && !/Lora|Garamond/.test(n) ? 'system-ui, sans-serif' : 'Georgia, serif'); },
  pakai: function (daftar, doc) {
    var d = doc || document, g = [], self = this; d.__font = d.__font || {};
    var janji = daftar.filter(function (n, i) { return n && daftar.indexOf(n) === i && !d.__font[n]; }).map(function (n) {
      var u = Media.urai(n);
      if (u && /^(woff2?|ttf|otf)$/.test(u.f)) { d.__font[n] = 1; return Media.muat(n).then(function (url) { var W = d.defaultView || window, f = new W.FontFace('f_' + u.id, 'url(' + url + ')', { display: 'swap' }); return f.load().then(function (x) { d.fonts.add(x); }); }).catch(function () { delete d.__font[n]; }); }
      if (self._b(n) !== null) { d.__font[n] = 1; g.push(n); } return null;
    });
    if (g.length) { var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + g.map(function (n) { var b = self._b(n); return 'family=' + n.replace(/ /g, '+') + (b ? ':wght@' + b : ''); }).join('&') + '&display=swap'; d.head.appendChild(l); }
    return Promise.all(janji);
  }
};
