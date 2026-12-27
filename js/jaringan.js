/* jaringan.js — satu-satunya jalan ke server, dipakai dashboard dan halaman undangan. GAS_URL kosong = mode demo di browser ini. */
var KONFIG = window.CONFIG || {};
KONFIG.DEMO = !/^https?:\/\//.test(KONFIG.GAS_URL || '');
/* vercel: link rapi /slug/kode dan pratinjau WhatsApp per undangan. statis (GitHub Pages): /u/?slug/kode */
KONFIG.VERCEL = !KONFIG.DEMO && (KONFIG.HOSTING ? KONFIG.HOSTING === 'vercel' : !/(\.github\.io|^localhost|^127\.|^$)/.test(location.hostname) || !!window.__VERCEL__);
KONFIG.AKAR = (function () { var s = document.currentScript && document.currentScript.src || ''; return s.replace(/js\/jaringan\.js.*$/, ''); })();
var Jaringan = {
  /* boleh: true = boleh diulang otomatis (aksi baca). Penulisan tidak pernah diulang diam-diam saat jaringan putus. */
  kirim: function (req, boleh, batas) { return KONFIG.DEMO ? Demo.panggil(req) : this._coba(req, boleh, batas || 45000, 0); },
  _coba: function (req, boleh, batas, n) {
    var self = this, c = new AbortController(), t = setTimeout(function () { c.abort(); }, batas);
    var tunggu = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }).then(function () { return self._coba(req, boleh, batas, n + 1); }); };
    return fetch(KONFIG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (s) { clearTimeout(t); var o; try { o = JSON.parse(s); if (!o || typeof o.ok !== "boolean" || (!o.ok && !o.error)) throw new Error(); } catch (e) { throw new Error('Jawaban server tidak terbaca'); } return o; })
      .then(function (o) { return !o.ok && o.error && o.error.code === 'SERVER_BUSY' && n < 3 ? tunggu(700 * (n + 1)) : o; }, function (e) {
        clearTimeout(t); if (boleh && n < 2) return tunggu(600 * (n + 1));
        var g = new Error(e && e.name === 'AbortError' ? 'Server terlalu lama menjawab. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa koneksi internet.'); g.code = 'JARINGAN'; throw g;
      });
  },
  aksi: function (action, payload, o) {
    o = o || {};
    return this.kirim({ action: action, token: o.token || '', payload: payload || {} }, o.baca, o.batas).then(function (r) { if (r.ok) return r.data; var e = new Error(r.error.message); e.code = r.error.code; e.fields = r.error.fields; throw e; });
  }
};
function muatSkrip(u) { muatSkrip.c = muatSkrip.c || {}; return muatSkrip.c[u] || (muatSkrip.c[u] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = KONFIG.AKAR + u + (u.indexOf('js/logika/') === 0 ? '?v=2.11.1' : ''); s.onload = ok; s.onerror = function () { delete muatSkrip.c[u]; no(new Error('Gagal memuat ' + u)); }; document.head.appendChild(s); })); }

