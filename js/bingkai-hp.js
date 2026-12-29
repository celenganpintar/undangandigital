/* bingkai-hp.js — v2.14.0: badan HP yang dipakai editor, pratinjau, katalog, dan halaman depan.
   Layar di dalamnya selalu berukuran HP asli. Yang diperbesar atau diperkecil adalah seluruh HP, jadi tata letak undangan tidak pernah berubah saat zoom. */
var BingkaiHP = {
  TEPI: 11, ATAS: 86,      // tebal badan, dan bilah status + alamat browser sebelum layar penuh
  /* HP yang banyak dipakai di Indonesia: lebar, tinggi saat bilah browser tampil, tinggi layar penuh */
  UJI: [['390', 'Kanvas standar', 390, 670, 844], ['360', 'Android 360 × 800 (Redmi, Vivo, Oppo, Infinix)', 360, 616, 800], ['393', 'Android 393 × 873 (Samsung A, Redmi Note)', 393, 727, 873], ['412', 'Android besar 412 × 915', 412, 740, 915], ['wa', 'Dibuka di dalam WhatsApp 360 × 800', 360, 560, 800], ['ip', 'iPhone 14 / 15', 390, 664, 844], ['ipm', 'iPhone Pro Max', 430, 739, 932], ['se', 'iPhone SE (layar pendek)', 375, 553, 667]],
  html: function (isi, kelas, ruang) { return '<div class="hpb ' + (kelas || '') + '"><div class="hpb-l"><div class="hpb-a" aria-hidden="true"><span class="hpb-s"><b>9.41</b><i></i></span><span class="hpb-u">' + ik('kunci') + '<em>undangan-anda</em></span></div><div class="hpb-k' + (ruang ? ' ' + ruang : '') + '">' + isi + '</div><div class="hpb-n" aria-hidden="true"><i></i></div></div><span class="hpb-p" aria-hidden="true"></span></div>'; },
  /* w = lebar layar, h = tinggi yang terlihat undangan, penuh = tinggi layar HP, s = skala */
  pas: function (e, w, h, penuh, s) {
    var g = h < penuh - 4, a = g ? Math.min(this.ATAS, penuh - h) : 0, t = e.style; e.classList.toggle('ada-bilah', g); t.width = w + 'px'; t.height = penuh + 'px'; t.setProperty('--ha', a + 'px'); t.setProperty('--hn', Math.max(0, penuh - h - a) + 'px'); t.transform = s === undefined ? '' : 'scale(' + s + ')'; return [(w + 2 * this.TEPI) * (s || 1), (penuh + 2 * this.TEPI) * (s || 1)];
  }
};
