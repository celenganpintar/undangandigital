/* studio3.js — Studio 3D: satu layar khusus untuk menumpuk gambar, mengatur jaraknya, dan menjalankan kamera dari posisi ke posisi.
   Bekerja pada salinan bagian yang dipilih; desain baru berubah setelah "Selesai" ditekan. */
var St3 = null;
var GERAK3 = [
  ['dekati', 'Dekati, kiri, kanan', [[0, 0, 1, 0, 1.5], [0, 0, 1.7, 3, 1], [13, 0, 1.8, 2, 2], [-13, 0, 1.8, 2.5, 2], [0, 0, 2.4, 3, 3]], 15, [0, 4]],
  ['tembus', 'Menembus ke dalam', [[0, 0, 1, 0, 1], [0, 4, 1.6, 2.5, 0], [0, 0, 2.6, 4, 3]], 20, [0, 2]],
  ['pelan', 'Mendekat pelan', [[0, 0, 1, 0, .5], [0, 0, 1.3, 8, 3]], 20],
  ['mundur', 'Mundur megah', [[0, 0, 2.6, 0, .8], [0, 0, 1, 5, 3]], 20, [1]],
  ['layang', 'Melayang', [[0, 0, 1, 0, 3]], 80],
  ['keliling', 'Keliling', [[0, 0, 1.12, 0, .5], [9, -4, 1.18, 3, 0], [0, 5, 1.25, 3, 0], [-9, -2, 1.18, 3, 0]], 20, null, 'ulang']
];
function buka3(tab) {
  if (!E || !E.S || St3) return; var x = E, b0 = bg(); if (!b0) return; Pop.tutup(); Menu.tutup(); x.S.henti3();
  var b = Templat.salin(b0), z = St3 = { x: x, b: b, i: 0, v: tab || 'kam', h: '', undo: [], redo: [], lama: document.activeElement }; siapkan3(b); z.dasar = JSON.stringify(b);
  var r = z.el = document.createElement('div'); r.className = 'st3'; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'Studio 3D');
  r.innerHTML = '<header><button type="button" class="tb i t" data-s="batal" aria-label="Tutup tanpa menyimpan">' + ik('tutup') + '</button><b class="potong">Studio<span class="tx"> 3D</span></b><button type="button" class="tb k t" data-s="adegan" aria-label="Adegan tersimpan">' + ik('kotak') + '<span class="tx">Adegan</span></button><button type="button" class="tb i t" data-s="undo" aria-label="Urungkan">' + ik('undo') + '</button><button type="button" class="tb i t" data-s="redo" aria-label="Ulangi">' + ik('redo') + '</button><button type="button" class="tb u" data-s="selesai">Selesai</button></header>' +
    '<div class="s3p"><div class="s3t" role="tablist">' + [['kam', 'Kamera', 'video'], ['tum', 'Tumpukan', 'lapis']].map(function (t) { return '<button type="button" role="tab" data-s="tab" data-t="' + t[0] + '">' + ik(t[2]) + t[1] + '</button>'; }).join('') + '</div><div class="s3k"><iframe title="Pratinjau 3D" src="u/?bingkai=1&edit=1" tabindex="-1"></iframe><div class="s3o" aria-label="Seret untuk menggerakkan kamera"></div></div><div class="s3z"><button type="button" data-s="kecil" aria-label="Mundur">' + ik('minus') + '</button><output></output><button type="button" data-s="besar" aria-label="Maju">' + ik('tambah') + '</button></div><p class="s3h" role="status"></p></div>' +
    '<div class="s3w"><button type="button" class="s3m" data-s="putar"></button><div class="s3j"></div></div><aside class="s3a"></aside>';
  document.body.appendChild(r); document.documentElement.classList.add('kunci3'); z.fr = $('iframe', r); z.o = $('.s3o', r); z.ro = new ResizeObserver(ukur3s); z.ro.observe($('.s3k', r)); r.addEventListener('click', klik3); r.addEventListener('input', isi3); pasangGeser3(z); window.addEventListener('keydown', tombol3, true); gambar3(); $('[data-s=selesai]', r).focus({ preventScroll: true });
  saatBingkai(z.fr).then(function (w) {
    if (St3 !== z) return; z.w = w; z.doc = w.document; var st = z.doc.createElement('style'); st.textContent = '*{cursor:default!important}body{overflow:hidden!important}.hs.pl3{outline:2px solid #3F6FCB;outline-offset:2px}.isi.pl3{outline:2px dashed #3F6FCB;outline-offset:-10px}'; z.doc.head.appendChild(st); mesin3(); }).catch(function (e) { toast(e.message, 'salah'); });
}
/* data lama (gerakan siap pakai v2.0 ke bawah) diterjemahkan menjadi posisi kamera */
function siapkan3(b) {
  var k = b.kam = b.kam || {}; b.hiasan = b.hiasan || []; b.hiasan.forEach(function (h) { if (typeof h.z !== 'number' || !isFinite(h.z)) h.z = h.depan ? 40 : -40; h.depan = h.z > 0 ? 1 : 0; }); if (Array.isArray(k.pos) && k.pos.length) { k.on = 1; return; }
  var q = k.on ? +k.kuat || 1 : 1, sk = function (v) { return +Math.min(4, 1000 / (1000 - Math.min(420, (+v || 0) * 3.2 * q))).toFixed(2); }, a = sk(k.zA), c = sk(k.zB); k.pos = [pos3(0, 0, a, 3, k.on && a !== c ? .2 : 2)]; if (k.on && a !== c) { k.pos.push(pos3(0, 0, c, +k.d || 8, 2)); if (k.bolak) { k.ul = 'ulang'; k.pos[0].d = +k.d || 8; } }
  k.ay = k.on ? Math.min(100, Math.round(Math.max(+k.gx || 0, +k.gy || 0) * q)) : 20; if (k.miring === undefined) k.miring = 1; ['p', 'zA', 'zB', 'gx', 'gy', 'bolak', 'd', 'kuat', 'gulir', 'pemicu'].forEach(function (n) { delete k[n]; }); k.kuat = 1; k.on = 1;
}
function pos3(x, y, s, d, t, f) { var p = { id: 'p' + Templat.id(), x: x, y: y, s: s, d: d, t: t }; if (f) p.f = f; return p; }
function tutup3() { var z = St3; if (!z) return; St3 = null; cancelAnimationFrame(z.raf); z.ro.disconnect(); if (z.S) try { z.S.akhir(); } catch (e) { } window.removeEventListener('keydown', tombol3, true); z.el.remove(); document.documentElement.classList.remove('kunci3'); if (z.lama && z.lama.isConnected) z.lama.focus({ preventScroll: true }); }
function mesin3() {
  var z = St3; if (!z || !z.w) return; if (z.S) z.S.akhir(); var r = z.doc.getElementById('undangan'), d = Object.assign({}, z.x.d, { bagian: [z.b], musik: {}, tema: Object.assign({}, z.x.d.tema, { partikel: '' }) }); r.textContent = '';
  z.S = z.w.Undangan.tampil(r, d, { edit: true, jenis: z.x.jenis }).mulai(); z.S.usai3 = function () { if (St3 === z && z.main) { z.main = false; tandai3(); tatap3(); } }; z.w.scrollTo(0, 0); ukur3s(); tatap3(); [300, 1200].forEach(function (t) { setTimeout(function () { if (St3 === z && !z.main && !z.raf) tatap3(); }, t); });
}
/* menggambar ulang hanya bagian ini; dipakai setelah unsur ditambah, dihapus, atau diurungkan */
function ulang3() { var z = St3; if (!z.S) return; z.S.henti3(); z.S.d.bagian = [z.b]; z.S.gantiBagian(z.b.id); tatap3(); }
function ukur3s() { var z = St3; if (!z) return; var k = $('.s3k', z.el), s = Math.min((k.clientHeight - 4) / 844, (k.clientWidth - 16) / 390, 1), f = z.fr.style; z.skala = Math.max(.1, s); f.transform = 'translate(-50%,-50%) scale(' + z.skala + ')'; }
function elH3(id) { var z = St3; return z.doc && z.doc.querySelector('.hs[data-h="' + id + '"]'); }
function hs3() { var z = St3; return z.b.hiasan.filter(function (h) { return h.id === z.h; })[0]; }
function kini3() { var z = St3, P = z.b.kam.pos; z.i = Math.max(0, Math.min(P.length - 1, z.i)); return P[z.i]; }
/* keluar dari tampak samping: ukuran layar dipulihkan dulu supaya hitungan letak gambar benar */
function satu3() { var z = St3, s = z.S.tiga.cari(z.b.id); z.v = z.el.dataset.v = 'kam'; if (!s || !s.classList.contains('pisah3')) return; z.doc.body.style.padding = ''; z.S.tiga.pisah(z.b.id, false); }
function tatap3(p) {
  var z = St3; if (!z || !z.S) return; p = p || kini3(); z.kini = p; if (z.v === 'tum') { z.el.dataset.v = 'tum'; z.doc.body.style.padding = '0 255px'; z.S.tiga.pisah(z.b.id, true, z.b.kam.kuat || 1); } else { satu3(); z.S.tiga.tatap(z.b.id, p, z.h); }
  Array.from(z.doc.querySelectorAll('.pl3')).forEach(function (e) { e.classList.remove('pl3'); }); var e = z.h === 'isi' ? z.doc.querySelector('.bag>.isi') : z.h && elH3(z.h); if (e) e.classList.add('pl3'); $('.s3z output', z.el).textContent = (+p.s).toFixed(1).replace('.', ',') + '×';
}
/* perpindahan halus saat kartu posisi ditekan */
function pindah3(dari) {
  var z = St3, p = kini3(), t0 = performance.now(); cancelAnimationFrame(z.raf); if (!dari || z.v === 'tum' || !z.S || matchMedia('(prefers-reduced-motion: reduce)').matches) { z.raf = 0; return tatap3(); }
  dari = Object.assign({}, dari); (function r() { if (St3 !== z) return; var u = Math.min(1, (performance.now() - t0) / 480), e = u * u * (3 - 2 * u), m = function (n) { return dari[n] + (p[n] - dari[n]) * e; }; z.raf = u < 1 ? requestAnimationFrame(r) : 0; tatap3(u < 1 ? { id: p.id, x: m('x'), y: m('y'), s: m('s') } : p); })();
}
function catat3(kunci) { var z = St3, t = Date.now(); z.di0 = null; if (kunci && z.kk === kunci && t - z.kt < 900) { z.kt = t; return; } z.undo.push(JSON.stringify(z.b)); if (z.undo.length > 50) z.undo.shift(); z.redo = []; z.kk = kunci; z.kt = t; tombolU3(); }
function tombolU3() { var z = St3; $('[data-s=undo]', z.el).disabled = !z.undo.length; $('[data-s=redo]', z.el).disabled = !z.redo.length; }
function mundur3(a, c) { var z = St3; if (!a.length) return; henti3s(); c.push(JSON.stringify(z.b)); z.b = JSON.parse(a.pop()); z.kk = ''; if (z.h && z.h !== 'isi' && !hs3()) z.h = ''; ulang3(); gambar3(); }

