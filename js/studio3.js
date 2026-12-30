/* studio3.js — Studio 3D: film pendek dari beberapa adegan. Tiap adegan = satu posisi kamera (kam.pos) berisi gambar dan tulisan.
   Tab Elemen memindahkan gambar, tab Kamera menggerakkan kamera, tab Tumpukan mengatur jarak depan-belakang.
   Alat edit langsung (gagang, animasi, lapis, bilah HP) ada di studio3-alat.js.
   Bekerja pada salinan bagian yang dipilih; desain baru berubah setelah "Selesai" ditekan. */
var St3 = null, MAKS3 = 20;
function lebarHP3() { return (St3 && St3.acuanHP || {}).w || 390; }
function tinggiHP3() { return (St3 && St3.acuanHP || {}).h || 670; }
var GERAK3 = [
  ['dekati', 'Dekati, kiri, kanan', [[0, 0, 1, 0, 1.5], [0, 0, 1.7, 3, 1], [13, 0, 1.8, 2, 2], [-13, 0, 1.8, 2.5, 2], [0, 0, 2.4, 3, 3]], 15, [0, 4]],
  ['tembus', 'Menembus ke dalam', [[0, 0, 1, 0, 1], [0, 4, 1.6, 2.5, 0], [0, 0, 2.6, 4, 3]], 20, [0, 2]],
  ['pelan', 'Mendekat pelan', [[0, 0, 1, 0, .5], [0, 0, 1.3, 8, 3]], 20],
  ['mundur', 'Mundur megah', [[0, 0, 2.6, 0, .8], [0, 0, 1, 5, 3]], 20, [1]],
  ['layang', 'Melayang', [[0, 0, 1, 0, 3]], 80],
  ['keliling', 'Keliling', [[0, 0, 1.12, 0, .5], [9, -4, 1.18, 3, 0], [0, 5, 1.25, 3, 0], [-9, -2, 1.18, 3, 0]], 20, null, 'ulang']
];
var PINDAH3 = [['maju', 'Maju', 'tambah'], ['kiri', 'Geser kiri', 'kiri'], ['kanan', 'Geser kanan', 'kanan'], ['mundur', 'Mundur', 'minus'], ['diam', 'Tetap', 'jeda']];
function buka3(tab) {
  if (!E || !E.S || St3) return; var x = E, b0 = bg(); if (!b0) return; Pop.tutup(); Menu.tutup(); x.S.henti3();
  var b = Templat.salin(b0), z = St3 = { acuanHP:ukuranDesainHP(x,b), x: x, b: b, i: 0, v: tab === 'tum' ? 'tum' : 'kam', m: tab === 'kam' ? 'kam' : 'el', h: '', undo: [], redo: [], lama: document.activeElement }; z.acara = Templat.salin(x.d.acara || {}); siapkan3(b); z.dasar = beku3(); try { z.gw = innerWidth > 900 && localStorage.getItem('ud_gw3') === '1'; } catch (e) { }
  var r = z.el = document.createElement('div'); r.className = 'st3'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'Studio 3D');
  r.innerHTML = '<header><button type="button" class="tb i t" data-s="batal" aria-label="Tutup tanpa menyimpan">' + ik('tutup') + '</button><b class="potong">Studio<span class="tx"> 3D</span></b><button type="button" class="tb k t" data-s="adegan" aria-label="Adegan tersimpan">' + ik('kotak') + '<span class="tx">Tersimpan</span></button><button type="button" class="tb i t" data-s="undo" aria-label="Urungkan">' + ik('undo') + '</button><button type="button" class="tb i t" data-s="redo" aria-label="Ulangi">' + ik('redo') + '</button><button type="button" class="tb u" data-s="selesai">Selesai</button></header>' +
    '<div class="s3p"><div class="s3t" role="tablist">' + [['el', 'Elemen', 'gambar'], ['kam', 'Kamera', 'video'], ['tum', 'Tumpukan', 'lapis']].map(function (t) { return '<button type="button" role="tab" data-s="tab" data-t="' + t[0] + '">' + ik(t[2]) + t[1] + '</button>'; }).join('') + '</div><div class="s3k">' + BingkaiHP.html('', 's3hp') + '<iframe title="Pratinjau 3D" src="u/?bingkai=1&edit=1" tabindex="-1"></iframe><i class="s3kb" hidden></i><div class="s3o" aria-label="Pratinjau adegan"></div>' + gagang3() + '</div><div class="s3z"><button type="button" data-s="kecil" aria-label="Mundur">' + ik('minus') + '</button><output></output><button type="button" data-s="besar" aria-label="Maju">' + ik('tambah') + '</button><button type="button" class="s3zu" data-s="awal" aria-label="Kembali ke tampilan utuh" title="Kembali ke tampilan utuh" hidden>' + ik('segar') + '</button></div><p class="s3h" role="status"></p></div>' +
    '<div class="s3w"><div class="s3gw" hidden></div><button type="button" class="s3m" data-s="putar"></button><button type="button" class="s3wt" data-s="waktu">' + ik('jam') + '<b>Waktu</b></button><div class="s3j"></div></div><div class="s3q" role="toolbar" aria-label="Alat cepat"></div><aside class="s3a"></aside>';
  document.body.appendChild(r); document.documentElement.classList.add('kunci3'); z.fr = $('iframe', r); z.o = $('.s3o', r); z.ro = new ResizeObserver(ukur3s); z.ro.observe($('.s3k', r)); r.addEventListener('click', klik3); r.addEventListener('input', isi3); pasangGeser3(z); pasangGagang3(z); pasangWaktu3(z); z.lipat = matchMedia('(max-width:900px)').matches; z.jaga = 1; window.addEventListener('keydown', tombol3, true); gambar3(); $('[data-s=selesai]', r).focus({ preventScroll: true });
  saatBingkai(z.fr).then(function (w) {
    if (St3 !== z) return; z.w = w; z.doc = w.document; var st = z.doc.createElement('style'); st.textContent = '*{cursor:default!important}body{overflow:hidden!important}.isi [data-k]{pointer-events:auto!important}.isi.pl3{outline:2px dashed #6669A6;outline-offset:-10px}'; z.doc.head.appendChild(st); mesin3(); }).catch(function (e) { toast(e.message, 'salah'); });
}
/* data lama (gerakan siap pakai v2.0 ke bawah) diterjemahkan menjadi posisi kamera */
function siapkan3(b) {
  var k = b.kam = b.kam || {}; b.hiasan = b.hiasan || []; b.hiasan.forEach(function (h) { if (typeof h.z !== 'number' || !isFinite(h.z)) h.z = h.depan ? 40 : -40; h.depan = h.z > 0 ? 1 : 0; }); if (Array.isArray(k.pos) && k.pos.length) { k.on = 1; pindahMasuk3(b); return; }
  var q = k.on ? +k.kuat || 1 : 1, sk = function (v) { return +Math.min(4, 1000 / (1000 - Math.min(420, (+v || 0) * 3.2 * q))).toFixed(2); }, a = sk(k.zA), c = sk(k.zB); k.pos = [pos3(0, 0, a, 3, k.on && a !== c ? .2 : 2)]; if (k.on && a !== c) { k.pos.push(pos3(0, 0, c, +k.d || 8, 2)); if (k.bolak) { k.ul = 'ulang'; k.pos[0].d = +k.d || 8; } }
  k.ay = k.on ? Math.min(100, Math.round(Math.max(+k.gx || 0, +k.gy || 0) * q)) : 20; if (k.miring === undefined) k.miring = 1; ['p', 'zA', 'zB', 'gx', 'gy', 'bolak', 'd', 'kuat', 'gulir', 'pemicu'].forEach(function (n) { delete k[n]; }); k.kuat = 1; k.on = 1; pindahMasuk3(b);
}
function pos3(x, y, s, d, t, f) { var p = { id: 'p' + Templat.id(), x: x, y: y, s: s, d: d, t: t }; if (f) p.f = f; return p; }
function tutup3() { var z = St3; if (!z) return; St3 = null; clearTimeout(z.tb); (z.tunda || []).forEach(function (t) { clearTimeout(t); }); cancelAnimationFrame(z.raf); z.ro.disconnect(); if (z.S) try { z.S.akhir(); } catch (e) { } window.removeEventListener('keydown', tombol3, true); z.el.remove(); document.documentElement.classList.remove('kunci3'); if (z.lama && z.lama.isConnected) z.lama.focus({ preventScroll: true }); }
function mesin3() {
  var z = St3; if (!z || !z.w) return; if (z.S) z.S.akhir(); ukuranBingkai3(z); z.doc.documentElement.style.setProperty('--lhe', tinggiHP3() + 'px');
  var r = z.doc.getElementById('undangan'), d = Object.assign({}, z.x.d, { bagian: [z.b], acara: z.acara, musik: {}, tema: Object.assign({}, z.x.d.tema, { partikel: '' }) }); r.textContent = '';
  z.S = z.w.Undangan.tampil(r, d, { edit: true, jenis: z.x.jenis, ukurUlang: function () {
    if (St3 === z && z.S && !z.main && !z.raf) tatap3();
  } }).mulai(); z.S.usai3 = function () { if (St3 === z && z.main) { z.main = false; pulihPilih3(); tandai3(); tatap3(); gambar3(); } }; z.w.scrollTo(0, 0); ukur3s(); tatap3(); (z.tunda || []).forEach(function (t) { clearTimeout(t); }); z.tunda = [300, 1200].map(function (t) { return setTimeout(function () { if (St3 === z && !z.main && !z.raf) tatap3(); }, t); });
}
/* menggambar ulang hanya bagian ini; dipakai setelah unsur ditambah, dihapus, atau diurungkan */
function ulang3() { var z = St3; if (!z.S) return; z.S.henti3(); z.S.d.bagian = [z.b]; z.S.gantiBagian(z.b.id); tatap3(); siapAlfa3(); }
/* Ruang kiri dan kanan untuk perspektif berada di luar kanvas HP. */
function ukuranBingkai3(z) {
  var tepi = z.v === 'tum' ? 255 : 0, lebar = lebarHP3() + 2 * tepi;
  z.fr.style.width = lebar + 'px';
  z.fr.style.height = tinggiHP3() + 'px';
  if (z.doc && z.doc.body) z.doc.body.style.padding = tepi ? '0 ' + tepi + 'px' : '';
  z.tepi3 = tepi;
  return lebar;
}
function ukur3s() {
  var z = St3; if (!z) return;
  var k = $('.s3k', z.el), lebar = ukuranBingkai3(z);
  /* HP utuh: halaman sampul tampil di bawah bilah browser, halaman isi selayar penuh. Di Tumpukan hanya kanvasnya yang tampil. */
  var hp = $('.s3hp', z.el), T = BingkaiHP.TEPI, h = tinggiHP3(), penuh = z.tepi3 ? h : Math.max(h, z.acuanHP.penuh || h), tepi = z.tepi3 ? 4 : 2 * T + 6;
  z.skala = Math.max(.1, Math.min((k.clientHeight - 4) / (penuh + tepi), (k.clientWidth - 16) / (lebar + (z.tepi3 ? 0 : 2 * T)), 1));
  hp.hidden = !!z.tepi3; BingkaiHP.pas(hp, lebarHP3(), h, penuh, z.skala); hp.style.left = (k.clientWidth - lebarHP3() * z.skala) / 2 + 'px'; hp.style.top = (k.clientHeight - penuh * z.skala) / 2 + 'px';
  var turun = penuh - h > 4 ? (Math.min(BingkaiHP.ATAS, penuh - h) - (penuh - h) / 2) * z.skala : 0; z.fr.style.transform = 'translate(-50%,-50%) translateY(' + turun + 'px) scale(' + z.skala + ')'; z.fr.style.borderRadius = z.tepi3 ? '' : penuh > h ? '0' : '42px';
  bingkai3();
}
function elH3(id) { var z = St3; return z.doc && z.doc.querySelector('.hs[data-h="' + id + '"]'); }
function hs3() { var z = St3; return z.b.hiasan.filter(function (h) { return h.id === z.h; })[0]; }
function kini3() { var z = St3, P = z.b.kam.pos; z.i = Math.max(0, Math.min(P.length - 1, z.i)); return P[z.i]; }
/* keluar dari tampak samping: ukuran layar dipulihkan dulu supaya hitungan letak gambar benar */
function satu3() { var z = St3, s = z.S.tiga.cari(z.b.id); z.v = z.el.dataset.v = 'kam'; if (s && s.classList.contains('pisah3')) z.S.tiga.pisah(z.b.id, false);
  if (z.tepi3) ukur3s(); }
