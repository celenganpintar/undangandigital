/* halaman.js — alur halaman tamu: baca link, ambil undangan & nama tamu, catat saat dibuka, kirim RSVP dan ucapan. */
(function () {
  'use strict';
  var root = document.getElementById('undangan'), q = location.search, sp = new URLSearchParams(q);
  function layar(j, t, ulang) { if (usaiJaga) usaiJaga(); if (window.__D) window.__D('layar', { judul: j }); root.className = ''; root.innerHTML = '<div class="layar">' + Ornamen.svg('zaitun') + '<h1></h1><p></p></div>'; root.querySelector('h1').textContent = j; root.querySelector('p').textContent = t; if (ulang) { var b = document.createElement('button'); b.textContent = 'Coba lagi'; b.style.cssText = 'font:inherit;min-height:48px;padding:8px 26px;border-radius:99px;border:1.5px solid #4A5239;background:#4A5239;color:#fff'; b.onclick = function () { location.reload(); }; root.querySelector('.layar').appendChild(b); } }
  window.__MULAI__ = 1; var gm = document.getElementById && document.getElementById('gagal-muat'); if (gm && gm.remove) gm.remove();      // skrip ternyata hanya terlambat
  var lapor = function (n, d) { if (window.__D) window.__D(n, d); }; lapor('skrip-siap');
  /* Loading bawaan hanya langsung tampil bila pemilik memang memakainya. Bila setelannya belum diketahui (Vercel gagal membaca desain),
     tunggu sebentar supaya loading pilihan pemilik tidak didahului loading bawaan. */
  if (!sp.has('bingkai') && document.getElementById('tunggu')) { var tg = document.getElementById('tunggu'); tg.innerHTML = Ornamen.svg('segel') + '<p>Membuka undangan…</p>'; if (!window.__AWAL__ && window.__VERCEL__) tg.classList.add('tunda'); }
  var usaiJaga = sp.has('bingkai') || !LayarMuat.jaga ? null : LayarMuat.jaga(root);
  /* Kanvas editor & galeri template: induknya yang menggambar */
  if (sp.has('bingkai')) { root.textContent = ''; window.siapBingkai = true; if (parent !== window && parent.saatBingkaiSiap) parent.saatBingkaiSiap(window); return; }
  /* v2.15.0: tamu boleh menyalakan atau mengurangi animasi untuk dirinya sendiri */
  (function () {
    var b = document.createElement('button'), m = document.createElement('div'); if (!b.setAttribute) return; b.type = 'button'; b.className = 'gerak-tb'; b.textContent = 'Animasi'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); m.className = 'gerak-pil'; m.hidden = true;
    Gerakan.PILIHAN.forEach(function (p) { var c = document.createElement('button'); c.type = 'button'; c.textContent = p[1]; c.setAttribute('aria-pressed', p[0] === Gerakan.ambil()); c.onclick = function () { if (p[0] === Gerakan.ambil()) { m.hidden = true; return; } Gerakan.pasang(p[0]); location.reload(); }; m.appendChild(c); });
    b.onclick = function () { m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); }; document.body.appendChild(m); document.body.appendChild(b);
  })();
  function siap(f) { if (KONFIG.DEMO) muatSkrip('js/demo.js').then(function () { return Demo.siap(); }).then(f).catch(function (e) { layar('Undangan tidak dapat dibuka', e.message, true); }); else f(); }

  /* bentuk link: /slug/kode (Vercel) atau /u/?slug/kode (GitHub Pages) */
  var alamat = '';
  if (!window.__LINK__) {
    try { alamat = decodeURIComponent(q.slice(1)); }
    catch (e) { return layar('Link tidak lengkap', 'Buka kembali link asli yang dikirimkan kepada Anda.'); }
  }
  var draf = sp.get('draf'), m = window.__LINK__ || (/^\??\/?([a-z0-9-]{3,50})(?:\/([A-Za-z0-9]{0,40}))?(?:[&=].*)?$/.exec(alamat) || []).slice(1), slug = m[0], kode = m[1] || '';
  siap(function () {
    if (!slug && !draf) return layar('Undangan tidak ditemukan', 'Periksa kembali link yang Anda terima.');
    var alat = '', token = '', aksi = function (a, p, baca) { return Jaringan.aksi(a, Object.assign({ slug: slug, kode: kode }, alat ? { alat: alat } : {}, p), { baca: baca, token: token }); };
    /* undangan privat: perangkat ini dikenali lewat tanda acak yang disimpan di browser */
    var ingat = function (v) {
      var sah = function (x) { return /^[A-Za-z0-9]{16,32}$/.test(x || '') ? x : ''; };
      if (sah(v)) {
        try { localStorage.setItem('ud_alat', v); } catch (_) {}
        try { document.cookie = 'ud_alat2=' + v + ';path=/;max-age=34560000;samesite=lax'; } catch (_) {}
      }
      var x;
      try { x = sah(localStorage.getItem('ud_alat')); } catch (_) {}
      if (x) return x;
      try { return (/(?:^|;\s*)ud_alat2=([A-Za-z0-9]{16,32})(?:;|$)/.exec(document.cookie) || [])[1] || ''; }
      catch (_) { return ''; }
    };
    var tandai = function () {
      var h = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', v = ingat(), lama = !!v;
      if (!v) crypto.getRandomValues(new Uint8Array(20)).forEach(function (b) { v += h[b % h.length]; });
      if (!KONFIG.VERCEL) return Promise.resolve(ingat(v));
      var tanya = function (n) {
        var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 6000);
        return fetch('/api/alat?id=' + v, {credentials:'same-origin',cache:'no-store',signal:c.signal})
          .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
          .then(function (r) { if (!/^[A-Za-z0-9]{16,32}$/.test(r.id || '')) throw new Error(); ingat(r.id); return r.id; })
          .finally(function () { clearTimeout(t); })
          /* Belum ada tanda di browser, tetapi server mungkin masih menyimpannya di cookie. Tanya sekali lagi sebelum memakai tanda baru, supaya jatah tidak terpakai dua kali. */
          .catch(function () { return !lama && n < 1 ? tanya(n + 1) : ingat(v); });
      };
      return tanya(0);
    };
    /* Dua tab yang dibuka bersamaan harus memakai tanda yang sama. Tanpa kunci ini tab kedua dapat ditolak sebagai perangkat lain. */
    var kenali = function () {
      var L = navigator.locks; if (!L || !L.request) return tandai(); var mulai = false;
      return new Promise(function (ok, no) {
        var t = setTimeout(function () { if (!mulai) { mulai = true; tandai().then(ok, no); } }, 13000);       // lebih lama dari dua kali batas tunggu /api/alat
        L.request('ud_alat', function () { if (mulai) return; mulai = true; clearTimeout(t); var j = tandai(); j.then(ok, no); return j; }).catch(function () { if (!mulai) { mulai = true; clearTimeout(t); tandai().then(ok, no); } });
      });
    };
    /* Saat banyak tamu datang bersamaan server bisa menolak sebentar. Halaman mencoba lagi sendiri dengan jeda acak, tamu tidak perlu menekan apa pun.
       Aman diulang: perangkat yang sudah tercatat tidak dicatat dua kali. */
    var cobaMasuk = function (n) {
      return Jaringan.aksi('publik.masuk', { slug: slug, kode: kode, alat: alat }, { sekali: true, batas: 45000, token: token }).catch(function (e) {
        if (n >= 5 || !/^(JARINGAN|SERVER_BUSY)$/.test(e.code)) throw e; return new Promise(function (ok) { setTimeout(ok, [700, 2500, 5000, 7500, 9000][n] * (.6 + Math.random() * .8)); }).then(function () { return cobaMasuk(n + 1); });
      });
    };
    var masukPrivat = function () { try { token = localStorage.getItem('ud_token') || ''; } catch (e) { } return kenali().then(function (v) { alat = v; lapor('alat-siap'); return cobaMasuk(0); }).then(function (x) { lapor('masuk', { keadaan: x.keadaan, alasan: x.alasan }); return x; }); };
    /* desain & nama tamu diminta bersamaan dalam satu panggilan; di Vercel desain sudah menempel di halaman */
    var awal = window.__AWAL__, tamuJ, desainJ, tamuSiap = null;
    function ambilTamu() {
      // Dua percobaan terbatas. Jangan ulangi registrasi perangkat privat.
      return Jaringan.aksi('publik.tamu', Object.assign({ slug:slug, kode:kode }, alat ? { alat:alat } : {}),
        { baca:false, batas:12000, token:token });
    }
    function periksa(t) {
      if (!t || !Object.prototype.hasOwnProperty.call(t,'tamu') ||
          (t.tamu !== null && (!t.tamu || typeof t.tamu.nama !== 'string' || !t.tamu.nama.trim())) ||
          (t.ucapan != null && !Array.isArray(t.ucapan))) throw new Error('Data tamu tidak lengkap.');
      return t;
    }
    function pastikanTamu(d) {
      if (d.keadaan !== 'ADA' || draf) return d;
      var baca = tamuJ.then(periksa).catch(function () { return ambilTamu().then(periksa); });
      tamuJ = baca;
      if (!kode || d.pemilik) { baca.catch(function () {}); return d; }
      // Link pribadi harus terverifikasi sebelum nama, RSVP dan status buka ditampilkan.
      return baca.then(function (t) {
        if (!t.tamu) {
          layar('Data tamu tidak ditemukan', 'Periksa link pribadi Anda atau minta link terbaru kepada pengundang.', true);
          return null;
        }
        tamuSiap = t;
        return t.desain ? Object.assign({}, d, { desain: t.desain }) : d;       // undangan gabungan untuk tamu satu acara
      }, function () {
        layar('Data tamu belum dimuat', 'Periksa koneksi internet, lalu coba lagi.', true);
        return null;
      });
    }
    if (draf) { desainJ = Jaringan.aksi('publik.draf', { draf: draf }, { baca: true }); tamuJ = Promise.resolve(null); }
    else if (awal) { desainJ = Promise.resolve(awal); tamuJ = awal.keadaan === 'PRIVAT' ? Promise.resolve(null) : ambilTamu(); }
    else { var g = Jaringan.aksi('batch', { calls: [{ action: 'publik.desain', payload: { slug: slug } }, { action: 'publik.tamu', payload: { slug: slug, kode: kode } }] }, { baca: true, batas: 20000 }).then(function (h) { if (!h[0].ok) throw new Error(h[0].error.message); return h; }); desainJ = g.then(function (h) { return h[0].data; }); tamuJ = g.then(function (h) { if (!h[1] || !h[1].ok) throw new Error('Data tamu belum dimuat.'); return h[1].data; }); }
    tamuJ.catch(function () { });
    desainJ.then(function (d) { lapor('desain', { keadaan: d.keadaan, awal: awal ? 1 : 0 }); if (!draf && LayarMuat.pasang) LayarMuat.pasang(root, d.desain ? CC.util.muat(d.desain) : d.muat); if (d.keadaan !== 'PRIVAT') return d; return masukPrivat().then(function (x) { tamuJ = Promise.resolve(x.masuk); return x; }); }).then(pastikanTamu).then(function (d) {
      if (!d) return;
      if (d.keadaan === 'TERKUNCI') { if (usaiJaga) usaiJaga(); var tp = d.tampil || {}, ts = d.alasan === 'TANPA_SIMPAN'; root.className = ''; document.body.style.backgroundColor = tp.latar || ''; return LayarPrivat.gambar(root, tp, ts ? 'Browser ini tidak mengizinkan penyimpanan data. Matikan mode penyamaran atau izinkan cookie, lalu coba lagi.' : d.alasan === 'PENUH' ? '' : tp.pesan || 'Buka lewat link pribadi yang dikirimkan kepada Anda.', ts); }
      if (d.keadaan === 'BELUM') return layar('Undangan belum tersedia', 'Pemilik undangan masih menyiapkannya. Silakan buka lagi nanti.');
      if (d.keadaan === 'BERAKHIR') return layar('Undangan sudah berakhir', 'Terima kasih atas doa dan perhatian Anda.');
      if (d.keadaan !== 'ADA') return layar('Undangan tidak ditemukan', 'Periksa kembali link yang Anda terima.');
      document.title = 'Undangan ' + d.judul; if (usaiJaga && !d.desain.ai) usaiJaga(); var mesin = Undangan, tampilkan = function () { LayarMuat.selesai(root, draf ? '' : slug, d.desain, function () {
      if (usaiJaga) usaiJaga();
      root.textContent = '';
      var data = tamuSiap || (draf ? { tamu:{ nama:'Bapak Ahmad & Keluarga', batas:3 }, ucapan:[] } : null);
      var S = mesin.tampil(root, d.desain, {
        judul: d.judul, memuatTamu: !data, kode: kode, contoh: false, saatGalat: function () { if (window.S) window.S.akhir(); layar('Undangan tidak dapat ditampilkan', 'Periksa koneksi internet, lalu coba lagi.', true); },
        tamu:data && data.tamu, ucapan:data && data.ucapan || [], ditutup:data && data.ditutup,
        kirimRsvp: function (p) { return aksi('publik.rsvp', p); }, kirimUcapan: function (p) { return aksi('publik.ucapan', p); },
        /* Catatan "sudah dibuka" tidak ditunggu tamu. Bila server sibuk, diulang jarang-jarang dan menyebar supaya tidak berebut giliran
           dengan tamu yang sedang masuk. Server hanya mencatat yang pertama, jadi pengulangan aman. */
        saatBuka: function () {
          if (draf) return; tamuJ.then(function (t) {
            if (!t || !t.tamu) return; var kirim = function (n) { return Jaringan.aksi('publik.dibuka', Object.assign({ slug: slug, kode: kode }, alat ? { alat: alat } : {}), { sekali: true, batas: 20000, token: token }).catch(function (e) { if (n < 9 && /^(JARINGAN|SERVER_BUSY|SERVER)$/.test(e.code)) setTimeout(function () { kirim(n + 1); }, 15000 * Math.min(n + 1, 5) * (.7 + Math.random() * .6)); }); }; kirim(0);
          }).catch(function () { });
        }
      }).mulai();
      window.S = S; lapor('digambar');
      if (!data) {
        var tunggu = function (janji) {
          janji.then(function (t) {
            if (window.S === S) S.setTamu(t.tamu,t.ucapan || [],t.ditutup);
          }, function () {
            if (window.S !== S) return;
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'ulang-tamu';
            b.textContent = 'Data tamu dan ucapan belum dimuat. Coba lagi';
            b.onclick = function () {
              b.remove(); tamuJ = ambilTamu().then(periksa); tunggu(tamuJ);
            };
            root.appendChild(b);
          });
        };
        tunggu(tamuJ);
      }
      var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1200); }; if (!(navigator.connection && navigator.connection.saveData)) idle(function () { S.siapkanMusik(); });
      if (draf || d.pemilik) { var p = document.createElement('div'); p.textContent = draf ? 'Pratinjau draf · berlaku 24 jam' : 'Anda membuka sebagai pemilik · jatah tamu tidak berkurang'; p.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:60;background:#1C2230;color:#fff;font:600 13px/28px system-ui;text-align:center;pointer-events:none'; document.body.appendChild(p); }
      }, function (e) { console.error(e); layar('Undangan tidak dapat ditampilkan', 'Coba muat sekali lagi. Bila tetap terjadi, hubungi pengirim undangan.', true); }); };
      if (!d.desain.ai) return tampilkan();
      /* Template AI: mesinnya hanya diunduh bila dibutuhkan */
      return Promise.all([muatSkrip('js/logika/Logika_Rakit.js'), muatSkrip('js/logika/Logika_Kontrak.js'), muatSkrip('js/undangan/ai.js')]).then(function () { mesin = UndanganAI; tampilkan(); });
    }).catch(function (e) { layar('Undangan tidak dapat dibuka', e.message, true); });
  });
})();