/* ---- Media: foto, gambar bergerak, musik, dan font. ref = 'drv:<id berkas>:<format>:<bergerak 0/1>' */
var Media = {
  MIME: { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', json: 'application/json', mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' }, c: {},
  urai: function (ref) { var m = /^drv:([\w-]{5,80}):(\w{2,5}):([01])$/.exec(ref || ''); return m && this.MIME[m[2]] ? { id: m[1], f: m[2], gerak: m[3] === '1' } : null; },
  /* URL blob dari berkas asli. Disimpan di Cache browser, jadi hanya diunduh sekali. */
  muat: function (ref) {
    var u = this.urai(ref), self = this; if (!u) return Promise.reject(new Error('Berkas tidak valid'));
    if (this.c[u.id]) return this.c[u.id];
    var k = '/__media/' + u.id, simpan = this.cacheBerkas();
    var ambil = function () {
      var api = function () { return Jaringan.aksi('publik.berkas', { id: u.id }, /^(png|webp)$/.test(u.f) ? { baca: false, batas: 15000 } : { baca: true }).then(function (d) { var b = atob(d.b64), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: self.MIME[u.f] }); }); };
      if (!KONFIG.VERCEL) return api();
      var c = new AbortController(), t = setTimeout(function () { c.abort(); }, /^(png|webp)$/.test(u.f) ? 10000 : 28000);
      return fetch('/api/media?id=' + u.id,{signal:c.signal}).then(function (r) {
        if (!r.ok || /^text\/html/i.test(r.headers.get('Content-Type') || '')) throw new Error('Media tidak tersedia');
        return r.blob();
      }).then(function (b) {
        if (!b.size) throw new Error('Berkas kosong');
        return new Blob([b], { type: self.MIME[u.f] });
      }).finally(function () { clearTimeout(t); }).catch(api);
    };
    return (this.c[u.id] = simpan.then(function (c) {
      return (c ? c.match(k).catch(function () { }) : Promise.resolve()).then(function (r) { return r ? r.blob() : ambil().then(function (b) { if (c && b.size) {
          var tulis = c.put(k, new Response(b)).catch(function () {});
          self.tulisan[u.id] = tulis;
          tulis.then(function () { if (self.tulisan[u.id] === tulis) delete self.tulisan[u.id]; });
        } return b; }); });
    }).then(function (b) { return URL.createObjectURL(b); }).catch(function (e) { delete self.c[u.id]; throw e; }));
  },
  cacheBerkas: function () {
    try { if (!KONFIG.DEMO && window.caches) return caches.open('media-v1').catch(function () { return null; }); } catch (e) {}
    return Promise.resolve(null);
  },
  // Hanya buang generasi yang gagal. Elemen lain dengan id sama dapat sedang mencoba lagi.
  buangRusak: function (id, janji) {
    if (this.c[id] !== janji) return Promise.resolve();
    janji.then(function (src) { if (/^blob:/.test(src)) URL.revokeObjectURL(src); }, function () {});
    delete this.c[id];
    var self = this, k = '/__media/' + id;
    return Promise.resolve(self.tulisan[id]).then(function () { return self.cacheBerkas(); })
      .then(function (c) { if (c) return c.delete(k); }).catch(function () {});
  },
  tulisan: {}, antre: [], aktif: 0,
  pompa: function () {
    var self = this;
    while (self.aktif < 6 && self.antre.length) {
      var tugas = self.antre.shift();
      self.aktif++;
      Promise.resolve().then(tugas).catch(function (err) { console.warn('Lapisan tidak dapat diproses',err); }).finally(function () { self.aktif--; self.pompa(); });
    }
  },
  // Satu sumber asli untuk lapisan alpha. Jangan pasang thumbnail sementara.
  lapisan: function (img, ref, u) {
    var self = this, token = {}, n = 0;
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
              img.onerror = gagal;
              img.onload = function () {
                if (!img.naturalWidth) return gagal();
                if (!img.decode || u.gerak) return ok(true);
                img.decode().then(function () { ok(true); }, function () {
                  if (img.complete && img.naturalWidth) ok(true); else gagal();
                });
              };
              img.src = src;
            });
          }).then(function (siap) {
            if (kini() && siap) {
              img.onload = img.onerror = null;
              img.style.visibility = '';
              img.classList.remove('gagal');
            }
            selesai(siap);
          }).catch(function () {
            if (!kini()) return selesai(false);
            img.onload = img.onerror = null;
            return self.buangRusak(u.id, janji).then(function () {
              if (++n > 4 || !kini()) { if (kini()) img.classList.add('gagal'); return selesai(false); }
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
    var u = this.urai(ref), self = this, coba = 0, awal = null, asli = function () { img.onerror = null; return self.muat(ref).then(function (x) { img.classList.remove('gagal'); img.onerror = ulang; img.src = x; }).catch(ulang); }, ulang = function () { img.onerror = null; img.classList.add('gagal'); if (coba++ < 4) setTimeout(function () { if (img.isConnected && !img.naturalWidth) { img.classList.remove('gagal'); (awal || asli)(); } }, 900 * coba); };
    /* Drive kadang menolak atau menggantung permintaan pertama: tiap langkah punya batas tunggu, lalu semuanya dicoba lagi beberapa kali */
    var pasang = function (src, lalu) { img.onerror = lalu; img.src = src; setTimeout(function () { if (img.getAttribute('src') === src && img.isConnected && img.loading !== 'lazy' && !img.naturalWidth) lalu(); }, 5000); };
    if (!u) return;
    if (/^(png|webp)$/.test(u.f) && (lapis || img.matches('.lpg,.dp-logo,.dp-g') || img.closest('.hs-u,.dp-logo,.dp-g'))) return self.lapisan(img, ref, u);
    if (KONFIG.DEMO || u.gerak || u.f === 'gif' || u.f === 'svg' || u.f === 'json') return asli();
    if (this.c[u.id]) return asli();                               // baru diunggah atau sudah pernah dimuat: berkas asli sudah ada di browser
    img.referrerPolicy = 'no-referrer';
    awal = function () { pasang('https://lh3.googleusercontent.com/d/' + u.id + '=w' + lebar, function () { pasang('https://drive.google.com/thumbnail?id=' + u.id + '&sz=w' + lebar, asli); }); }; awal();
  },
  lebar: function (css) { var x = css * Math.min(window.devicePixelRatio || 1, 2.5); return x <= 480 ? 480 : x <= 800 ? 800 : x <= 1200 ? 1200 : 1600; }
};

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
