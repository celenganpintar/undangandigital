/* halaman.js — alur halaman tamu: baca link, ambil undangan & nama tamu, catat saat dibuka, kirim RSVP dan ucapan. */
(function () {
  'use strict';
  var root = document.getElementById('undangan'), q = location.search, sp = new URLSearchParams(q);
  document.getElementById('tunggu').innerHTML = Ornamen.svg('segel') + '<p>Membuka undangan…</p>';
  function layar(j, t, ulang) { root.className = ''; root.innerHTML = '<div class="layar">' + Ornamen.svg('zaitun') + '<h1></h1><p></p></div>'; root.querySelector('h1').textContent = j; root.querySelector('p').textContent = t; if (ulang) { var b = document.createElement('button'); b.textContent = 'Coba lagi'; b.style.cssText = 'font:inherit;min-height:48px;padding:8px 26px;border-radius:99px;border:1.5px solid #4A5239;background:#4A5239;color:#fff'; b.onclick = function () { location.reload(); }; root.querySelector('.layar').appendChild(b); } }
  /* Kanvas editor & galeri template: induknya yang menggambar */
  if (sp.has('bingkai')) { root.textContent = ''; window.siapBingkai = true; if (parent !== window && parent.saatBingkaiSiap) parent.saatBingkaiSiap(window); return; }
  function siap(f) { if (KONFIG.DEMO) muatSkrip('js/demo.js').then(function () { return Demo.siap(); }).then(f).catch(function (e) { layar('Undangan tidak dapat dibuka', e.message, true); }); else f(); }

  /* bentuk link: /slug/kode (Vercel) atau /u/?slug/kode (GitHub Pages) */
  var draf = sp.get('draf'), m = window.__LINK__ || (/^\??\/?([a-z0-9-]{3,50})(?:\/([A-Za-z0-9]{0,40}))?(?:[&=].*)?$/.exec(decodeURIComponent(q.slice(1))) || []).slice(1), slug = m[0], kode = m[1] || '';
  siap(function () {
    if (!slug && !draf) return layar('Undangan tidak ditemukan', 'Periksa kembali link yang Anda terima.');
    var aksi = function (a, p, baca) { return Jaringan.aksi(a, Object.assign({ slug: slug, kode: kode }, p), { baca: baca }); };
    /* desain & nama tamu diminta bersamaan dalam satu panggilan; di Vercel desain sudah menempel di halaman */
    var awal = window.__AWAL__, tamuJ, desainJ;
    if (draf) { desainJ = Jaringan.aksi('publik.draf', { draf: draf }, { baca: true }); tamuJ = Promise.resolve(null); }
    else if (awal) { desainJ = Promise.resolve(awal); tamuJ = aksi('publik.tamu', {}, true); }
    else { var g = Jaringan.aksi('batch', { calls: [{ action: 'publik.desain', payload: { slug: slug } }, { action: 'publik.tamu', payload: { slug: slug, kode: kode } }] }, { baca: true }).then(function (h) { if (!h[0].ok) throw new Error(h[0].error.message); return h; }); desainJ = g.then(function (h) { return h[0].data; }); tamuJ = g.then(function (h) { return h[1].ok ? h[1].data : null; }); }
    tamuJ.catch(function () { });
    desainJ.then(function (d) {
      if (d.keadaan === 'BELUM') return layar('Undangan belum tersedia', 'Pemilik undangan masih menyiapkannya. Silakan buka lagi nanti.');
      if (d.keadaan === 'BERAKHIR') return layar('Undangan sudah berakhir', 'Terima kasih atas doa dan perhatian Anda.');
      if (d.keadaan !== 'ADA') return layar('Undangan tidak ditemukan', 'Periksa kembali link yang Anda terima.');
      document.title = 'Undangan ' + d.judul; root.textContent = '';
      var S = Undangan.tampil(root, d.desain, {
        judul: d.judul, memuatTamu: !draf, kode: kode, contoh: false,
        kirimRsvp: function (p) { return aksi('publik.rsvp', p); }, kirimUcapan: function (p) { return aksi('publik.ucapan', p); },
        saatBuka: function () { if (!draf) tamuJ.then(function (t) { if (t && t.tamu) return aksi('publik.dibuka', {}); }).catch(function () { }); }
      }).mulai();
      window.S = S; tamuJ.then(function (t) { S.setTamu(draf ? { nama: 'Bapak Ahmad & Keluarga', batas: 3 } : t && t.tamu, t ? t.ucapan : [], t && t.ditutup); }).catch(function () { S.setTamu(null, [], false); });
      var idle = window.requestIdleCallback || function (f) { setTimeout(f, 1200); }; if (!(navigator.connection && navigator.connection.saveData)) idle(function () { S.siapkanMusik(); });
      if (draf) { var p = document.createElement('div'); p.textContent = 'Pratinjau draf · berlaku 24 jam'; p.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:60;background:#1C2230;color:#fff;font:600 13px/28px system-ui;text-align:center;pointer-events:none'; document.body.appendChild(p); }
    }).catch(function (e) { layar('Undangan tidak dapat dibuka', e.message, true); });
  });
})();