function tatap3(p) {
  var z = St3; if (!z || !z.S) return; p = p || kini3(); z.kini = p; if (z.v === 'tum') { z.el.dataset.v = 'tum'; if (!z.tepi3) ukur3s(); z.S.tiga.pisah(z.b.id, true, z.b.kam.kuat || 1, function (h) { return !h.sembunyi && diAdegan3(h, p); }); } else { satu3(); z.S.tiga.tatap(z.b.id, p, z.h); }
  Array.from(z.doc.querySelectorAll('.pl3')).forEach(function (e) { e.classList.remove('pl3'); }); var e = z.h === 'isi' ? z.doc.querySelector('.bag>.isi') : z.h && elH3(z.h); if (e) e.classList.add('pl3'); bingkai3(); var hu = z.m === 'el' && (hs3() || blok3()); $('.s3z output', z.el).textContent = hu ? ukurTulis3(hu) : (+p.s).toFixed(1).replace('.', ',') + '×'; var q = kini3(); $('.s3zu', z.el).hidden = !!hu || z.v === 'tum' || !(q.a ? q.x !== q.a[0] || q.y !== q.a[1] || q.s !== q.a[2] : q.x || q.y || +q.s !== 1); ruang0(p); }
/* adegan yang masih kosong tidak punya apa pun yang ikut membesar. Bingkai ini menunjukkan batas layar utuh supaya zoom dan geseran terlihat */
function ruang0(p) {
  var z = St3, k = $('.s3k', z.el), e = $('.s3kb', k), on = z.v === 'kam' && !z.main && !isiAdegan3(kini3()).length, f, r, w, h, s = +p.s || 1; e.hidden = !on; if (!on) return;
  f = z.fr.getBoundingClientRect(); r = k.getBoundingClientRect(); w = lebarHP3() * s * z.skala; h = tinggiHP3() * s * z.skala; e.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + (f.left - r.left + f.width / 2 - w / 2 - (+p.x || 0) / 100 * w) + 'px;top:' + (f.top - r.top + f.height / 2 - h / 2 - (+p.y || 0) / 100 * w) + 'px';
}
/* perpindahan halus saat kartu posisi ditekan */
function pindah3(dari) {
  var z = St3, p = kini3(), t0 = performance.now(); cancelAnimationFrame(z.raf); if (!dari || z.v === 'tum' || !z.S) { z.raf = 0; return tatap3(); }
  dari = Object.assign({}, dari); (function r() { if (St3 !== z) return; var u = Math.min(1, (performance.now() - t0) / 480), e = u * u * (3 - 2 * u), m = function (n) { return dari[n] + (p[n] - dari[n]) * e; }; z.raf = u < 1 ? requestAnimationFrame(r) : 0; tatap3(u < 1 ? { id: p.id, x: m('x'), y: m('y'), s: m('s'), L: (dari.L || 0) + ((p.L || 0) - (dari.L || 0)) * e } : p); })();
}
function catat3(kunci) { var z = St3, t = Date.now(); z.di0 = null; if (kunci && z.kk === kunci && t - z.kt < 900) { z.kt = t; pisahPilihan3(); return; } z.undo.push(beku3()); if (z.undo.length > 50) z.undo.shift(); z.redo = []; z.kk = kunci; z.kt = t; tombolU3(); pisahPilihan3(); }
function tombolU3() { var z = St3; $('[data-s=undo]', z.el).disabled = !z.undo.length; $('[data-s=redo]', z.el).disabled = !z.redo.length; }
function mundur3(a, c) { var z = St3; if (!a.length) return; henti3s(); c.push(beku3()); cair3(a.pop()); z.kk = ''; if (z.h && z.h !== 'isi' && z.h.slice(0, 2) !== 'k:' && !hs3() && banyak3().length < 2) z.h = ''; ulang3(); gambar3(); }

