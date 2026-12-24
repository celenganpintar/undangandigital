/* privat.js — halaman yang dilihat orang ketika link undangan privat dibuka di perangkat lain. Dipakai halaman tamu dan pratinjau di dashboard. */
var LayarPrivat = {
  BAWAAN: { judul: 'Undangan ini privat', pesan: 'Link ini sudah dibuka di perangkat lain, sehingga tidak bisa dibuka di sini. Bila Anda penerimanya dan baru berganti HP atau browser, silakan hubungi pengirim undangan.', logo: 'orn:zaitun', ukuran: 86, warna: '#4A5239', latar: '#F4EFE6', kotak: '#FFFFFF' },
  /* o: pengaturan pemilik (boleh kosong), pesan: isi pesan yang dipakai, ulang: tampilkan tombol Coba lagi */
  gambar: function (wadah, o, pesan, ulang) {
    o = o || {}; var B = this.BAWAAN, el = function (t, k) { var e = document.createElement(t); if (k) e.className = k; return e; }, w = o.warna || B.warna, l = o.latar || B.latar, r = el('div', 'layar'), isi = r, u = o.ukuran || B.ukuran, logo = o.logo || B.logo, q = /^orn:([a-z-]+)$/.exec(logo);
    r.style.color = w; r.style.backgroundColor = l;
    if (o.foto) { var f = el('img', 'lpf'); f.alt = ''; Media.gambar(f, o.foto, 1200); r.appendChild(f); }
    if (o.kotak) { isi = el('div', 'lpk'); isi.style.backgroundColor = o.kotak; r.appendChild(isi); }
    if (q && Ornamen.daftar[q[1]]) { var s = el('span', 'lps1'); s.innerHTML = Ornamen.svg(q[1]); s = s.firstChild; s.style.width = u + 'px'; isi.appendChild(s); }
    else if (Media.urai(logo)) { var g = el('img', 'lpg'); g.alt = ''; g.style.width = u + 'px'; Media.gambar(g, logo, 480); isi.appendChild(g); }
    var h = el('h1'), p = el('p'); h.textContent = o.judul || B.judul; p.textContent = pesan || o.pesan || B.pesan; isi.appendChild(h); isi.appendChild(p);
    if (ulang) { var b = el('button'); b.textContent = 'Coba lagi'; b.style.cssText = 'font:inherit;min-height:48px;padding:8px 26px;border-radius:99px;border:1.5px solid ' + w + ';background:' + w + ';color:' + (o.kotak || l); b.onclick = function () { location.reload(); }; isi.appendChild(b); }
    wadah.textContent = ''; wadah.appendChild(r); return r;
  }
};