/* ---------- panel */
function angka3(l, n, a, b, s, v, sat) { return '<label class="s3g"><span>' + l + '</span><output>' + tulis3(v, sat) + '</output><input type="range" data-n="' + n + '" data-sat="' + (sat || '') + '" min="' + a + '" max="' + b + '" step="' + s + '" value="' + v + '"></label>'; }
function tulis3(v, sat) { return sat === 'z' ? (+v > 5 ? 'Dekat ' + v : +v < -5 ? 'Jauh ' + -v : 'Tengah') : String(Math.round(v * 100) / 100).replace('.', ',') + (sat || ''); }
function cek3(l, n, v) { return '<label class="cek"><input type="checkbox" data-n="' + n + '"' + (v ? ' checked' : '') + '> ' + l + '</label>'; }
function gambar3() {
  var z = St3; if (!z) return; var P = z.b.kam.pos; kini3(); tombolU3(); z.el.dataset.v = z.v; $$('[data-s=tab]', z.el).forEach(function (t) { var on = t.dataset.t === z.v; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); });
  bisik3(z.v === 'tum' ? 'Seret gambar untuk mengatur jaraknya' : z.h && z.h !== 'isi' ? 'Seret untuk memindahkan' : matchMedia('(pointer:coarse)').matches ? 'Seret dan cubit untuk mengatur kamera' : 'Seret dan gulir untuk mengatur kamera');
  $('.s3j', z.el).innerHTML = P.map(function (p, i) { var w = Math.min(100, 100 / p.s), x = Math.max(-10, Math.min(110 - w, 50 + p.x - w / 2)), y = Math.max(-10, Math.min(110 - w, 50 + p.y / 2.16 - w / 2)); return (i ? '<i class="s3y">' + tulis3(p.d, ' dtk') + '</i>' : '') + '<button type="button" class="s3c" data-s="pos" data-i="' + i + '" aria-label="Posisi ' + (i + 1) + '"><span class="s3v"><i style="width:' + w + '%;height:' + w + '%;left:' + x + '%;top:' + y + '%"></i></span><b>' + (i + 1) + '</b></button>'; }).join('') + (P.length < 12 ? '<button type="button" class="s3c tmb" data-s="tambah" aria-label="Tambah posisi kamera">' + ik('tambah') + '<b>Posisi</b></button>' : '');
  tandai3(); var a = $('.s3a', z.el), y = a.scrollTop, bk = $('details', a) && $('details', a).open; a.innerHTML = z.h ? panelUnsur3() : z.v === 'tum' ? panelTumpuk3() : panelKamera3(); if (bk && $('details', a)) $('details', a).open = true; isiMedia(a); a.scrollTop = z.ph === z.h + z.v ? y : 0; z.ph = z.h + z.v;
}
/* petunjuk singkat di atas pratinjau, hilang sendiri */
function bisik3(t, tetap) { var z = St3, h = $('.s3h', z.el); if (h.textContent === t && !tetap) return; h.textContent = t; h.classList.remove('pudar'); clearTimeout(z.tb); z.tb = setTimeout(function () { h.classList.add('pudar'); }, tetap ? 900 : 4000); }
function tandai3() { var z = St3; $('.s3m', z.el).innerHTML = ik(z.main ? 'jeda' : 'main') + '<b>' + (z.main ? 'Berhenti' : 'Putar') + '</b>'; $$('.s3c[data-i]', z.el).forEach(function (c) { var on = +c.dataset.i === (z.main ? z.mi : z.i); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); if (on && z.gk !== c.dataset.i + z.main) { var j = c.parentNode; j.scrollTo({ left: c.offsetLeft - j.clientWidth / 2 + 30, behavior: 'smooth' }); } }); z.gk = (z.main ? z.mi : z.i) + '' + z.main; }
function panelKamera3() {
  var z = St3, k = z.b.kam, P = k.pos, p = kini3(), i = z.i;
  return '<div class="s3b"><h3>Posisi ' + (i + 1) + '</h3><span>' + (P.length > 1 ? '<button type="button" class="tb i t" data-s="kiri" aria-label="Geser ke lebih awal"' + (i ? '' : ' disabled') + '>' + ik('kiri') + '</button><button type="button" class="tb i t" data-s="kanan" aria-label="Geser ke lebih akhir"' + (i < P.length - 1 ? '' : ' disabled') + '>' + ik('kanan') + '</button><button type="button" class="tb i t bahaya" data-s="hapus" aria-label="Hapus posisi ini">' + ik('hapus') + '</button>' : '') + '</span></div>' +
    (i || k.ul === 'ulang' && P.length > 1 ? angka3('Lama perjalanan ke sini', 'pos.d', .5, 12, .5, p.d, ' dtk') : '') + angka3('Berhenti di sini', 'pos.t', 0, 12, .5, p.t, ' dtk') +
    '<div class="baris"><button type="button" class="tb k" data-s="teks">' + ik('huruf') + 'Tulisan di sini</button>' + (p.x || p.y || +p.s !== 1 ? '<button type="button" class="tb k" data-s="awal">' + ik('segar') + 'Ke tampilan utuh</button>' : '') + '</div>' +
    '<h3>Gerakan siap pakai</h3><div class="cps">' + GERAK3.map(function (g) { return '<button type="button" data-s="siap" data-k="' + g[0] + '">' + g[1] + '</button>'; }).join('') + '</div>' +
    '<details class="itm"><summary><span>Lanjutan</span>' + ik('kanan') + '</summary><div class="tumpuk">' + angka3('Ayunan halus', 'k.ay', 0, 100, 5, k.ay === undefined ? 20 : k.ay) + cek3('Ulangi terus', 'k.ul', k.ul === 'ulang') + cek3('Buramkan gambar yang sangat dekat', 'k.fokus', k.fokus !== 0) + cek3('Ikuti kemiringan HP atau mouse', 'k.miring', k.miring !== 0) + (k.miring !== 0 ? cek3('Minta izin kemiringan di iPhone', 'k.iph', k.iph === 1) : '') + '</div></details>';
}
function gbr3(h) { return '<span class="orn1">' + gbrHias(h.aset, h.warna) + '</span>'; }
function panelTumpuk3() {
  var z = St3, k = z.b.kam, L = z.b.hiasan.map(function (h) { return { id: h.id, z: h.z, g: gbr3(h), n: namaHias(h.aset, h) }; }); L.push({ id: 'isi', z: .5, g: '<span class="orn1">' + ik('huruf') + '</span>', n: 'Isi bagian', d: 1 }); L.sort(function (a, b) { return b.z - a.z; });
  if (!z.b.hiasan.length) return '<div class="s3n">' + ik('lapis') + '<b>Belum ada gambar</b><button type="button" class="tb u" data-s="png">' + ik('unggah') + 'Unggah PNG</button><button type="button" class="tb" data-s="elemen">Pilih elemen</button><button type="button" class="tb" data-s="adegan">Adegan tersimpan</button><button type="button" class="tb t" data-s="contoh">Coba dengan contoh</button></div>';
  return '<div class="baris"><button type="button" class="tb k" data-s="png">' + ik('unggah') + 'Tambah PNG</button><button type="button" class="tb k" data-s="elemen">' + ik('bunga') + 'Elemen</button>' + (L.length > 2 ? '<button type="button" class="tb k" data-s="rapi">Rapikan jarak</button>' : '') + '</div>' + angka3('Jarak antar tumpukan', 'k.kuat', .3, 2, .1, k.kuat || 1, '×') + '<div class="s3l"><small>Dekat kamera</small>' + L.map(function (l) { return '<div class="s3r">' + '<button type="button" data-s="unsur" data-id="' + l.id + '">' + l.g + '<span class="potong">' + esc(l.n) + '</span></button>' + (l.d ? '<small>Tengah</small>' : '<input type="range" data-n="z" data-id="' + l.id + '" min="-100" max="100" step="5" value="' + l.z + '" aria-label="Jarak ' + esc(l.n) + '">') + '</div>'; }).join('') + '<small>Jauh</small></div>' + (z.b.hiasan.length > 10 ? '<p class="catatan kuning">' + z.b.hiasan.length + ' gambar. Lebih dari 10 dapat memperlambat HP tamu.</p>' : '');
}
function panelUnsur3() {
  var z = St3, h = hs3(), isi = z.h === 'isi', o = isi ? z.b.kam : h, P = z.b.kam.pos, di = Array.isArray(o.di) ? o.di : [];
  var s = '<div class="s3b"><h3 class="potong">' + (isi ? 'Isi bagian' : esc(namaHias(h.aset, h))) + '</h3><button type="button" class="tb k" data-s="lepas">Selesai</button></div>';
  if (isi && z.b.tipe === 'sampul') return s + '<p class="redup">Di halaman sampul, tulisan dan tombol buka selalu tampil.</p>';
  if (!isi) s += (h.aset === 'teks' ? '<textarea data-n="tk" rows="2" maxlength="600" aria-label="Tulisan">' + esc(h.tk || '') + '</textarea>' : '') + '<div class="baris"><button type="button" class="tb k" data-s="arah">' + ik('video') + 'Kamera ke sini</button>' + (h.aset === 'teks' ? '' : '<button type="button" class="tb k" data-s="ganti">' + ik('gambar') + 'Ganti</button>') + '<button type="button" class="tb k bahaya" data-s="buang">' + ik('hapus') + 'Hapus</button></div>' + angka3('Jarak', 'z', -100, 100, 5, h.z, 'z') + angka3('Ukuran', 'lebar', 3, 200, 1, Math.round(h.lebar), '%');
  if (P.length > 1) s += '<h3>Tampil di posisi</h3><div class="cps"><button type="button" data-s="di" data-i="" class="' + (di.length ? '' : 'on') + '">Semua</button>' + P.map(function (p, i) { return '<button type="button" data-s="di" data-i="' + p.id + '" class="' + (di.indexOf(p.id) > -1 ? 'on' : '') + '" aria-pressed="' + (di.indexOf(p.id) > -1) + '">' + (i + 1) + '</button>'; }).join('') + '</div>';
  if (isi) s += '<div class="s3s"><button type="button" data-s="isi" data-k="" class="' + (o.isi === 'ikut' ? '' : 'on') + '">Diam di layar</button><button type="button" data-s="isi" data-k="ikut" class="' + (o.isi === 'ikut' ? 'on' : '') + '">Ikut kamera</button></div>'; return s;
}