/* ---------- panel */
function angka3(l, n, a, b, s, v, sat) { return '<label class="s3g"><span>' + l + '</span><output>' + tulis3(v, sat) + '</output><input type="range" data-n="' + n + '" data-sat="' + (sat || '') + '" min="' + a + '" max="' + b + '" step="' + s + '" value="' + v + '"></label>'; }
function tulis3(v, sat) { return sat === 'z' ? (+v > 5 ? 'Dekat ' + v : +v < -5 ? 'Jauh ' + -v : 'Tengah') : String(Math.round(v * 100) / 100).replace('.', ',') + (sat || ''); }
function cek3(l, n, v) { return '<label class="cek"><input type="checkbox" data-n="' + n + '"' + (v ? ' checked' : '') + '> ' + l + '</label>'; }
function gambar3() {
  var z = St3; if (!z) return; if (z.basi) { z.basi = 0; ulang3(); } var P = z.b.kam.pos; kini3(); tombolU3(); z.el.dataset.v = z.v; z.el.dataset.m = z.v === 'kam' ? z.m : ''; z.el.classList.toggle('adah', !!z.h && z.h !== 'isi'); z.el.classList.toggle('lipat3', !!z.lipat); $$('[data-s=tab]', z.el).forEach(function (t) { var on = t.dataset.t === (z.v === 'tum' ? 'tum' : z.m); t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
  bisik3(z.v === 'tum' ? 'Seret gambar untuk mengatur jaraknya' : z.m === 'el' ? 'Seret gambar atau tulisan untuk memindahkan' : z.m === 'el' ? '' : matchMedia('(pointer:coarse)').matches ? 'Seret dan cubit untuk mengatur kamera' : 'Seret dan gulir untuk mengatur kamera');
  $('.s3j', z.el).innerHTML = P.map(function (p, i) { var w = Math.min(100, 100 / p.s), x = Math.max(-10, Math.min(110 - w, 50 + p.x - w / 2)), y = Math.max(-10, Math.min(110 - w, 50 + p.y / 2.16 - w / 2)); return (i ? '<i class="s3y">' + tulis3(p.d, ' dtk') + '</i>' : '') + '<button type="button" class="s3c" data-s="pos" data-i="' + i + '" aria-label="Adegan ' + (i + 1) + '"><span class="s3v"><i style="width:' + w + '%;height:' + w + '%;left:' + x + '%;top:' + y + '%"></i></span><b>' + (i + 1) + '</b></button>'; }).join('') + (P.length < MAKS3 ? '<button type="button" class="s3c tmb" data-s="tambah" aria-label="Tambah adegan">' + ik('tambah') + '<b>Adegan</b></button>' : '');
  tandai3(); bilah3(); var a = $('.s3a', z.el), y = a.scrollTop, bk = $('details', a) && $('details', a).open; a.innerHTML = z.h ? panelUnsur3() : z.v === 'tum' ? panelTumpuk3() : z.m === 'el' ? panelAdegan3() : panelKamera3(); if (bk && $('details', a)) $('details', a).open = true; isiMedia(a); pasangKetik3(); pasangIsiBlok3(); garisWaktu3(); $('.s3wt', z.el).classList.toggle('on', !!z.gw); a.scrollTop = z.ph === z.h + z.v + z.m ? y : 0; z.ph = z.h + z.v + z.m;
}
/* petunjuk singkat di atas pratinjau, hilang sendiri */
function bisik3(t, tetap) { var z = St3, h = $('.s3h', z.el); if (h.textContent === t && !tetap) return; h.textContent = t; h.classList.remove('pudar'); clearTimeout(z.tb); z.tb = setTimeout(function () { h.classList.add('pudar'); }, tetap ? 1500 : 3000); }
function tandai3() { var z = St3; $('.s3m', z.el).innerHTML = ik(z.main ? 'jeda' : 'main') + '<b>' + (z.main ? 'Berhenti' : 'Putar') + '</b>'; $$('.s3c[data-i]', z.el).forEach(function (c) { var on = +c.dataset.i === (z.main ? z.mi : z.i); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); if (on && z.gk !== c.dataset.i + z.main) { var j = c.parentNode; j.scrollTo({ left: c.offsetLeft - j.clientWidth / 2 + 30, behavior: 'smooth' }); } }); z.gk = (z.main ? z.mi : z.i) + '' + z.main; }
function kepala3() {
  var z = St3, P = z.b.kam.pos, i = z.i;
  return '<div class="s3b"><h3>Adegan ' + (i + 1) + (P.length > 1 && i === P.length - 1 ? ' · akhir' : '') + '</h3><span><button type="button" class="tb i t" data-s="dariSini" aria-label="Putar dari adegan ini" title="Putar dari adegan ini">' + ik('main') + '</button><button type="button" class="tb i t" data-s="salinAdegan" aria-label="Salin adegan ini" title="Salin adegan ini">' + ik('salin') + '</button>' + (P.length > 1 ? '<button type="button" class="tb i t" data-s="kiri" aria-label="Geser ke lebih awal"' + (i ? '' : ' disabled') + '>' + ik('kiri') + '</button><button type="button" class="tb i t" data-s="kanan" aria-label="Geser ke lebih akhir"' + (i < P.length - 1 ? '' : ' disabled') + '>' + ik('kanan') + '</button><button type="button" class="tb i t bahaya" data-s="hapus" aria-label="Hapus adegan ini">' + ik('hapus') + '</button>' : '') + '</span></div>';
}
function pil3(s, L, v) { return '<div class="cps">' + L.map(function (x) { return '<button type="button" data-s="' + s + '" data-k="' + x[0] + '" class="' + (x[0] === v ? 'on' : '') + '" aria-pressed="' + (x[0] === v) + '">' + (x[2] ? ik(x[2]) : '') + x[1] + '</button>'; }).join('') + '</div>'; }
/* cara tiba di adegan ini, lamanya, dan apa yang terjadi sesudah adegan akhir */
function waktu3() {
  var z = St3, k = z.b.kam, P = k.pos, p = kini3(), i = z.i, ul = k.ul === 'ulang' && !k.akhir;
  return (i ? '<h3>Pindah ke adegan ini</h3>' + pil3('pindah', PINDAH3, p.g || '') : '') +
    (i || ul && P.length > 1 ? angka3('Lama perjalanan ke sini', 'pos.d', .5, 12, .5, p.d, ' dtk') : '') + angka3('Berhenti di sini', 'pos.t', 0, 12, .5, p.t, ' dtk') +
    (P.length > 1 && i === P.length - 1 ? '<h3>Setelah selesai</h3>' + pil3('usai', [['', 'Berhenti di sini']].concat(k.akhir ? [] : [['ulang', 'Ulangi terus']], z.b.tipe === 'sampul' ? [] : [['lanjut', 'Ke halaman berikutnya']]), ul ? 'ulang' : k.lanjut ? 'lanjut' : '') + '<h3>' + namaIsi3() + '</h3>' + pil3('akhir', [['', z.b.tipe === 'sampul' ? 'Selalu tampil' : 'Seperti biasa'], ['1', 'Muncul di adegan akhir']], k.akhir ? '1' : '') : '');
}
function namaIsi3() { return St3.b.tipe === 'sampul' ? 'Tulisan & tombol Buka' : 'Isi bagian'; }
function kosong3() { return '<div class="s3n">' + ik('lapis') + '<b>Belum ada gambar</b><button type="button" class="tb u" data-s="lorong">' + ik('lapis') + 'Contoh zoom 10 lapis</button><button type="button" class="tb" data-s="film">' + ik('main') + 'Contoh gerbang & pengantin</button><button type="button" class="tb" data-s="png">' + ik('unggah') + 'Unggah PNG</button><button type="button" class="tb" data-s="elemen">Pilih elemen</button><button type="button" class="tb" data-s="adegan">Adegan tersimpan</button><button type="button" class="tb t" data-s="contoh">Contoh taman bunga</button></div>'; }
function baris3(h) { var n = esc(namaHias(h.aset, h)); return '<div class="s3e' + (h.sembunyi ? ' mati' : '') + '"><button type="button" data-s="unsur" data-id="' + h.id + '">' + gbr3(h) + '<span class="potong">' + n + '</span>' + (h.m3 && h.m3.p || h.k3 && h.k3.p || h.g3 && h.g3.p || h.ulang && h.ulang.p ? '<i class="s3an" title="Ada animasi">' + ik('main') + '</i>' : '') + (h.tn ? '<small>' + tulis3(h.tn, ' dtk') + '</small>' : '') + '</button><button type="button" class="kc' + (h.kunci ? ' on' : '') + '" data-s="kunci" data-id="' + h.id + '" aria-pressed="' + !!h.kunci + '" aria-label="Kunci ' + n + '">' + ik(h.kunci ? 'kunci' : 'kunci2') + '</button><button type="button" class="kc' + (h.sembunyi ? ' on' : '') + '" data-s="sembunyi" data-id="' + h.id + '" aria-pressed="' + !!h.sembunyi + '" aria-label="Sembunyikan ' + n + '">' + ik(h.sembunyi ? 'mati' : 'mata') + '</button></div>'; }
function diAdegan3(h, p) { return !Array.isArray(h.di) || !h.di.length || h.di.indexOf(p.id) > -1; }
function isiAdegan3(p) { return St3.b.hiasan.filter(function (h) { return !h.sembunyi && diAdegan3(h, p); }); }
function panelAdegan3() {
  var z = St3, k = z.b.kam, P = k.pos, p = kini3(), D = z.b.hiasan.filter(function (h) { return diAdegan3(h, p); }).sort(function (a, b) { return a.z - b.z; }), L = z.b.hiasan.filter(function (h) { return D.indexOf(h) < 0; }), n = satuSatu3(p).length; if (!z.b.hiasan.length) return kosong3();
  return kepala3() + '<div class="baris"><button type="button" class="tb k" data-s="teks">' + ik('huruf') + 'Tulisan</button><button type="button" class="tb k" data-s="png">' + ik('unggah') + 'PNG</button><button type="button" class="tb k" data-s="elemen">' + ik('bunga') + 'Elemen</button></div><div class="baris"><button type="button" class="tb k u" data-s="paket">' + ik('efek') + 'Paket animasi</button><button type="button" class="tb k' + (z.bk ? ' on' : '') + '" data-s="banyak" aria-pressed="' + !!z.bk + '">' + ik('pilih') + 'Pilih banyak</button></div>' +
    '<div class="s3l">' + D.slice().reverse().map(baris3).join('') + (!k.akhir || z.i === P.length - 1 ? '<div class="s3e"><button type="button" data-s="unsur" data-id="isi"><span class="orn1">' + ik('huruf') + '</span><span class="potong">' + namaIsi3() + '</span></button></div>' : '') + '</div>' +
    (n > 1 ? '<button type="button" class="tb k" data-s="satu">' + ik('daftar') + 'Munculkan tulisan satu per satu</button>' : '') +
    (L.length ? '<details class="itm"><summary><span>Di adegan lain (' + L.length + ')</span>' + ik('kanan') + '</summary><div class="s3l">' + L.map(baris3).join('') + '</div></details>' : '') + waktu3() + '<button type="button" class="tb k" data-s="tambahKosong">' + ik('tambah') + 'Adegan kosong di lapis berikutnya</button><button type="button" class="tb k" data-s="lorong">' + ik('lapis') + 'Tambah sampai 10 lapis zoom</button><button type="button" class="tb k t" data-s="film">' + ik('main') + 'Pakai contoh gerbang & pengantin</button>';
}
function panelKamera3() {
  var z = St3, k = z.b.kam, p = kini3();
  return kepala3() + waktu3() + '<div class="baris"><button type="button" class="tb k" data-s="teks">' + ik('huruf') + 'Tulisan di sini</button>' + (p.x || p.y || +p.s !== 1 ? '<button type="button" class="tb k" data-s="awal">' + ik('segar') + 'Ke tampilan utuh</button>' : '') + '<button type="button" class="tb k" data-s="lorong">' + ik('lapis') + 'Sampai 10 lapis</button><button type="button" class="tb k" data-s="tambahKosong">' + ik('tambah') + 'Adegan kosong</button></div>' +
    '<h3>Gerakan siap pakai</h3><div class="cps">' + GERAK3.map(function (g) { return '<button type="button" data-s="siap" data-k="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>' +
    '<details class="itm"><summary><span>Lanjutan</span>' + ik('kanan') + '</summary><div class="tumpuk">' + angka3('Ayunan halus', 'k.ay', 0, 100, 5, k.ay === undefined ? 20 : k.ay) + cek3('Kamera mengikuti gulir tamu (bukan otomatis)', 'k.ikut', k.ikut === 1) + cek3('Putar sekali saja saat digulir kembali', 'k.sekali', k.sekali === 1) + cek3('Buramkan gambar yang sangat dekat', 'k.fokus', k.fokus !== 0) + cek3('Ikuti kemiringan HP atau mouse', 'k.miring', k.miring !== 0) + (k.miring !== 0 ? cek3('Minta izin kemiringan di iPhone', 'k.iph', k.iph === 1) : '') + '</div></details>';
}
function gbr3(h) { return '<span class="orn1">' + gbrHias(h.aset, h.warna) + '</span>'; }
function panelTumpuk3() {
  var z = St3, k = z.b.kam, L = z.b.hiasan.filter(function (h) { return diAdegan3(h, kini3()); }).map(function (h) { return { id: h.id, z: h.z, g: gbr3(h), n: namaHias(h.aset, h) }; }); L.push({ id: 'isi', z: .5, g: '<span class="orn1">' + ik('huruf') + '</span>', n: namaIsi3(), d: 1 }); L.sort(function (a, b) { return b.z - a.z; });
  if (!z.b.hiasan.length) return kosong3();
  return '<div class="baris"><button type="button" class="tb k" data-s="png">' + ik('unggah') + 'Tambah PNG</button><button type="button" class="tb k" data-s="elemen">' + ik('bunga') + 'Elemen</button>' + (L.length > 2 ? '<button type="button" class="tb k" data-s="rapi">Rapikan jarak</button>' : '') + '</div>' + jaga3() + angka3('Jarak antar tumpukan', 'k.kuat', .3, 2, .1, k.kuat || 1, '×') + '<div class="s3l"><small>Dekat kamera</small>' + L.map(function (l) { return '<div class="s3r">' + '<button type="button" data-s="unsur" data-id="' + l.id + '">' + l.g + '<span class="potong">' + esc(l.n) + '</span></button>' + (l.d ? '<small>Tengah</small>' : '<input type="range" data-n="z" data-id="' + l.id + '" min="-100" max="100" step="5" value="' + l.z + '" aria-label="Jarak ' + esc(l.n) + '">') + '</div>'; }).join('') + '<small>Jauh</small></div>' + (z.b.hiasan.length > 10 ? '<p class="catatan kuning">' + z.b.hiasan.length + ' gambar. Lebih dari 10 dapat memperlambat HP tamu.</p>' : '');
}
/* ---------- tindakan */
function henti3s() { var z = St3; cancelAnimationFrame(z.raf); z.raf = 0; if (z.main) { z.main = false; z.S.henti3(); pulihPilih3(); tandai3(); tatap3(); } }
function pulihPilih3() { var z = St3; if (z.hs && !z.h) z.h = z.hs; z.hs = ''; if (z.h && z.h !== 'isi' && z.h.slice(0, 2) !== 'k:' && !hs3() && banyak3().length < 2) z.h = ''; }
function posBaru3(p) { var z = St3, P = z.b.kam.pos; if (P.length >= MAKS3) { toast('Maksimal ' + MAKS3 + ' adegan.', 'salah'); return false; } z.i++; P.splice(z.i, 0, p); return true; }
/* zoom & letak kamera supaya satu gambar memenuhi layar */
function arah3(h) { var z = St3, e = elH3(h.id), q = z.S.tiga.skala(h, z.b.kam, { s: 1, L: h.L }), w = lebarHP3(), S = z.S.tiga.cari(z.b.id), m = Math.max(.9, Math.min(5, Math.min(.78 * w / e.offsetWidth, .62 * Math.min(tinggiHP3(), S.clientHeight) / Math.max(1, e.offsetHeight)))), d = q.d0 / m, s = Math.max(1, Math.min(4, 1000 / Math.max(250, 1000 - q.d0 + d))), X = e.offsetLeft + e.offsetWidth / 2 - w / 2, Y = e.offsetTop + e.offsetHeight / 2 - Math.min(tinggiHP3(), S.clientHeight) / 2, p = pos3(bulat(X * q.d0 / 1000 / w * 100), bulat(Y * q.d0 / 1000 / w * 100), Math.round(s * 100) / 100, 3, 2, h.z); if (h.L) p.L = h.L; return p; }
var Tindak3 = {
  tab: function (t) { var z = St3, k = t.dataset.t; henti3s(); z.v = k === 'tum' ? 'tum' : 'kam'; if (k !== 'tum') { z.m = k; if (k === 'kam') z.h = ''; } tatap3(); gambar3(); },
  undo: function () { mundur3(St3.undo, St3.redo); }, redo: function () { mundur3(St3.redo, St3.undo); },
  batal: function () { var z = St3; if (beku3() === z.dasar) return tutup3(); Modal.buka({ judul: 'Buang perubahan?', isi: '<p>Perubahan di Studio 3D belum dipakai.</p>', kaki: '<button type="button" class="tb" data-x="k">Kembali</button><button type="button" class="tb bahaya" data-x="b">Buang</button>', pasang: function (f, m) { f.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; m.tutup(true); if (b.dataset.x === 'b' && St3 === z) tutup3(); }); } }); },
  selesai: function () { var z = St3, x = z.x, ubah = beku3() !== z.dasar, b = z.b, ac = z.acara; henti3s(); tutup3(); if (!ubah || E !== x) return; var i = x.d.bagian.map(function (y) { return y.id; }).indexOf(b.id); if (i < 0) return; catat(); x.d.bagian[i] = b; if (z.buka) x.d.tema.buka = 'peran'; if (!x.tpl) Object.assign(x.d.acara, ac); x.h = ''; if (x.ad) delete x.ad[b.id]; x.k = null; gambarSemua(); berubah(); keKanvas(elBag()); x.S.uji3(b.id, true); toast('Adegan 3D dipakai', '', 'Urungkan', Aksi.edUndo); },
  putar: function (t) { var z = St3, i = t && t.dataset && +t.dataset.dari || 0, J; if (!z.S) return; if (z.main) return henti3s(); cancelAnimationFrame(z.raf); z.raf = 0; satu3(); z.hs = z.h; z.h = ''; z.main = true; z.mi = i; J = i && z.S.tiga.jadwal(z.b); gambar3(); z.S.tiga.putar(z.b.id, J ? J.J[i].a : 0, function (t, i) { if (i !== z.mi) { z.mi = i; tandai3(); if (z.gw && i !== z.i) { z.i = i; garisWaktu3(); } } jam3(t); }); },
  pos: function (t) { var z = St3, a = z.kini, h; henti3s(); z.i = +t.dataset.i; h = hs3(); if (!(h && diAdegan3(h, kini3()))) z.h = ''; if (z.v === 'tum') { z.v = 'kam'; a = null; } gambar3(); pindah3(a); },
  /* adegan baru = salinan adegan terpilih, tepat sesudahnya. Adegan lain tidak disentuh (lihat sisip3) */
  tambah: function () { sisip3(); },
  /* cara lama: adegan kosong satu lapis lebih dalam, di ujung film */
  tambahKosong: function () { var z = St3, P = z.b.kam.pos, a, ak; henti3s(); if (P.length >= MAKS3) return toast('Maksimal ' + MAKS3 + ' adegan.', 'salah'); catat3(); satu3(); mulaiFilm3(); diam3(); ak = z.b.kam.akhir && P.length > 1; z.i = ak ? Math.min(z.i, P.length - 2) : P.length - 1; a = kini3(); posBaru3(Object.assign(pos3(a.x, a.y, 1, 2, 2), { g: 'maju' })); letakKam3(z.i); susul3(z.i + 1, a); ulang3(); z.v = 'kam'; z.h = ''; gambar3(); pindah3(a); },
  /* cara berpindah: kamera dihitung dari adegan sebelumnya, isi adegan ini ikut supaya susunannya tidak berubah */
  pindah: function (t) {
    var z = St3, P = z.b.kam.pos, g = t.dataset.k, a, l, p, u = P.map(function (p) { return p.id; }); if (!z.i) return; henti3s(); catat3(); satu3(); a = z.kini; p = kini3(); l = Object.assign({}, p); p.g = g; delete p.m; letakKam3(z.i); ikutKam3(p, l); if (p.sl) p.m = 1; else susul3(z.i + 1, l);
    if (g === 'kiri' || g === 'kanan') z.b.hiasan.forEach(function (h) { if (!h.lekat && (!Array.isArray(h.di) || !h.di.length)) h.di = p.sl ? u.filter(function (x) { return x !== p.id; }) : u.slice(0, z.i); }); ulang3(); gambar3(); pindah3(a);
  },
  usai: function (t) { var k = St3.b.kam, v = t.dataset.k; henti3s(); catat3(); delete k.ul; delete k.lanjut; if (v === 'ulang') k.ul = 'ulang'; if (v === 'lanjut') k.lanjut = 1; gambar3(); },
  akhir: function (t) { var k = St3.b.kam; henti3s(); catat3(); if (t.dataset.k) { k.akhir = 1; delete k.ul; delete k.di; delete k.isi; } else delete k.akhir; tatap3(); gambar3(); },
  rentang: function (t) { var z = St3, h = hs3(), u = z.b.kam.pos.map(function (p) { return p.id; }), v = t.dataset.k; if (!h) return; henti3s(); catat3(); if (v === 'semua') delete h.di; else h.di = v === 'ini' ? [u[z.i]] : v === 'sampai' ? u.slice(0, z.i + 1) : u.slice(z.i); cukup3(h); if (!h.lekat && (v === 'semua' || v === 'mulai') && adaRuang3()) toast('Kamera menembus ke lapis berikutnya. Supaya tetap terlihat, nyalakan “Tetap di layar”.'); tatap3(); gambar3(); },
  satu: function () { var z = St3, p = kini3(), L = satuSatu3(p); if (!L.length) return; henti3s(); catat3(); L.forEach(function (h, i) { h.tn = Math.round((.2 + i * .9) * 10) / 10; }); L.forEach(cukup3); gambar3(); Tindak3.putar({ dataset: { dari: z.i } }); },
  tembus: function () { var h = hs3(); if (h && St3.S) tembus3(h); },
  film: function () { var z = St3; if (!z.b.hiasan.length) return film3(); Modal.tanya('Pakai contoh ini?', 'Gambar dan adegan 3D di halaman ini diganti. Bisa diurungkan.', 'Pakai', function () { if (St3 === z) film3(); return Promise.resolve(); }, false); },
  hapus: function () {
    var z = St3, P = z.b.kam.pos, a = kini3(), n; if (P.length < 2) return; henti3s(); n = z.b.hiasan.filter(function (h) { return Array.isArray(h.di) && h.di.length === 1 && h.di[0] === a.id; });
    var f = function () {
      if (St3 !== z) return; catat3(); satu3(); var i = z.i, dalam = adaRuang3() && !a.sl, J = a.sl && z.S.tiga.jadwal(z.b).J[i]; P.splice(i, 1); if (J) geserWaktu3(J.a, J.c - J.a, 0); z.b.hiasan = z.b.hiasan.filter(function (h) { return n.indexOf(h) < 0; }); z.b.hiasan.concat(z.b.kam).forEach(function (o) { if (!Array.isArray(o.di)) return; o.di = o.di.filter(function (x) { return x !== a.id; }); if (!o.di.length) delete o.di; });
      if (dalam) { if (i) susul3(i, a); else { var l = Object.assign({}, P[0]); delete P[0].L; delete P[0].g; ikutKam3(P[0], l); susul3(1, l); } } z.i = Math.max(0, i - 1); z.h = ''; ulang3(); gambar3(); pindah3(a);
    }; if (!n.length) return f(); Modal.tanya('Hapus adegan ' + (z.i + 1) + '?', n.length + ' gambar atau tulisan yang hanya ada di adegan ini ikut dihapus. Bisa diurungkan.', 'Hapus', function () { f(); return Promise.resolve(); });
  },
  kiri: function () { tukar3(-1); }, kanan: function () { tukar3(1); },
  awal: function () { var z = St3, p = kini3(), a = Object.assign({}, p); henti3s(); catat3(); if (p.a) { p.x = p.a[0]; p.y = p.a[1]; p.s = p.a[2]; delete p.a; } else { p.x = p.y = 0; p.s = 1; } if (p.g) p.m = 1; gambar3(); pindah3(a); },
  kecil: function () { zoom3(1 / 1.12); }, besar: function () { zoom3(1.12); },
  siap: function (t) { var z = St3; if (z.b.kam.pos.length < 2) return siap3(t); Modal.tanya('Ganti semua adegan?', 'Posisi kamera yang sudah disusun diganti dengan gerakan ini. Gambar tetap ada. Bisa diurungkan.', 'Ganti', function () { if (St3 === z) siap3(t); return Promise.resolve(); }, false); },
  teks: function () { var z = St3, p = kini3(), S = z.S && z.S.tiga.cari(z.b.id); if (!S) return; if (z.b.hiasan.length >= maksHias()) return toast('Maksimal ' + maksHias() + ' elemen per halaman.', 'salah'); henti3s(); catat3(); var h = Templat.hiasanBaru('teks'); h.tk = 'Tulis di sini'; h.lebar = bulat(80 / p.s); h.ts = { uk: Math.max(1.5, bulat(9 / p.s)) }; h.x = bulat(50 + p.x - h.lebar / 2); h.y = bulat(Math.min(tinggiHP3(), S.clientHeight) / lebarHP3() * 50 + p.y - h.ts.uk * .6); h.z = 5; h.masuk = {}; ruangi3(h, p); z.b.hiasan.push(h); z.h = h.id; z.v = 'kam'; z.m = 'el'; z.sub = 'atur'; z.lipat = false; ulang3(); gambar3(); var ta = $('.s3a textarea', z.el); if (ta) { ta.focus(); ta.select(); } },
  unsur: function (t) { pilih3(t.dataset.id); }, lepas: function () { pilih3(''); },
  arah: function () { var z = St3, h = hs3(); if (!h || !z.S) return; fokus3(h); },
  buang: function () { var z = St3; if (z.h === 'banyak') { henti3s(); catat3(); z.b.hiasan = z.b.hiasan.filter(function (h) { return z.L.indexOf(h.id) < 0 || h.kunci; }); z.h = ''; z.L = null; ulang3(); return gambar3(); } if (z.h.slice(0, 2) === 'k:') return Tindak3.sembunyi({ dataset: { id: z.h } }); catat3(); z.b.hiasan = z.b.hiasan.filter(function (h) { return h.id !== z.h; }); z.h = ''; ulang3(); gambar3(); },
  di: function (t) { var z = St3, o = z.h === 'isi' ? z.b.kam : hs3(), i = t.dataset.i, d = Array.isArray(o.di) ? o.di.slice() : []; catat3(); if (z.h === 'isi') delete o.akhir; if (!i) d = []; else if (d.indexOf(i) > -1) d = d.filter(function (y) { return y !== i; }); else d.push(i); if (d.length && d.length < z.b.kam.pos.length) o.di = d; else delete o.di; if (z.h !== 'isi') cukup3(o); z.S.tiga.susun(z.S.tiga.cari(z.b.id)); tatap3(); gambar3(); },
  isi: function (t) { catat3(); if (t.dataset.k) St3.b.kam.isi = 'ikut'; else delete St3.b.kam.isi; tatap3(); gambar3(); },
  /* paling belakang di daftar = paling jauh, jaraknya dibagi rata */
  rapi: function () { var z = St3, p = kini3(); catat3(); var L = z.b.hiasan.filter(function (h) { return diAdegan3(h, p); }).sort(function (a, b) { return a.z - b.z; }), n = L.length; L.forEach(function (h, i) { var v = n < 2 ? 0 : -90 + 180 * i / (n - 1); if (z.jaga) tetap3(h, p, p, v); else setZ3(h, v); }); ulang3(); gambar3(); },
  png: function () { var z = St3; Unggah.langsung('GAMBAR', true).then(function (a) { if (!a.length || St3 !== z) return; henti3s(); catat3(); var p = kini3(), utuh = +p.s === 1 && !p.x && !p.y, kosong = !isiAdegan3(p).length, n = 0; a.slice(0, maksHias() - z.b.hiasan.length).forEach(function (f, i, L) { var h = Templat.hiasanBaru(f.ref); h.masuk = {}; setZ3(h, kosong && L.length > 1 ? -80 + 170 * i / (L.length - 1) : kosong ? -20 : atas3(p)); if (utuh) { h.lebar = 60; h.x = 20; h.y = 60; } else { h.lebar = bulat(60 / p.s); h.x = bulat(50 + p.x - h.lebar / 2); h.y = bulat(86 + p.y - h.lebar / 2); } ruangi3(h, p); z.b.hiasan.push(h); n++; }); if (n === 1) z.h = z.b.hiasan[z.b.hiasan.length - 1].id; if (z.v === 'kam') z.m = 'el'; ulang3(); gambar3(); if (utuh) z.b.hiasan.slice(-n).forEach(penuh3); if (a.length > n) toast('Maksimal ' + maksHias() + ' elemen per halaman.', 'salah'); }); },
  adegan: function () { adegan3(); },
  elemen: function () { var z = St3; pilihElemen('Tambah elemen', function (r) { if (St3 !== z) return; if (z.b.hiasan.length >= maksHias()) return toast('Maksimal ' + maksHias() + ' elemen per halaman.', 'salah'); henti3s(); catat3(); var h = Templat.hiasanBaru(r), p = kini3(), S = z.S.tiga.cari(z.b.id); h.lebar = bulat(50 / p.s); h.x = bulat(50 + p.x - h.lebar / 2); h.y = bulat(Math.min(tinggiHP3(), S.clientHeight) / lebarHP3() * 50 + p.y - h.lebar / 2); h.masuk = {}; if (Bentuk.nama(r)) h.bt = {}; setZ3(h, atas3(p)); ruangi3(h, p); if (z.v === 'kam') z.m = 'el'; z.b.hiasan.push(h); z.h = h.id; ulang3(); gambar3(); }); },
  /* mengganti gambar tanpa mengubah letak, jarak, dan posisinya */
  ganti: function () { var z = St3, h = hs3(); if (!h) return; var pakai = function (r) { if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; Promise.all([batasGambar(h.aset), batasGambar(r)]).then(function (q) { if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; henti3s(); catat3(); var S = z.S.tiga.cari(z.b.id); if (Bentuk.nama(h.aset)) { BingkaiFoto.lepas(h, z.x.d); h.bt = BingkaiFoto.pasang(h.bt || {}, r); } else { if (Media.urai(h.aset) || /^orn:/.test(h.aset)) pasPengganti(h, elH3(h.id), S.clientWidth, S.clientHeight, q[0], q[1]); h.aset = r; delete h.warna; } ulang3(); gambar3(); }); }; pilihPengganti('Ganti gambar', pakai); },
  aturFoto: function () { var z = St3, h = hs3(); if (!BingkaiFoto.ada(h)) return; if (!(h.bt || {}).foto) return Tindak3.ganti(); BingkaiFoto.atur(h, function (bt) { if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; henti3s(); catat3(); h.bt = bt; ulang3(); gambar3(); }); },
  contoh: function () {
    var z = St3, b = z.b; catat3(); [['bingkai-lengkung', 6, 22, 88, -55], ['eukaliptus', -22, -8, 62, 55, 35], ['eukaliptus', 60, -8, 62, 55, -35, 1], ['buket', -4, 142, 60, 30], ['buket', 44, 146, 62, 45, 0, 1], ['pakis', -26, 138, 66, 90, 30], ['pakis', 60, 140, 66, 90, -30, 1], ['kupu', 70, 40, 14, 70], ['bingkai-daun', 28, 74, 44, -20]].forEach(function (c) { var h = Templat.hiasanBaru('orn:' + c[0]); h.x = c[1]; h.y = c[2]; h.lebar = c[3]; h.rot = c[5] || 0; if (c[6]) h.balik = 1; h.masuk = {}; setZ3(h, c[4]); b.hiasan.push(h); }); ulang3(); siap3({ dataset: { k: 'dekati' } }); henti3s();
    [['pria', 2, 61], ['wanita', 3, -3]].forEach(function (c) { var h = Templat.hiasanBaru('teks'), a = z.x.d.acara['panggilan_' + c[0]]; h.tk = a ? '{{panggilan_' + c[0] + '}}' : 'Tulis nama'; h.ts = { uk: 7 }; h.lebar = 42; h.x = c[2]; h.y = 92; h.masuk = {}; setZ3(h, 5); h.di = [b.kam.pos[c[1]].id]; b.hiasan.push(h); }); z.di0 = null; ulang3(); Tindak3.putar();
  }
};
function siap3(t) {
    var z = St3, g = GERAK3.filter(function (y) { return y[0] === t.dataset.k; })[0], k = z.b.kam, L = k.pos, D = z.di0; if (!D) { D = {}; z.b.hiasan.forEach(function (h) { if (Array.isArray(h.di)) D[h.id] = h.di.map(function (i) { return L.map(function (p) { return p.id; }).indexOf(i); }); }); } henti3s(); catat3(); satu3(); z.b.hiasan.forEach(function (h) { delete h.L; }); z.di0 = D; k.pos = g[2].map(function (v, i) { var p = pos3(v[0], v[1], v[2], v[3] || 3, v[4]); if (L[i]) p.id = L[i].id; return p; }); k.ay = g[3]; if (g[5]) k.ul = g[5]; else delete k.ul;
    var ada = k.pos.map(function (p) { return p.id; }); z.b.hiasan.forEach(function (h) { var d = D[h.id]; if (!d) return; d = d.filter(function (i) { return i > -1 && i < ada.length; }); h.di = (d.length ? d : [ada.length - 1]).map(function (i) { return ada[i]; }); }); if (g[4] && /^(utama|bebas|pembuka|penutup)$/.test(z.b.tipe)) k.di = g[4].map(function (i) { return ada[i]; }); else delete k.di; z.i = 0; ulang3(); Tindak3.putar();
}
function setZ3(h, v) { h.z = Math.max(-100, Math.min(100, Math.round(v / 5) * 5)); h.depan = h.z > 0 ? 1 : 0; }
/* PNG setinggi layar biasanya memang satu lembar latar penuh: langsung dipaskan selebar layar */
function penuh3(h) { var z = St3, e = elH3(h.id), i = e && e.querySelector('img'), f = function () { if (St3 !== z || i.naturalWidth < 1) return; var r = i.naturalHeight / i.naturalWidth; if (h.lebar !== 60 || h.x !== 20) return; if (r > 1.45) { h.lebar = bulat(Math.max(103, 221 / r)); h.x = bulat(50 - h.lebar / 2); h.y = bulat(108 - h.lebar * r / 2); } else { h.y = bulat(86 - 30 * r); } z.S.gayaHiasan(e, h); tatap3(); }; if (!i) return; if (i.complete && i.naturalWidth) f(); else i.addEventListener('load', f, { once: true }); }
/* sampul yang baru punya adegan kedua: tombol Buka langsung diletakkan di adegan akhir */
function mulaiFilm3() { var z = St3; if (z.b.tipe === 'sampul' && z.b.kam.pos.length === 1) z.b.kam.akhir = 1; }
/* tulisan milik adegan ini, dari atas ke bawah */
function satuSatu3(p) { return St3.b.hiasan.filter(function (h) { return h.aset === 'teks' && !h.sembunyi && Array.isArray(h.di) && h.di[0] === p.id; }).sort(function (a, b) { return a.y - b.y; }); }
/* adegan ikut memanjang supaya unsur yang ditunda sempat terlihat */
function cukup3(h) { var P = St3.b.kam.pos, d = Array.isArray(h.di) ? h.di : [], p = P.filter(function (y) { return !d.length || d.indexOf(y.id) > -1; })[0], n = (h.tn || 0) + (h.m3 && h.m3.p ? +h.m3.d || 1 : 0) + (h.k3 && h.k3.p ? Math.max(+h.k3.d || 1, (+h.k3.t || 0) + (+h.k3.d || 1) - (h.m3 && h.m3.p ? +h.m3.d || 1 : 0)) : 0); if (n && p && d.length < 2 && p.t < n + (h.k3 && h.k3.p ? .3 : h.tn ? 1.2 : .5)) p.t = Math.min(12, Math.ceil((n + (h.k3 && h.k3.p ? .3 : h.tn ? 1.2 : .5)) * 2) / 2); }
/* memindahkan unsur ke kamera atau kedalaman lain tanpa mengubah tampilannya di layar */
function tetap3(h, c0, c1, z1, dL) {
  var z = St3, k = z.b.kam, e = elH3(h.id), S = z.S.tiga.cari(z.b.id), geserL = function () { if (dL) { h.L = Math.max(0, (+h.L || 0) + dL); if (!h.L) delete h.L; } if (z1 !== undefined) setZ3(h, z1); }; if (!e || !S) return geserL(); var py = Math.min(tinggiHP3(), S.clientHeight) / 2, a = z.S.tiga.skala(h, k, c0), ox = e.offsetLeft + e.offsetWidth / 2 - (lebarHP3()/2), oy = e.offsetTop + e.offsetHeight / 2 - py, H = e.offsetHeight; geserL();
  var b = z.S.tiga.skala(h, k, c1); if (a.d < 120 || b.d < 120) return; samakan3(h, a, b, c0, c1, ox, oy, H);
}
/* a → b: skala & geseran kamera sebelum dan sesudah. Letak dan ukuran dihitung ulang supaya di layar tetap sama */
function samakan3(h, a, b, c0, c1, ox, oy, H) {
  var f = function (o, n) { return (o * a.s - c0[n] * (lebarHP3()/100) * a.g + c1[n] * (lebarHP3()/100) * b.g) / b.s; }, dx = (f(ox, 'x') - ox) / (lebarHP3()/100), dy = (f(oy, 'y') - oy) / (lebarHP3()/100), l = Math.max(1, Math.min(200, h.lebar * a.s / b.s)), r = l / h.lebar, dH = H * (r - 1) / (lebarHP3()/100); if (Math.abs(dx) < .005 && Math.abs(dy) < .005 && Math.abs(r - 1) < .0005) return;
  h.x = bulat(h.x + dx - (l - h.lebar) / 2); h.y = bulat(h.dasar ? h.y - dy - dH / 2 : h.y + dy - dH / 2); h.lebar = bulat(l); if (h.aset === 'teks' && h.ts && h.ts.uk) h.ts.uk = Math.round(h.ts.uk * r * 1000) / 1000;
}
/* adegan tempat unsur ini disusun */
function rumah3(h) { var P = St3.b.kam.pos, d = Array.isArray(h.di) ? h.di : [], L = +h.L || 0, q; if (h.lekat) return ''; if (adaRuang3()) { q = P.filter(function (p) { return (+p.L || 0) === L && (!d.length || d.indexOf(p.id) > -1); })[0]; if (q) return q.id; return d[0] || ''; } if (!d.length) return ''; return d.length > 1 && d.indexOf(P[P.length - 1].id) > -1 ? d[0] : d[d.length - 1]; }
function adaRuang3() { return St3.b.kam.pos.some(function (p) { return p.L > 0; }); }
function dalamKam3(p) { return (+p.L || 0) + 1000 * (1 - 1 / (+p.s || 1)); }
/* kamera adegan ke-i menurut cara pindahnya (p.g) dari adegan sebelumnya */
function letakKam3(i) {
  var P = St3.b.kam.pos, p = P[i], q = P[i - 1], g = p.g, D, L; if (!q) return; D = dalamKam3(q); L = +q.L || 0; p.x = q.x; p.y = q.y; p.s = q.s; delete p.a; if (q.f === undefined || g === 'maju') delete p.f; else p.f = q.f;
  if (g === 'maju') { L = Math.round(D + 800); p.s = 1; } if (g === 'mundur') { if (D >= 800) { L = Math.round(D - 800); p.s = 1; } else { L = 0; p.s = Math.max(.6, Math.round(q.s / 1.4 * 100) / 100); } } if (g === 'kiri' || g === 'kanan') p.x = jepit3(q.x + (g === 'kiri' ? 1 : -1) * 106 / q.s, 850); if (L) p.L = L; else delete p.L;
}
/* isi adegan p ikut kameranya, a = kamera p sebelum berubah */
function ikutKam3(p, a) { var z = St3; z.S.d.bagian = [z.b]; z.b.hiasan.filter(function (h) { return rumahLama3(h, p, a); }).forEach(function (h) { tetap3(h, a, p, undefined, (+p.L || 0) - (+a.L || 0)); }); }
function rumahLama3(h, p, a) { var L = p.L, r; if (a.L) p.L = a.L; else delete p.L; r = rumah3(h) === p.id; if (L) p.L = L; else delete p.L; return r; }
/* adegan ke-i dan seterusnya menyesuaikan setelah kamera sebelumnya berubah dari a */
function susul3(i, a) {
  for (var P = St3.b.kam.pos; i < P.length; i++) { var q = P[i - 1], p = P[i], l = Object.assign({}, p), d = Math.round(dalamKam3(q) - dalamKam3(a)); if (!d && q.x === a.x && q.y === a.y && q.s === a.s) return; if (p.g && !p.m) letakKam3(i); else if (d) { p.L = Math.max(0, (+p.L || 0) + d); if (!p.L) delete p.L; } ikutKam3(p, l); a = l; }
}
/* kamera lurus ke tengah gambar, menembusnya, lalu berhenti di baliknya */
function tembus3(h) {
  var z = St3, k = z.b.kam, P = k.pos, p, i, l, z0 = h.z, u, S, e, q, x, y, L0, baru, za, dekat, Dp; henti3s(); satu3(); p = kini3(); i = z.i; if (P.length > MAKS3 - 3) return toast('Maksimal ' + MAKS3 + ' adegan.', 'salah'); if (h.lekat) return toast('Matikan “Tetap di layar” dulu untuk gambar ini.', 'salah');
  l = Object.assign({}, p); L0 = +h.L || 0; Dp = dalamKam3(p) - L0; if (Dp < -60 || Dp > 760) return toast('Pilih adegan tempat gambar ini berada dulu.', 'salah'); catat3(); mulaiFilm3(); diam3();
  var tutupan = k.akhir && P.length === 1, j = +k.kuat || 1; za = Math.max(h.z, Math.min(60, Math.floor((600 - Dp) / (4 * j) / 5) * 5)); var depan = z.b.hiasan.filter(function (o) { return o !== h && !o.lekat && o.z > z0 && o.z < za && (+o.L || 0) === L0 && isiAdegan3(p).indexOf(o) > -1; }); [h].concat(depan).forEach(function (o) { tetap3(o, p, p, za); }); ulang3();
  S = z.S.tiga.cari(z.b.id); e = elH3(h.id); q = z.S.tiga.skala(h, k, p); x = bulat((e.offsetLeft + e.offsetWidth / 2 - (lebarHP3()/2)) * q.d0 / (lebarHP3()*10)); y = bulat((e.offsetTop + e.offsetHeight / 2 - Math.min(tinggiHP3(), S.clientHeight) / 2) * q.d0 / (lebarHP3()*10)); if (Math.abs(x) < 1) x = 0; if (e.offsetHeight > 560 || Math.abs(y) < 1) y = p.y;
  baru = []; dekat = 1000 / Math.max(260, 1000 - (Dp + q.d * .35) - (L0 - (+p.L || 0))); if (Math.abs(x - p.x) > 3 || Math.abs(y - p.y) > 5) { baru.push(pos3(x, y, Math.max(+p.s, Math.min(4, Math.round(dekat * 1000) / 1000)), 1.8, 0, za)); if (p.L) baru[0].L = p.L; } p.f = za;
  baru.push(Object.assign(pos3(x, y, 1, baru.length ? 2 : 2.6, 1.5), { g: 'maju', m: 1, L: Math.round(Math.max(L0 + Dp + 800, L0 + q.d0 - 60)) }));
  P.splice.apply(P, [i + 1, 0].concat(baru)); u = P.map(function (o) { return o.id; }); var sampai = i + baru.length; [h].concat(depan).forEach(function (o) { var m = Array.isArray(o.di) && o.di.length ? Math.max(0, Math.min.apply(null, o.di.map(function (n) { return u.indexOf(n); }).filter(function (n) { return n > -1; }))) : 0; o.di = u.slice(Math.min(m, i), sampai + 1); });
  if (baru.length > 1) z.b.hiasan.forEach(function (o) { if (Array.isArray(o.di) && o.di.indexOf(p.id) > -1 && o.di.indexOf(baru[0].id) < 0) o.di.push(baru[0].id); });
  susul3(sampai + 1, l);
  /* adegan di balik gerbang dibiarkan kosong untuk pengantin; tulisan & tombol Buka mendapat adegan sendiri */
  if (tutupan) { P.push(Object.assign(pos3(0, 0, 1, 2, 2), { g: 'kiri' })); letakKam3(P.length - 1); }
  var a = z.kini; z.i = sampai; z.h = ''; z.m = 'el'; ulang3(); gambar3(); pindah3(a); toast('Kamera sekarang di balik gambar. Susun isi adegan ini, lalu tekan Putar.');
}
/* contoh lengkap: gerbang, pengantin, tulisan satu per satu, geser kiri, lalu isi bagian */
function film3() {
  var z = St3, b = z.b, k, s = 2.17, P, w = function (x) { return bulat(50 + (x - 50) / s); }, v = function (y) { return bulat(85.9 + (y - 85.9) / s); }, A = z.x.d.acara, ada = A.panggilan_pria !== undefined || A.panggilan_wanita !== undefined || z.x.jenis && z.x.jenis.id === 'pernikahan';
  henti3s(); catat3(); k = b.kam; P = k.pos = [pos3(0, 0, 1, 0, 1, 100), pos3(0, 0, s, 2.8, .6), Object.assign(pos3(0, 0, s, .5, 3.4), { g: 'diam' }), Object.assign(pos3(bulat(106 / s), 0, s, 2, 2), { g: 'kiri' })]; ['di', 'isi', 'ul', 'lanjut'].forEach(function (n) { delete k[n]; }); k.akhir = 1; k.kuat = 1; k.ay = 10; b.hiasan = [];
  var u = P.map(function (p) { return p.id; }), taruh = function (r, x, y, l, zz, di, o) { var h = Object.assign(Templat.hiasanBaru(r), { x: x, y: y, lebar: l, masuk: {}, di: di }, o); setZ3(h, zz); b.hiasan.push(h); return h; }, G = u.slice(0, 2), C = u.slice(0, 3);
  taruh('orn:pengantin-pria', w(14), v(70), bulat(35 / s), 0, C); taruh('orn:pengantin-wanita', w(46), v(70), bulat(43 / s), 0, C); taruh('orn:buket', w(-4), v(136), bulat(108 / s), 5, C); taruh('orn:gerbang', -2, -2, 104, 100, G); taruh('orn:buket', -24, 146, 62, 100, G); taruh('orn:buket', 62, 146, 62, 100, G, { balik: 1 });
  [['Dengan penuh syukur', 16, 5.2, .2], [ada ? '{{panggilan_pria}} & {{panggilan_wanita}}' : '{{judul}}', 27, 10, 1.1], ['mengundang Anda', 45, 5.2, 2]].forEach(function (t) { if (t[0] === '{{judul}}') t[0] = 'Anda diundang'; taruh('teks', w(6), v(t[1]), bulat(88 / s), 5, [u[2]], { tk: t[0], ts: Object.assign({}, Templat.hiasanBaru('teks').ts, { uk: Math.round(t[2] / s * 100) / 100 }), tn: t[3] }); });
  z.di0 = null; z.h = ''; z.i = 0; z.v = 'kam'; z.m = 'el'; tatap3(); ulang3(); gambar3(); Tindak3.putar();
}
function tukar3(a) {
  var z = St3, P = z.b.kam.pos, i = z.i, j = i + a, K = ['x', 'y', 's', 'L', 'g', 'm', 'f', 'a']; if (j < 0 || j >= P.length) return; henti3s(); catat3(); satu3(); var A = P[i], B = P[j], la = Object.assign({}, A), lb = Object.assign({}, B); P[i] = B; P[j] = A; z.i = j;
  if (adaRuang3()) { var HA = z.b.hiasan.filter(function (h) { return rumah3(h) === A.id; }), HB = z.b.hiasan.filter(function (h) { return rumah3(h) === B.id; }), pakai = function (p, l) { K.forEach(function (n) { if (l[n] === undefined) delete p[n]; else p[n] = l[n]; }); }; pakai(A, lb); pakai(B, la); HA.forEach(function (h) { tetap3(h, la, A, undefined, (+A.L || 0) - (+la.L || 0)); }); HB.forEach(function (h) { tetap3(h, lb, B, undefined, (+B.L || 0) - (+lb.L || 0)); }); }
  ulang3(); gambar3();
}
function pilih3(id) { var z = St3; henti3s(); if (z.bk && id && z.v === 'kam') return tambahPilih3(id); z.L = null; if (z.h !== id && !/^(atur|anim|tampil)$/.test(z.sub || '')) z.sub = 'atur'; z.h = id; if (id && z.v === 'kam') z.m = 'el'; tatap3(); gambar3(); }
function fokus3(h) { var z = St3, a = z.kini; henti3s(); satu3(); if (h.lekat) return toast('Gambar ini tetap di layar, jadi kamera tidak bisa mendekatinya.'); var p = arah3(h), q = kini3(); catat3(); diam3(); if (!posBaru3(p)) return; z.b.hiasan.forEach(function (o) { if (Array.isArray(o.di) && o.di.length && (o === h || o.di.indexOf(q.id) > -1 && (+o.L || 0) === (+p.L || 0))) o.di.push(p.id); }); z.v = 'kam'; z.m = 'kam'; z.h = ''; gambar3(); pindah3(a); }
function zoom3(f, X, Y) {
  var z = St3; if (!z.S) return; if (z.v === 'tum') return; henti3s(); if (z.h === 'banyak') { catat3('lb'); banyak3().forEach(function (y) { if (y.kunci) return; z.h = y.id; besar3(foto3(), f, 'kotak'); z.h = 'banyak'; }); tatap3(); return; } var h = hs3() || blok3(); if (h) { if (h.kunci) return bisik3('Elemen ini dikunci', true); catat3('lb'); besar3(foto3(), f); tatap3(); return segarkan3(); }
  catat3('kam'); var p = kini3(), s0 = +p.s, s1 = Math.max(.6, Math.min(4, s0 * f)); acuanIsi3(p); if (f > 1 && s0 >= 4) bisik3('Sudah paling dekat. Tekan + Adegan untuk menembus ke lapis berikutnya', true); if (p.g) p.m = 1; var qx = (X || 0) / (lebarHP3()/100), qy = (Y || 0) / (lebarHP3()/100); p.x = jepit3(p.x + qx / s0 - qx / s1, 850); p.y = jepit3(p.y + qy / s0 - qy / s1, 160); p.s = Math.round(s1 * 1000) / 1000; tatap3(); if (f < 1 || s0 < 4) bisik3(z.S.tiga.ditahan(z.b.id) ? 'Tombol Buka ditahan supaya tetap terlihat' : 'Zoom ' + (+p.s).toFixed(2).replace('.', ',') + '×', true); segarkan3();
}
/* Adegan akhir memuat tulisan & tombol Buka. Letak kamera sebelum pertama kali diubah menjadi acuan ukuran aslinya (p.a),
   sehingga zoom dan geser kamera ikut mengatur isi, sedangkan desain lama yang belum disentuh tidak berubah. */
function acuanIsi3(p) { var k = St3.b.kam, P = k.pos; if (k.akhir && P.length > 1 && p === P[P.length - 1] && !p.a) p.a = [+p.x || 0, +p.y || 0, +p.s || 1]; }
function jepit3(v, m) { return Math.round(Math.max(-m, Math.min(m, v)) * 100) / 100; }
var segarkan3 = tunda(function () { if (St3 && !St3.main && !$('.s3a input:active', St3.el)) gambar3(); }, 180);
function klik3(e) { var t = e.target.closest('[data-s]'), z = St3; if (!t || !z || t.disabled) return; var f = Tindak3[t.dataset.s]; if (!z.S && !/^(batal|selesai)$/.test(t.dataset.s)) return toast('Pratinjau masih dimuat.'); z.aksi = t.dataset.s; try { f(t); } finally { z.aksi = ''; } }
function isi3(e) {
  var z = St3, t = e.target, n = t.dataset.n; if (!z || !n || !z.S) return; henti3s(); var hz = t.dataset.id && z.b.hiasan.filter(function (y) { return y.id === t.dataset.id; })[0]; catat3(n + (t.dataset.id || '')); if (hz && n === 'z') { pisah3s(hz); t.dataset.id = hz.id; } var k = z.b.kam, v = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value, o = t.closest('.s3g') && $('output', t.closest('.s3g')); if (o) o.textContent = tulis3(v, t.dataset.sat);
  if (n === 'pos.d' || n === 'pos.t') { var ps = kini3(), J0 = ps.sl && z.S.tiga.jadwal(z.b).J[z.i], J1; ps[n.slice(4)] = v; if (J0) { J1 = z.S.tiga.jadwal(z.b).J[z.i]; geserWaktu3(J0.a, J0.c - J0.a, J1.c - J1.a); } if (n === 'pos.d') { var y = $$('.s3y', z.el)[z.i - 1]; if (y) y.textContent = tulis3(v, ' dtk'); } return; }
  if (n === 'k.sekali') { if (v) k.sekali = 1; else delete k.sekali; return; } if (n === 'k.ikut') { if (v) k.ikut = 1; else delete k.ikut; return; } if (n === 'tn') { var ht = hs3(); if (!ht) return; if (v) ht.tn = v; else delete ht.tn; return cukup3(ht); } if (/^k\.(fokus|miring|iph)$/.test(n)) { k[n.slice(2)] = v ? 1 : 0; if (n === 'k.miring') gambar3(); return tatap3(); } if (n === 'k.ay') { k.ay = v; return; } if (n === 'k.kuat') return kuat3(v); if (n.slice(0, 6) === 'acara.') return isiAcara3(n.slice(6), v); if (n === 'jaga') { z.jaga = v ? 1 : 0; return; } if (isiAlat3(n, v, t)) return;
  var h = t.dataset.id ? z.b.hiasan.filter(function (y) { return y.id === t.dataset.id; })[0] : hs3(); if (!h) return;
  if (n === 'z') { if (z.jaga && diAdegan3(h, kini3())) tetap3(h, kini3(), kini3(), v); else setZ3(h, v); z.S.gayaHiasan(elH3(h.id), h); tatap3(); }
}
function tombol3(e) {
  var z = St3; if (!z || $('.modal') || Menu.el) return; var ketik = e.target.isContentEditable || /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || /^(range|text|date|time)$/.test(e.target.type), a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; e.stopPropagation();
  if (e.key === 'Tab') { var L = $$('button:not(:disabled),input,textarea,summary,[contenteditable=true]', z.el).filter(function (y) { return y.offsetParent; }), i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1 || i < 0) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } return; }
  if ((e.key === 'Delete' || e.key === 'Backspace') && !ketik && z.h && z.h !== 'isi') { e.preventDefault(); Tindak3.buang(); return; } if ((e.ctrlKey || e.metaKey) && /^d$/i.test(e.key) && (hs3() || z.h === 'banyak')) { e.preventDefault(); Tindak3.dup(); return; }
  if (e.key === 'Escape') { e.preventDefault(); if (z.main) henti3s(); else if (z.h) pilih3(''); else Tindak3.batal(); return; } if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT' && /^(text|date|time)$/.test(e.target.type)) return;
  if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); Tindak3[e.key.toLowerCase() === 'y' || e.shiftKey ? 'redo' : 'undo'](); return; } if (ketik || !z.S) return;
  if (a && z.v === 'kam') { e.preventDefault(); if (z.h === 'banyak') { catat3('gs'); banyak3().forEach(function (h) { geserLayar3(h, a[0] * (e.shiftKey ? 10 : 2), a[1] * (e.shiftKey ? 10 : 2)); }); tatap3(); } else if (hs3() || blok3()) geser3(a[0] * (e.shiftKey ? 10 : 2), a[1] * (e.shiftKey ? 10 : 2)); else geser3(-a[0] * 8, -a[1] * 8); segarkan3(); } if (/^[+=-]$/.test(e.key)) { e.preventDefault(); zoom3(e.key === '-' ? 1 / 1.08 : 1.08); }
}
/* seretan dalam piksel kanvas: unsur terpilih ikut jari, atau dunia ikut jari (kamera bergerak berlawanan) */
function geser3(dx, dy, dua) {
  var z = St3, h = hs3(), q = blok3(); henti3s(); if (q) { catat3('gs'); q.x = bulat(Math.max(-400, Math.min(400, (+q.x || 0) + dx / skalaIsi3() / (lebarHP3()/100)))); q.y = bulat(Math.max(-900, Math.min(900, (+q.y || 0) + dy / skalaIsi3() / (lebarHP3()/100)))); z.S.gayaBlok(elB3(), q); return bingkai3(); } if (h) { var s = z.S.tiga.skala(h, z.b.kam, kini3()).s; if (!s) return; if (h.kunci) return toast('Elemen ini dikunci.'); if (h.di === undefined || true) catat3('gs'); h.x = bulat(Math.max(-890, Math.min(890, h.x + dx / s / (lebarHP3()/100)))); h.y = bulat(Math.max(-100, Math.min(900, h.y + dy / s / (lebarHP3()/100) * (h.dasar ? -1 : 1)))); z.S.gayaHiasan(elH3(h.id), h); return tatap3(); } if (z.m === 'el' && !dua) return;
  catat3('kam'); var p = kini3(); acuanIsi3(p); if (p.g) p.m = 1; p.x = jepit3(p.x - dx / p.s / (lebarHP3()/100), 850); p.y = jepit3(p.y - dy / p.s / (lebarHP3()/100), 160); tatap3();
}
/* unsur di satu titik; yang kecil didahulukan supaya tidak tertutup PNG selebar layar */
function pasangGeser3(z) {
  var o = z.o, J = {}, G = null, lalu = null, titik = function (e) { var r = z.fr.getBoundingClientRect(); return [(e.clientX - r.left) / z.skala, (e.clientY - r.top) / z.skala]; };
  o.addEventListener('pointerdown', function (e) { if (!z.S || e.button) return; try { o.setPointerCapture(e.pointerId); } catch (y) { } J[e.pointerId] = titik(e); var n = Object.keys(J).length; if (n === 1) { G = { a: J[e.pointerId], l: J[e.pointerId], t: Date.now(), gerak: false, sh: e.shiftKey }; if (z.v === 'tum') { var k = kena3(G.a[0], G.a[1]), h = k.filter(function (y) { return y.dataset.h === z.h; })[0] || k[0]; G.e = h; } } else if (G) { G.gerak = true; G.c = null; } });
  o.addEventListener('pointermove', function (e) {
    if (!J[e.pointerId] || !G) return; var p = titik(e); J[e.pointerId] = p; var K = Object.keys(J);
    if (K.length > 1) { if (z.v === 'tum') return; var a = J[K[0]], b = J[K[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (G.c) { geser3(m[0] - G.c.m[0], m[1] - G.c.m[1], true); if (G.c.d > 5) zoom3(d / G.c.d, m[0] - (lebarHP3()/2), m[1] - (tinggiHP3()/2)); } G.c = { d: d, m: m }; return; }
    if (!G.gerak) { if (Math.hypot(p[0] - G.a[0], p[1] - G.a[1]) * z.skala < 5) return; G.gerak = true; if (z.v === 'tum' && G.e && G.e.dataset.h) { z.h = G.e.dataset.h; G.z0 = hs3().z; henti3s(); catat3(); tatap3(); } if (z.v === 'kam' && z.m === 'el') { var kn = kena3(G.a[0], G.a[1]); if (z.h === 'banyak' && kn.some(function (y) { return z.L.indexOf(kunci3(y)) > -1; })) { } else if (e.pointerType === 'mouse' && (!kn.length || G.sh)) { henti3s(); G.mq = 1; } else if (!kn.some(function (y) { return kunci3(y) === z.h; })) { henti3s(); z.L = null; z.h = kn.length ? kunci3(kn[0]) : ''; if (z.h.slice(0, 2) === 'k:') siapBlok3(); tatap3(); gambar3(); if (!z.h) bisik3('Untuk menggerakkan kamera, buka tab Kamera', true); } if (!G.mq && z.h) { henti3s(); G.S = mulaiSeret3(); if (!G.S) G.mati = 1; } } }
    if (G.mq) return kotakPilih3(G.a, p); if (G.mati) return; if (G.S && G.c === undefined) return seret3(G.S, p[0] - G.a[0], p[1] - G.a[1], e.altKey);
    if (z.v === 'tum') { var h = hs3(); if (!G.e || !h) return; var zb = G.z0 + (p[0] - G.a[0]) / (.47 * 2 * (z.b.kam.kuat || 1)); if (z.jaga) { tetap3(h, kini3(), kini3(), zb); z.S.gayaHiasan(elH3(h.id), h); } else setZ3(h, zb); tatap3(); bisik3(tulis3(h.z, 'z'), true); return; }
    if (G.c === null) { G.c = undefined; G.l = p; return; } geser3(p[0] - G.l[0], p[1] - G.l[1]); G.l = p;
  });
  var akhir = function (e) {
    if (!J[e.pointerId]) return; delete J[e.pointerId]; if (Object.keys(J).length) { G.c = null; G.S = null; return; } var g = G; G = null; if (!g) return; garis3(); if (g.mq) { var dl = dalamKotak3(g.a, titik(e)); kotakPilih3(); if (g.sh) dl = (z.h === 'banyak' ? z.L : z.h && hs3() ? [z.h] : []).concat(dl); return pilihBanyak3(dl); } if (g.gerak) { z.kk = ''; return gambar3(); } if (e.type === 'pointercancel' || Date.now() - g.t > 600) return;
    if (z.main) return henti3s(); var L = kena3(g.a[0], g.a[1]); if (z.v === 'kam' && L.length && (g.sh || z.bk)) return tambahPilih3(kunci3(L[0])); var t = Date.now(), dekat = lalu && Math.hypot(lalu.p[0] - g.a[0], lalu.p[1] - g.a[1]) < 24; if (dekat && t - lalu.t < 340 && z.v === 'kam' && lalu.m === 'el' && lalu.id === z.h && hs3() && hs3().aset !== 'teks' && !hs3().kunci) { lalu = null; return Tindak3.ganti(); } if (dekat && t - lalu.t < 340 && z.v === 'kam' && lalu.m === 'kam' && lalu.id) { var h = z.b.hiasan.filter(function (y) { return y.id === lalu.id; })[0]; lalu = null; if (h) return fokus3(h); }
    var i = dekat ? L.map(kunci3).indexOf(z.h) : -1, a = L[(i + 1) % Math.max(1, L.length)], id = a ? kunci3(a) : ''; lalu = { p: g.a, t: t, id: id, m: z.m }; pilih3(id);
  }; o.addEventListener('pointerup', akhir); o.addEventListener('pointercancel', akhir);
  o.addEventListener('wheel', function (e) { e.preventDefault(); if (!z.S || z.main) return; if (z.m === 'el' && z.h && z.h !== 'isi' && !e.ctrlKey) return bisik3('Tarik sudut kotak untuk mengubah ukuran', true); var p = titik(e); zoom3(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .0022), p[0] - (lebarHP3()/2), p[1] - (tinggiHP3()/2)); }, { passive: false });
}

/* ---------- tab 3D di editor */
function panel3D(b) {
  var k = b.kam || {}, P = Array.isArray(k.pos) ? k.pos : [], T = P.reduce(function (n, p, i) { return n + (i ? +p.d || 0 : 0) + (+p.t || 0); }, 0);
  return '<button type="button" class="s3i" data-a="buka3">' + ik('kubus') + '<span><b>Buka Studio 3D</b><small>Susun adegan, gambar, dan kamera</small></span>' + ik('kanan') + '</button>' + (k.on || P.length ? K.cek('3D menyala', 'B.kam.on') : '') + (k.on ? '<p class="redup">' + (P.length ? P.length + ' adegan · ' + String(Math.round(T)) + ' detik · ' : '') + b.hiasan.length + ' gambar</p>' + (P.length > 1 ? '<p class="redup">Pilih nomor adegan di atas kanvas untuk melihat isinya satu per satu. Di HP tamu, animasi ' + (k.ul === 'ulang' && !k.akhir ? 'berulang terus' : 'berhenti di adegan akhir') + '.</p>' : '') + '<button type="button" class="tb k" data-a="kamPutar">' + ik('main') + 'Putar di kanvas</button>' : '');
}
Aksi.buka3 = function () { buka3('el'); };
Aksi.kamPutar = function () { if (!E.S) return; keKanvas(elBag()); E.S.uji3(E.b, true); };
