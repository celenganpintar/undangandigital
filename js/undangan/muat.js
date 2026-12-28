/* muat.js — layar loading undangan. Setelannya di tema.muat; di Vercel sudah menempel di halaman, jadi tampil sebelum desainnya digambar.
   m = {on, g:'segel|inisial|gambar|tanpa', gbr, uk, an, teks, f, fuk, w, lt, latarGbr, gelap, tanda, d} */
var LayarMuat = {
  angka: function (v, a, b, d) { v = v === '' || v === null || v === undefined ? NaN : Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; },
  lama: function (o) { return o ? this.angka(o.m.d, 0, 8, 1.5) * 1000 : 0; },
  gambar: function (wadah, o) {
    var m = o.m, A = this.angka, H = function (v, d) { return /^#[0-9a-f]{6}$/i.test(v || '') ? v : d; }, W = o.warna || {}, w = H(m.w, H(W.utama, '#4A5239')), l = H(m.lt, H(W.latar, '#F4EFE6')), el = function (t, k) { var e = document.createElement(t); if (k) e.className = k; return e; };
    var r = el('div', 'layar lmu'), uk = A(m.uk, 40, 260, 110), an = /^(denyut|putar|melayang|ayun|diam)$/.test(m.an) ? m.an : 'denyut', g = m.g || 'segel', q = /^orn:([a-z-]+)$/.exec(m.gbr || ''), x = null, f = m.f || (o.font || {}).judul;
    r.setAttribute('role', 'status'); r.setAttribute('aria-label', 'Memuat undangan'); r.style.color = w; r.style.backgroundColor = l; r.style.setProperty('--lw', w);
    if (Media.urai(m.latarGbr)) { var b = el('img', 'lpf'); b.alt = ''; Media.gambar(b, m.latarGbr, 1200); r.appendChild(b); var t = el('i', 'lmg'); t.style.opacity = A(m.gelap, 0, 90, 30) / 100; r.appendChild(t); }
    if (g === 'inisial' && o.ini) { x = el('span', 'lmi'); x.textContent = o.ini; x.style.fontSize = Math.min(uk, 260) * .55 + 'px'; x.style.fontFamily = Font.css(f); }
    else if (g === 'gambar' && q && Ornamen.daftar[q[1]]) { x = el('span', 'lmo'); x.innerHTML = Ornamen.svg(q[1]); }
    else if (g === 'gambar' && Media.urai(m.gbr) && Media.urai(m.gbr).f !== 'json') { x = el('img', 'lpg'); x.alt = ''; Media.gambar(x, m.gbr, 480); }
    else if (g === 'segel') { x = el('span', 'lmo'); x.innerHTML = Ornamen.svg('segel', [H(W.aksen, w)]); }
    if (x) { if (g !== 'inisial') x.style.width = uk + 'px'; x.classList.add('lm-' + an); r.appendChild(x); }
    if (o.teks) { var p = el('p', 'lmt'); p.textContent = o.teks; p.style.fontFamily = Font.css(f); p.style.fontSize = A(m.fuk, 12, 48, 22) + 'px'; r.appendChild(p); }
    if (/^(garis|titik|lingkar)$/.test(m.tanda || '')) { var d = el('div', 'lmd ' + m.tanda); d.innerHTML = m.tanda === 'titik' ? '<i></i><i></i><i></i>' : '<i></i>'; r.appendChild(d); }
    if (f && (o.teks || g === 'inisial')) Font.pakai([f]); wadah.textContent = ''; wadah.appendChild(r); return r;
  },
  /* halaman tamu: tampil secepatnya. Setelan terakhir tiap undangan diingat, untuk kunjungan berikutnya bila belum menempel di halaman. */
  t0: 0,
  kunci: function (s) { return 'ud_muat_' + s; },
  awal: function (slug) {
    var a = window.__AWAL__, o = null, z = document.getElementById('lmb'); if (z) z.remove(); try { if (a && a.desain) o = CC.util.muat(a.desain); else if (a && a.muat) o = a.muat; else if (window.__MUAT__) o = window.__MUAT__; else if (!a && slug) o = JSON.parse(localStorage.getItem(this.kunci(slug)) || 'null'); if (!o || !o.m) return false; this.gambar(document.getElementById('undangan'), o); this.t0 = performance.now(); return true; } catch (e) { return false; }
  },
  /* Setelan loading sudah diketahui tetapi undangannya belum boleh atau belum bisa digambar (misalnya perangkat privat masih diperiksa):
     ganti loading bawaan sekarang juga, jangan menunggu sampai semuanya selesai. */
  pasang: function (root, o) {
    if (!o || !o.m || root.querySelector('.lmu')) return; try { this.gambar(root, o); this.t0 = performance.now(); this.lapor('loading-pilihan'); } catch (e) { }
  },
  lapor: function (n, d) { if (window.__D) window.__D(n, d); },
  /* Menunggu terlalu lama: beri tahu tamu, lalu sediakan tombol coba lagi. Tidak muncul pada koneksi biasa. */
  jaga: function (root) {
    var s = this, T = [], tulis = function (t, tombol) { var l = root.querySelector('#tunggu,.lmu'), p = document.getElementById('lama-muat'); if (!l) return; if (!p) { p = document.createElement('div'); p.id = 'lama-muat'; p.setAttribute('role', 'status'); document.body.appendChild(p); } p.textContent = t; if (tombol) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Coba lagi'; b.onclick = function () { location.reload(); }; p.appendChild(b); } s.lapor('pesan-lama', { tombol: tombol ? 1 : 0 }); };
    T.push(setTimeout(function () { tulis('Koneksi sedang lambat. Undangan masih dimuat…'); }, 9000), setTimeout(function () { tulis('Undangan belum bisa dimuat.', true); }, 28000));
    return function () { T.forEach(clearTimeout); var p = document.getElementById('lama-muat'); if (p) p.remove(); };
  },
  /* desain sudah siap: tunggu sampai lama tampil terpenuhi, gambar undangan di bawahnya, lalu loading memudar */
  selesai: function (root, slug, desain, lanjut, gagal) {
    var s = this, o = CC.util.muat(desain); try { if (slug) { if (o) localStorage.setItem(this.kunci(slug), JSON.stringify(o)); else localStorage.removeItem(this.kunci(slug)); } } catch (e) { }
    // Pertahankan layar yang sedang terlihat sampai sampul siap agar warna tema
    // tidak muncul sekejap di antara layar pemuatan dan lapisan pertama.
    function tampil(l) {
      if (!l) { try { return lanjut(); } catch (e) { if (gagal) return gagal(e); throw e; } }
      l.classList.add('lmx'); document.body.appendChild(l);
      try { lanjut(); } catch (e) { l.remove(); s.lapor('gambar-gagal', { pesan: e && e.message }); if (gagal) return gagal(e); throw e; }
      var sec = root.querySelector('.b-sampul.menyiapkan-lapis');
      function selesai() {
        l.style.pointerEvents = 'none'; s.lapor('loading-hilang'); if (!o) return l.remove();
        requestAnimationFrame(function () { requestAnimationFrame(function () { l.style.opacity = 0; }); });
        setTimeout(function () { l.remove(); }, 650);
      }
      if (sec && sec.__lapisanSiap) sec.__lapisanSiap.then(selesai,selesai);
      else selesai();
    }
    if (!o) return tampil(root.querySelector('#tunggu,.lmu'));
    // Gunakan waktu layar pemuatan pilihan pemilik untuk mulai mengunduh lapisan terdepan.
    var b = (desain.bagian || []).find(function (x) { return x.tipe === 'sampul' && !x.sembunyi; });
    if (b) [b.latar && b.latar.aset,b.isi && b.isi.foto].concat((b.hiasan || []).filter(function (h) {
      return !h.sembunyi;
    }).map(function (h) { return h.aset; })).filter(function (r) {
      return /:(png|webp):[01]$/.test(r) && Media.urai(r);
    }).slice(0,6).forEach(function (r) { Media.muat(r).catch(function () {}); });
    if (!root.querySelector('.lmu')) { this.gambar(root, o); this.t0 = performance.now(); }
    clearTimeout(s.tm);
    s.tm = setTimeout(function () { tampil(root.querySelector('.lmu')); }, Math.max(0, s.lama(o) - (performance.now() - s.t0)));
  }
};