/* ---------- tindakan */
function henti3s() { var z = St3; cancelAnimationFrame(z.raf); z.raf = 0; if (z.main) { z.main = false; z.S.henti3(); tandai3(); tatap3(); } }
function posBaru3(p) { var z = St3, P = z.b.kam.pos; if (P.length >= 12) { toast('Maksimal 12 posisi.', 'salah'); return false; } z.i++; P.splice(z.i, 0, p); return true; }
/* zoom & letak kamera supaya satu gambar memenuhi layar */
function arah3(h) { var z = St3, e = elH3(h.id), q = z.S.tiga.skala(h, z.b.kam, { s: 1 }), w = 390, S = z.S.tiga.cari(z.b.id), m = Math.max(.9, Math.min(5, Math.min(.78 * w / e.offsetWidth, .62 * Math.min(844, S.clientHeight) / Math.max(1, e.offsetHeight)))), d = q.d0 / m, s = Math.max(1, Math.min(4, 1000 / Math.max(250, 1000 - q.d0 + d))), X = e.offsetLeft + e.offsetWidth / 2 - w / 2, Y = e.offsetTop + e.offsetHeight / 2 - Math.min(844, S.clientHeight) / 2; return pos3(bulat(X * q.d0 / 1000 / w * 100), bulat(Y * q.d0 / 1000 / w * 100), Math.round(s * 100) / 100, 3, 2, h.z); }
var Tindak3 = {
  tab: function (t) { var z = St3; henti3s(); z.v = t.dataset.t; tatap3(); gambar3(); },
  undo: function () { mundur3(St3.undo, St3.redo); }, redo: function () { mundur3(St3.redo, St3.undo); },
  batal: function () { var z = St3; if (JSON.stringify(z.b) === z.dasar) return tutup3(); Modal.buka({ judul: 'Buang perubahan?', isi: '<p>Perubahan di Studio 3D belum dipakai.</p>', kaki: '<button type="button" class="tb" data-x="k">Kembali</button><button type="button" class="tb bahaya" data-x="b">Buang</button>', pasang: function (f, m) { f.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; m.tutup(true); if (b.dataset.x === 'b' && St3 === z) tutup3(); }); } }); },
  selesai: function () { var z = St3, x = z.x, ubah = JSON.stringify(z.b) !== z.dasar, b = z.b; henti3s(); tutup3(); if (!ubah || E !== x) return; var i = x.d.bagian.map(function (y) { return y.id; }).indexOf(b.id); if (i < 0) return; catat(); x.d.bagian[i] = b; x.h = ''; x.k = null; gambarSemua(); berubah(); keKanvas(elBag()); x.S.uji3(b.id, true); toast('Adegan 3D dipakai', '', 'Urungkan', Aksi.edUndo); },
  putar: function () { var z = St3; if (!z.S) return; if (z.main) return henti3s(); cancelAnimationFrame(z.raf); z.raf = 0; satu3(); z.h = ''; z.main = true; z.mi = 0; gambar3(); z.S.tiga.putar(z.b.id, 0, function (t, i) { if (i !== z.mi) { z.mi = i; tandai3(); } }); },
  pos: function (t) { var z = St3, a = z.kini; henti3s(); z.i = +t.dataset.i; z.h = ''; if (z.v === 'tum') { z.v = 'kam'; a = null; } gambar3(); pindah3(a); },
  tambah: function () { var z = St3, P = z.b.kam.pos, a; henti3s(); catat3(); z.i = P.length - 1; a = kini3(); if (!posBaru3(pos3(a.x, a.y, Math.min(4, Math.round(a.s * 1.35 * 100) / 100), 3, 2))) return; z.v = 'kam'; z.h = ''; gambar3(); pindah3(a); },
  hapus: function () { var z = St3, P = z.b.kam.pos, a = kini3(); if (P.length < 2) return; henti3s(); catat3(); P.splice(z.i, 1); z.b.hiasan.concat(z.b.kam).forEach(function (o) { if (!Array.isArray(o.di)) return; o.di = o.di.filter(function (i) { return i !== a.id; }); if (!o.di.length) { if (P.length > 1) o.di = [P[Math.max(0, z.i - 1)].id]; else delete o.di; } }); z.i = Math.max(0, z.i - 1); gambar3(); pindah3(a); },
  kiri: function () { tukar3(-1); }, kanan: function () { tukar3(1); },
  awal: function () { var z = St3, p = kini3(), a = Object.assign({}, p); henti3s(); catat3(); p.x = p.y = 0; p.s = 1; gambar3(); pindah3(a); },
  kecil: function () { zoom3(1 / 1.12); }, besar: function () { zoom3(1.12); },
  siap: function (t) {
    var z = St3, g = GERAK3.filter(function (y) { return y[0] === t.dataset.k; })[0], k = z.b.kam, L = k.pos, D = z.di0; if (!D) { D = {}; z.b.hiasan.forEach(function (h) { if (Array.isArray(h.di)) D[h.id] = h.di.map(function (i) { return L.map(function (p) { return p.id; }).indexOf(i); }); }); } henti3s(); catat3(); z.di0 = D; k.pos = g[2].map(function (v, i) { var p = pos3(v[0], v[1], v[2], v[3] || 3, v[4]); if (L[i]) p.id = L[i].id; return p; }); k.ay = g[3]; if (g[5]) k.ul = g[5]; else delete k.ul;
    var ada = k.pos.map(function (p) { return p.id; }); z.b.hiasan.forEach(function (h) { var d = D[h.id]; if (!d) return; d = d.filter(function (i) { return i > -1 && i < ada.length; }); h.di = (d.length ? d : [ada.length - 1]).map(function (i) { return ada[i]; }); }); if (g[4] && /^(utama|bebas|pembuka|penutup)$/.test(z.b.tipe)) k.di = g[4].map(function (i) { return ada[i]; }); else delete k.di; z.i = 0; Tindak3.putar();
  },
  teks: function () { var z = St3, p = kini3(), S = z.S && z.S.tiga.cari(z.b.id); if (!S) return; if (z.b.hiasan.length >= 40) return toast('Maksimal 40 elemen per bagian.', 'salah'); henti3s(); catat3(); var h = Templat.hiasanBaru('teks'); h.tk = 'Tulis di sini'; h.lebar = bulat(80 / p.s); h.ts = { uk: Math.max(1.5, bulat(9 / p.s)) }; h.x = bulat(50 + p.x - h.lebar / 2); h.y = bulat(Math.min(844, S.clientHeight) / 390 * 50 + p.y - h.ts.uk * .6); h.z = 5; h.masuk = {}; if (z.b.kam.pos.length > 1) h.di = [p.id]; z.b.hiasan.push(h); z.h = h.id; ulang3(); gambar3(); var ta = $('.s3a textarea', z.el); if (ta) { ta.focus(); ta.select(); } },
  unsur: function (t) { pilih3(t.dataset.id); }, lepas: function () { pilih3(''); },
  arah: function () { var z = St3, h = hs3(); if (!h || !z.S) return; fokus3(h); },
  buang: function () { var z = St3; catat3(); z.b.hiasan = z.b.hiasan.filter(function (h) { return h.id !== z.h; }); z.h = ''; ulang3(); gambar3(); },
  di: function (t) { var z = St3, o = z.h === 'isi' ? z.b.kam : hs3(), i = t.dataset.i, d = Array.isArray(o.di) ? o.di.slice() : []; catat3(); if (!i) d = []; else if (d.indexOf(i) > -1) d = d.filter(function (y) { return y !== i; }); else d.push(i); if (d.length && d.length < z.b.kam.pos.length) o.di = d; else delete o.di; tatap3(); gambar3(); },
  isi: function (t) { catat3(); if (t.dataset.k) St3.b.kam.isi = 'ikut'; else delete St3.b.kam.isi; tatap3(); gambar3(); },
  /* paling belakang di daftar = paling jauh, jaraknya dibagi rata */
  rapi: function () { var z = St3; catat3(); var L = z.b.hiasan.slice().sort(function (a, b) { return a.z - b.z; }), n = L.length; L.forEach(function (h, i) { setZ3(h, n < 2 ? 0 : -90 + 180 * i / (n - 1)); }); ulang3(); gambar3(); },
  png: function () { var z = St3; Unggah.langsung('GAMBAR', true).then(function (a) { if (!a.length || St3 !== z) return; henti3s(); catat3(); var kosong = !z.b.hiasan.length, n = 0; a.slice(0, 40 - z.b.hiasan.length).forEach(function (f, i, L) { var h = Templat.hiasanBaru(f.ref), atas = z.b.hiasan.reduce(function (m, y) { return Math.max(m, y.z); }, -90); h.lebar = 60; h.x = 20; h.y = 60; h.masuk = {}; setZ3(h, kosong ? (L.length < 2 ? -20 : -80 + 170 * i / (L.length - 1)) : Math.min(100, atas + 15)); z.b.hiasan.push(h); n++; }); ulang3(); gambar3(); z.b.hiasan.slice(-n).forEach(penuh3); if (a.length > n) toast('Maksimal 40 elemen per bagian.', 'salah'); }); },
  adegan: function () { adegan3(); },
  elemen: function () { var z = St3; pilihElemen('Tambah elemen', function (r) { if (St3 !== z) return; if (z.b.hiasan.length >= 40) return toast('Maksimal 40 elemen per bagian.', 'salah'); henti3s(); catat3(); var h = Templat.hiasanBaru(r), p = kini3(), S = z.S.tiga.cari(z.b.id), at = z.b.hiasan.reduce(function (m, y) { return Math.max(m, y.z); }, -20); h.lebar = z.v === 'kam' ? bulat(50 / p.s) : 50; h.x = bulat(50 + (z.v === 'kam' ? p.x : 0) - h.lebar / 2); h.y = bulat(Math.min(844, S.clientHeight) / 390 * 50 + (z.v === 'kam' ? p.y : 0) - h.lebar / 2); h.masuk = {}; setZ3(h, z.v === 'kam' ? 5 : Math.min(100, at + 15)); z.b.hiasan.push(h); z.h = h.id; ulang3(); gambar3(); }); },
  /* mengganti gambar tanpa mengubah letak, jarak, dan posisinya */
  ganti: function () { var z = St3, h = hs3(); if (!h) return; var pakai = function (r) { if (St3 !== z || z.b.hiasan.indexOf(h) < 0) return; henti3s(); catat3(); h.aset = r; delete h.warna; if (!Bentuk.nama(r)) delete h.bt; ulang3(); gambar3(); }; Menu.buka($('[data-s=ganti]', z.el), [{ ik: 'unggah', t: 'Unggah gambar', f: function () { Unggah.langsung('GAMBAR').then(function (a) { if (a.length) pakai(a[0].ref); }); } }, { ik: 'bunga', t: 'Pilih elemen', f: function () { pilihElemen('Ganti gambar', pakai); } }]); },
  contoh: function () {
    var z = St3, b = z.b; catat3(); [['bingkai-lengkung', 6, 22, 88, -55], ['eukaliptus', -22, -8, 62, 55, 35], ['eukaliptus', 60, -8, 62, 55, -35, 1], ['buket', -4, 142, 60, 30], ['buket', 44, 146, 62, 45, 0, 1], ['pakis', -26, 138, 66, 90, 30], ['pakis', 60, 140, 66, 90, -30, 1], ['kupu', 70, 40, 14, 70], ['bingkai-daun', 28, 74, 44, -20]].forEach(function (c) { var h = Templat.hiasanBaru('orn:' + c[0]); h.x = c[1]; h.y = c[2]; h.lebar = c[3]; h.rot = c[5] || 0; if (c[6]) h.balik = 1; h.masuk = {}; setZ3(h, c[4]); b.hiasan.push(h); }); ulang3(); Tindak3.siap({ dataset: { k: 'dekati' } }); henti3s();
    [['pria', 2, 61], ['wanita', 3, -3]].forEach(function (c) { var h = Templat.hiasanBaru('teks'), a = z.x.d.acara['panggilan_' + c[0]]; h.tk = a ? '{{panggilan_' + c[0] + '}}' : 'Tulis nama'; h.ts = { uk: 7 }; h.lebar = 42; h.x = c[2]; h.y = 92; h.masuk = {}; setZ3(h, 5); h.di = [b.kam.pos[c[1]].id]; b.hiasan.push(h); }); z.di0 = null; ulang3(); Tindak3.putar();
  }
};
function setZ3(h, v) { h.z = Math.max(-100, Math.min(100, Math.round(v / 5) * 5)); h.depan = h.z > 0 ? 1 : 0; }
/* PNG setinggi layar biasanya memang satu lembar latar penuh: langsung dipaskan selebar layar */
function penuh3(h) { var z = St3, e = elH3(h.id), i = e && e.querySelector('img'), f = function () { if (St3 !== z || i.naturalWidth < 1) return; var r = i.naturalHeight / i.naturalWidth; if (h.lebar !== 60 || h.x !== 20) return; if (r > 1.45) { h.lebar = bulat(Math.max(103, 221 / r)); h.x = bulat(50 - h.lebar / 2); h.y = bulat(108 - h.lebar * r / 2); } else { h.y = bulat(108 - 30 * r); } z.S.gayaHiasan(e, h); tatap3(); }; if (!i) return; if (i.complete && i.naturalWidth) f(); else i.addEventListener('load', f, { once: true }); }
function tukar3(a) { var z = St3, P = z.b.kam.pos, j = z.i + a; if (j < 0 || j >= P.length) return; henti3s(); catat3(); var t = P[z.i]; P[z.i] = P[j]; P[j] = t; z.i = j; gambar3(); }
function pilih3(id) { var z = St3; henti3s(); z.h = id; tatap3(); gambar3(); }
function fokus3(h) { var z = St3, a = z.kini; henti3s(); satu3(); var p = arah3(h); catat3(); if (!posBaru3(p)) return; if (Array.isArray(h.di) && h.di.length) h.di.push(p.id); z.v = 'kam'; z.h = ''; gambar3(); pindah3(a); }
function zoom3(f, X, Y) {
  var z = St3; if (!z.S) return; if (z.v === 'tum') return; henti3s(); var h = hs3(); if (h) { catat3('lb'); var e = elH3(h.id), r = e.offsetHeight / Math.max(1, e.offsetWidth), l = Math.max(3, Math.min(200, h.lebar * f)), s = l - h.lebar; h.lebar = bulat(l); h.x = bulat(h.x - s / 2); h.y = bulat(h.y - s * r / 2 * (h.dasar ? -1 : 1)); z.S.gayaHiasan(e, h); tatap3(); return segarkan3(); }
  catat3('kam'); var p = kini3(), s0 = +p.s, s1 = Math.max(.6, Math.min(4, s0 * f)), qx = (X || 0) / 3.9, qy = (Y || 0) / 3.9; p.x = jepit3(p.x + qx / s0 - qx / s1, 80); p.y = jepit3(p.y + qy / s0 - qy / s1, 160); p.s = Math.round(s1 * 1000) / 1000; tatap3(); segarkan3();
}
function jepit3(v, m) { return Math.round(Math.max(-m, Math.min(m, v)) * 100) / 100; }
var segarkan3 = tunda(function () { if (St3 && !St3.main && !$('.s3a input:active', St3.el)) gambar3(); }, 180);
function klik3(e) { var t = e.target.closest('[data-s]'), z = St3; if (!t || !z || t.disabled) return; var f = Tindak3[t.dataset.s]; if (!z.S && !/^(batal|selesai)$/.test(t.dataset.s)) return toast('Pratinjau masih dimuat.'); f(t); }
function isi3(e) {
  var z = St3, t = e.target, n = t.dataset.n; if (!z || !n || !z.S) return; henti3s(); catat3(n + (t.dataset.id || '')); var k = z.b.kam, v = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value, o = t.closest('.s3g') && $('output', t.closest('.s3g')); if (o) o.textContent = tulis3(v, t.dataset.sat);
  if (n === 'pos.d' || n === 'pos.t') { kini3()[n.slice(4)] = v; if (n === 'pos.d') { var y = $$('.s3y', z.el)[z.i - 1]; if (y) y.textContent = tulis3(v, ' dtk'); } return; }
  if (n === 'k.ul') { if (v) k.ul = 'ulang'; else delete k.ul; return gambar3(); } if (/^k\.(fokus|miring|iph)$/.test(n)) { k[n.slice(2)] = v ? 1 : 0; if (n === 'k.miring') gambar3(); return tatap3(); } if (n === 'k.ay' || n === 'k.kuat') { k[n.slice(2)] = v; return n === 'k.kuat' && tatap3(); }
  var h = t.dataset.id ? z.b.hiasan.filter(function (y) { return y.id === t.dataset.id; })[0] : hs3(); if (!h) return;
  if (n === 'z') { setZ3(h, v); elH3(h.id).__h = h; } if (n === 'lebar') { var s = v - h.lebar, el = elH3(h.id), r = el.offsetHeight / Math.max(1, el.offsetWidth); h.lebar = v; h.x = bulat(h.x - s / 2); h.y = bulat(h.y - s * r / 2 * (h.dasar ? -1 : 1)); } if (n === 'tk') { h.tk = v; $('.s3b h3', z.el).textContent = namaHias('teks', h); } if (n !== 'z') z.S.gayaHiasan(elH3(h.id), h); tatap3();
}
function tombol3(e) {
  var z = St3; if (!z || $('.modal') || Menu.el) return; var ketik = /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.type === 'range', a = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; e.stopPropagation();
  if (e.key === 'Tab') { var L = $$('button:not(:disabled),input,textarea,summary', z.el).filter(function (y) { return y.offsetParent; }), i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1 || i < 0) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus(); } return; }
  if (e.key === 'Escape') { e.preventDefault(); if (z.main) henti3s(); else if (z.h) pilih3(''); else Tindak3.batal(); return; } if (e.target.tagName === 'TEXTAREA') return;
  if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) { e.preventDefault(); Tindak3[e.key.toLowerCase() === 'y' || e.shiftKey ? 'redo' : 'undo'](); return; } if (ketik || !z.S) return;
  if (a && z.v === 'kam') { e.preventDefault(); geser3(-a[0] * 8, -a[1] * 8); segarkan3(); } if (/^[+=-]$/.test(e.key)) { e.preventDefault(); zoom3(e.key === '-' ? 1 / 1.08 : 1.08); }
}
/* seretan dalam piksel kanvas: unsur terpilih ikut jari, atau dunia ikut jari (kamera bergerak berlawanan) */
function geser3(dx, dy) {
  var z = St3, h = hs3(); henti3s(); if (h) { var s = z.S.tiga.skala(h, z.b.kam, kini3()).s; if (!s) return; if (h.kunci) return toast('Elemen ini dikunci.'); if (h.di === undefined || true) catat3('gs'); h.x = bulat(Math.max(-100, Math.min(150, h.x + dx / s / 3.9))); h.y = bulat(Math.max(-100, Math.min(900, h.y + dy / s / 3.9 * (h.dasar ? -1 : 1)))); z.S.gayaHiasan(elH3(h.id), h); return tatap3(); }
  catat3('kam'); var p = kini3(); p.x = jepit3(p.x - dx / p.s / 3.9, 80); p.y = jepit3(p.y - dy / p.s / 3.9, 160); tatap3();
}
/* unsur di satu titik; yang kecil didahulukan supaya tidak tertutup PNG selebar layar */
function kena3(X, Y) { var z = St3, L = []; Array.from(z.doc.elementsFromPoint(X, Y)).forEach(function (e) { var a = e.closest('.hs'); if (a && L.indexOf(a) < 0 && +getComputedStyle(a).opacity > .1) L.push(a); }); return z.v === 'tum' ? L : L.sort(function (a, b) { return a.offsetWidth * a.offsetHeight - b.offsetWidth * b.offsetHeight; }); }
function pasangGeser3(z) {
  var o = z.o, J = {}, G = null, lalu = null, titik = function (e) { var r = z.fr.getBoundingClientRect(); return [(e.clientX - r.left) / z.skala, (e.clientY - r.top) / z.skala]; };
  o.addEventListener('pointerdown', function (e) { if (!z.S || e.button) return; try { o.setPointerCapture(e.pointerId); } catch (y) { } J[e.pointerId] = titik(e); var n = Object.keys(J).length; if (n === 1) { G = { a: J[e.pointerId], l: J[e.pointerId], t: Date.now(), gerak: false }; if (z.v === 'tum') { var k = kena3(G.a[0], G.a[1]), h = k.filter(function (y) { return y.dataset.h === z.h; })[0] || k[0]; G.e = h; } } else if (G) { G.gerak = true; G.c = null; } });
  o.addEventListener('pointermove', function (e) {
    if (!J[e.pointerId] || !G) return; var p = titik(e); J[e.pointerId] = p; var K = Object.keys(J);
    if (K.length > 1) { if (z.v === 'tum') return; var a = J[K[0]], b = J[K[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (G.c) { geser3(m[0] - G.c.m[0], m[1] - G.c.m[1]); if (G.c.d > 5) zoom3(d / G.c.d, m[0] - 195, m[1] - 422); } G.c = { d: d, m: m }; return; }
    if (!G.gerak) { if (Math.hypot(p[0] - G.a[0], p[1] - G.a[1]) * z.skala < 5) return; G.gerak = true; if (z.v === 'tum' && G.e) { z.h = G.e.dataset.h; G.z0 = hs3().z; henti3s(); catat3(); tatap3(); } if (z.v === 'kam' && hs3()) { var kn = kena3(G.a[0], G.a[1]).some(function (y) { return y.dataset.h === z.h; }); if (!kn) { z.h = ''; gambar3(); } } }
    if (z.v === 'tum') { var h = hs3(); if (!G.e || !h) return; setZ3(h, G.z0 + (p[0] - G.a[0]) / (.47 * 2 * (z.b.kam.kuat || 1))); tatap3(); bisik3(tulis3(h.z, 'z'), true); return; }
    if (G.c === null) { G.c = undefined; G.l = p; return; } geser3(p[0] - G.l[0], p[1] - G.l[1]); G.l = p;
  });
  var akhir = function (e) {
    if (!J[e.pointerId]) return; delete J[e.pointerId]; if (Object.keys(J).length) { G.c = null; return; } var g = G; G = null; if (!g) return; if (g.gerak) { z.kk = ''; return gambar3(); } if (e.type === 'pointercancel' || Date.now() - g.t > 600) return;
    if (z.main) return henti3s(); var L = kena3(g.a[0], g.a[1]), t = Date.now(), dekat = lalu && Math.hypot(lalu.p[0] - g.a[0], lalu.p[1] - g.a[1]) < 24; if (dekat && t - lalu.t < 340 && z.v === 'kam' && lalu.id) { var h = z.b.hiasan.filter(function (y) { return y.id === lalu.id; })[0]; lalu = null; if (h) return fokus3(h); }
    var i = dekat ? L.map(function (y) { return y.dataset.h; }).indexOf(z.h) : -1, a = L[(i + 1) % Math.max(1, L.length)], id = a ? a.dataset.h : ''; lalu = { p: g.a, t: t, id: id }; pilih3(id);
  }; o.addEventListener('pointerup', akhir); o.addEventListener('pointercancel', akhir);
  o.addEventListener('wheel', function (e) { e.preventDefault(); if (!z.S) return; var p = titik(e); zoom3(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .0022), p[0] - 195, p[1] - 422); }, { passive: false });
}

/* ---------- tab 3D di editor */
function panel3D(b) {
  var k = b.kam || {}, P = Array.isArray(k.pos) ? k.pos : [], T = P.reduce(function (n, p, i) { return n + (i ? +p.d || 0 : 0) + (+p.t || 0); }, 0);
  return '<button type="button" class="s3i" data-a="buka3">' + ik('kubus') + '<span><b>Buka Studio 3D</b><small>Susun PNG dan gerakkan kamera</small></span>' + ik('kanan') + '</button>' + (k.on || P.length ? K.cek('3D menyala', 'B.kam.on') : '') + (k.on ? '<p class="redup">' + (P.length ? P.length + ' posisi kamera · ' + String(Math.round(T)) + ' detik · ' : '') + b.hiasan.length + ' gambar</p><button type="button" class="tb k" data-a="kamPutar">' + ik('main') + 'Putar di kanvas</button>' : '');
}
Aksi.buka3 = function () { buka3(!bg().hiasan.length ? 'tum' : 'kam'); };
Aksi.kamPutar = function () { if (!E.S) return; keKanvas(elBag()); E.S.uji3(E.b, true); };
