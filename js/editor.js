/* editor.js — editor desain: kanvas langsung, hiasan yang bisa digeser, simpan otomatis, urungkan, dan terbitkan. */
var E = null;
function gayaEditor() { var css = document.getElementById('css-ed'); if (!css) { css = document.createElement('link'); css.id = 'css-ed'; css.rel = 'stylesheet'; css.href = 'css/editor.css?v=' + VERSI; document.head.appendChild(css); } }
Halaman.editor = {
  judul: 'Editor', penuh: true,
  gambar: function (root, id, q, basi) {
    gayaEditor();
    root.innerHTML = '<div class="muat-awal"><span class="putaran"></span>Membuka editor…</div>';
    Promise.all([Data.ambil('undangan.ambil', { id: id }, { paksa: !Data.ada('undangan.ambil', { id: id }) }), Data.ambil('aset.list', {})]).then(function (h) {
      if (basi()) return; delete Data.c[Data.k('undangan.ambil', { id: id })];       // desain selalu diambil baru saat editor dibuka lagi
      E = { id: id, u: h[0].undangan, jenis: h[0].jenis || { skema: [], bagian: [], bawaan: {} }, d: h[0].desain, versi: h[0].versi, b: '', h: '', kiri: 'bagian', kanan: 'isi', lebar: 390, undo: [], redo: [], kotor: 0, simpanKe: 0, root: root }; Pilih.set(id); Pilih.lain = E.u; bangunEditor();
    }).catch(function (e) { if (!basi()) root.innerHTML = '<div class="muat-awal" style="flex-direction:column"><p>' + esc(e.message) + '</p><a class="tb u" href="#/undangan">Kembali</a></div>'; });
  },
  lepas: function () { if (!E) return; var x = E; if (x.roKanvas) x.roKanvas.disconnect(); if (x.rafKanvas) cancelAnimationFrame(x.rafKanvas); tutup3(); clearTimeout(x.tm); if (x.kotor) simpanDesain(x); x.tutup = true; Pop.tutup(); Menu.tutup(); $$('.toast button').forEach(function (t) { t.closest('.toast').remove(); }); if (x.S) try { x.S.akhir(); } catch (e) { } hentikanLagu(); E = null; setTimeout(sapuKetik, 0); }
};
window.addEventListener('beforeunload', function (e) { if (E && (E.kotor || E.jalan)) { simpanDesain(E); e.preventDefault(); e.returnValue = ''; } });
/* menu utama: satu daftar untuk laptop (tegak di kiri) dan HP (mendatar di bawah) */
var MENU_ED = [['bagian', 'Halaman', 'daftar'], ['ganti', 'Ganti', 'segar'], ['data', 'Data', 'data'], ['tema', 'Desain', 'palet'], ['teks', 'Teks', 'huruf'], ['foto', 'Foto', 'gambar'], ['hiasan', 'Elemen', 'bunga'], ['latar', 'Latar', 'layar'], ['musik', 'Musik', 'musik']];
function bangunEditor() {
  if (BARU_ED && BARU_ED === E.id) { E.kiri = 'ganti'; BARU_ED = ''; } ALAT = 'hp'; bungkusDesain(E.d);
  E.root.innerHTML = '<div class="ed"><header class="ed-atas"><a class="tb i t" href="#/' + (E.tpl ? 'template' : 'undangan') + '" aria-label="Kembali">' + ik('kiri') + '</a><div class="jdl"><b class="potong" style="display:block" id="ej"></b><span class="st" id="es" role="status">Tersimpan</span></div><button class="tb i t" data-a="edUndo" id="eu" aria-label="Urungkan">' + ik('undo') + '</button><button class="tb i t" data-a="edRedo" id="er" aria-label="Ulangi">' + ik('redo') + '</button><div class="ed-tengah">' + [[390, 'hp', 'HP'], [768, 'tablet', 'Tablet'], [1366, 'layar', 'Laptop']].map(function (x) { return '<button class="tb k t" data-a="edLebar" data-l="' + x[0] + '" title="Atur tampilan ' + x[2] + '">' + ik(x[1]) + x[2] + '</button>'; }).join('') + '</div><button class="tb t sm" data-a="edPutar">' + ik('main') + '<span class="tx">Putar Animasi</span></button><button class="tb i t" data-a="edMenu" aria-label="Menu lain">' + ik('titik') + '</button><button class="tb" data-a="edPratinjau" aria-label="Pratinjau">' + ik('mata') + '<span class="tx sm">Pratinjau</span></button><button class="tb u" data-a="edTerbit">' + (E.tpl ? 'Simpan Template' : 'Terbitkan') + '</button></header>' +
    '<nav class="rel" aria-label="Alat editor">' + MENU_ED.filter(function (t) { return !E.tpl || t[0] !== 'data'; }).map(function (t) { return '<button data-a="edRel" data-t="' + t[0] + '">' + ik(t[2]) + '<span>' + t[1] + '</span></button>'; }).join('') + '</nav><aside class="ep ep-kiri" aria-label="Alat"><button class="lipat" data-a="edLipat" aria-label="Tutup panel">' + ik('tutup') + '</button><div class="ep-isi" id="ek"></div></aside><aside class="ep ep-kanan" aria-label="Pengaturan yang dipilih"><button class="lipat" data-a="edLipat" aria-label="Tutup panel">' + ik('tutup') + '</button><div id="ekh" style="display:contents"></div></aside><div class="kw"><div class="bil" id="bl" role="toolbar" aria-label="Alat cepat"></div><div class="kanvas" id="kv"><iframe title="Kanvas undangan" src="u/?bingkai=1&edit=1"></iframe><i class="zmr"></i></div><div class="dvc" hidden></div><div class="adc" role="group" aria-label="Adegan yang tampil" hidden></div><div class="zm"><select class="mode-hp" data-u="edModeHP" aria-label="Ukuran tampilan HP"></select><button type="button" data-a="gwBuka" title="Garis waktu halaman">' + ik('jam') + '<span>Garis waktu</span></button><button type="button" data-a="edLapisan" title="Lapisan: atur depan dan belakang">' + ik('lapis') + '<span>Lapisan</span></button><span class="bg"></span><button type="button" data-a="zmKurang" aria-label="Perkecil" title="Ctrl −">−</button><button type="button" data-a="zmPas" aria-label="Pas layar" title="Pas layar (Ctrl 0)"><output>100%</output></button><button type="button" data-a="zmTambah" aria-label="Perbesar" title="Ctrl +">+</button></div></div></div>';
  E.b = (E.d.bagian[0] || {}).id; E.ed = $('.ed'); E.fr = $('#kv iframe'); gambarKiri(); gambarKanan(); bukaPanel('kr', true); statusSimpan(); var x = E;
  if (window.ResizeObserver) {
    x.roKanvas = new ResizeObserver(function () {
      if (E !== x || x.rafKanvas) return;
      x.rafKanvas = requestAnimationFrame(function () { x.rafKanvas = 0; if (E === x) ukurKanvas(); });
    });
    x.roKanvas.observe($('#kv'));
  }
  ukurKanvas();
  saatBingkai(E.fr).then(function (w) { if (E !== x) return; x.w = w; x.doc = w.document; ukurKanvas(); var r = x.doc.getElementById('undangan'); r.textContent = ''; var st = x.doc.createElement('style'); st.textContent = '.bag{cursor:pointer}.bag.aktif{outline:2px solid #3F6FCB;outline-offset:-2px;z-index:5;overflow:visible!important}.hs.pilih{outline:1.5px solid #3F6FCB;touch-action:none}.hs:not(.pilih){touch-action:auto!important}.hs:not(.pilih):hover{outline:1px dashed #3F6FCB}.hd{position:absolute;width:16px;height:16px;margin:-8px;border-radius:50%;background:#fff;border:2px solid #3F6FCB;touch-action:none;z-index:9}.hd::after{content:"";position:absolute;inset:-14px}.hd.a{left:0;top:0;cursor:nwse-resize}.hd.b{left:100%;top:0;cursor:nesw-resize}.hd.c{left:0;top:100%;cursor:nesw-resize}.hd.d{left:100%;top:100%;cursor:nwse-resize}.hd.p{left:50%;top:-26px;cursor:grab;background:#3F6FCB}.gbt{position:absolute;z-index:11;pointer-events:none;background:#E0457B}.gbt.gx{width:1.5px;margin-left:-.75px}.gbt.gy{height:1.5px;margin-top:-.75px}.rol,.rol *{cursor:copy!important}.bks{position:absolute;z-index:10;outline:1.5px solid #3F6FCB;cursor:move;touch-action:none}.bko{position:absolute;z-index:8;outline:1px dashed #3F6FCB;pointer-events:none}.srt{position:absolute;z-index:13;outline:3px solid #FFB020;outline-offset:2px;background:rgba(255,176,32,.16);pointer-events:none}.hs.hs.atasp{touch-action:none!important}.bky{position:absolute;z-index:11;outline:1.5px solid #3F6FCB;pointer-events:none}.mrq{position:absolute;z-index:12;border:1px solid #3F6FCB;background:rgba(63,111,203,.14);pointer-events:none}.edit .hs.terkunci{pointer-events:none}.bk{position:absolute;z-index:8;outline:1.5px solid #E0457B;cursor:move;touch-action:none}.berlapis>.bk,.berlapis>.bky,.berlapis>.bks,.berlapis>.bko,.berlapis>.jls,.berlapis>.gbt,.berlapis>.mrq,.berlapis>.srt{z-index:2000}.hd.l,.hd.r{top:50%;width:9px;height:clamp(10px,100% - 18px,24px);margin:0 -4.5px;transform:translateY(-50%);border-radius:6px;cursor:ew-resize}.hd.t,.hd.u{left:50%;width:24px;height:9px;margin:-4.5px -12px;cursor:ns-resize;border-radius:6px}.hd.t{top:0}.hd.u{top:100%}.hd.t::after,.hd.u::after{inset:-8px 0}.hd.r{left:100%}.hd.l{left:0}.hd.l::after,.hd.r::after{inset:0 -14px}.snt{pointer-events:auto!important;cursor:text!important;-webkit-user-select:text!important;user-select:text!important;touch-action:auto!important;outline:none!important;caret-color:#3F6FCB;min-width:1ch;white-space:pre-wrap}.snt *{pointer-events:auto}.snting .bk,.snting .hd.p{display:none}.snting .hs.pilih{outline-color:#3F6FCB;cursor:text}.lbd{border-radius:.2em;background:rgba(63,111,203,.22);box-shadow:0 0 0 .06em rgba(63,111,203,.55);cursor:pointer}.bk .hd{border-color:#E0457B}.bk .hd.p{background:#E0457B}.prs{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;background:#FFC933;border:3px solid #fff;box-shadow:0 0 0 1.5px #1C2230;cursor:move;touch-action:none;z-index:12}.prs::after{content:"";position:absolute;inset:-12px}.jls{position:absolute;width:1px;height:1px;overflow:visible;z-index:7;pointer-events:none}.jls path{fill:none;stroke:#E0457B;stroke-width:2.5;stroke-dasharray:7 5;stroke-linecap:round}.jls circle{fill:#E0457B;stroke:#fff;stroke-width:2}.gbj{position:fixed;inset:0;z-index:60;cursor:crosshair;touch-action:none;background:rgba(28,34,48,.12)}.gbj p{position:absolute;top:12px;left:50%;transform:translateX(-50%);margin:0;background:#1C2230;color:#fff;font:600 13px/1.4 system-ui;padding:9px 15px;border-radius:99px;white-space:nowrap;pointer-events:none}.gbj svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.gbj path{fill:none;stroke:#E0457B;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}'; x.doc.head.appendChild(st);
    x.S = w.Undangan.tampil(r, x.d, { edit: true, jenis: x.jenis }).mulai(); x.S.usai3 = function (habis) { if (E !== x) return; sikapKini(); var b = bg(), k = b && b.kam || {}; if (habis && !x.kb3 && k.on && Array.isArray(k.pos) && k.pos.length > 1 && !St3) { x.kb3 = 1; toast('Animasi selesai. Pilih nomor adegan di atas kanvas untuk mengedit isinya.'); } }; pasangKanvas(); tandaiKanvas(); gambarBilah(); $('#ej').textContent = judulEditor(); setTimeout(function () { if (E === x) panduanEditor(); }, 700); }).catch(function (e) { toast(e.message, 'salah'); });
}
function judulEditor() { return E.tpl ? 'Template: ' + E.tpl.nama : U.isi(E.jenis.format_judul || '', E.d.acara).replace(/^[\s&]+|[\s&]+$/g, '') || E.u.judul; }
/* Ukuran simulasi hanya milik sesi editor. Tidak masuk data undangan. */
var TINGGI_HP = {360:800,390:844,430:932};
/* Ukuran disimpan bersama tema, bukan dengan mengubah koordinat tiap gambar. */
function acuanHP(d) {
  var p = d && d.tema && d.tema.proporsiHP;
  return p && [360,390,430].indexOf(p.w) >= 0 && (p.h === TINGGI_HP[p.w] || p.h === UKURAN_LAYAR[p.w][0]) ? p : null;
}
// Mode otomatis membedakan ukuran saat tamu membaca sampul dan sesudah tombol buka.
function ukuranDesainHP(x, bagian) {
  var w = TINGGI_HP[x.lebar] ? x.lebar : x.lebarHP || 390;
  var penuh = x.fullHP === undefined ? !!bagian && bagian.tipe !== 'sampul' : x.fullHP;
  return acuanHP(x.d) || { w:w, h:penuh ? TINGGI_HP[w] : UKURAN_LAYAR[w][0] };
}
function panelProporsiHP() {
  var p = acuanHP(E.d), hp = ALAT === 'hp', w = hp ? E.lebar : 390;
  var ukuran = ukuranDesainHP(E,E.fullHP === undefined ? bg() : null);
  return '<section class="prop-hp"><label class="cek"><input type="checkbox" data-u="edProporsi" ' +
    (p ? 'checked ' : '') + (hp ? '' : 'disabled ') + '>Kunci Proporsi Desain</label><small>' +
    (!hp ? 'Buka tab HP untuk mengatur proporsi.' : (p ? 'Terkunci pada ' : 'Gunakan kanvas ') + ukuran.w + ' × ' + ukuran.h +
     (p ? ' px. Coba ukuran lain di Pratinjau. Matikan kunci untuk mengganti acuan.' : ' px. Seluruh elemen mengikuti satu skala. Latar tetap memenuhi layar.')) + '</small>' +
    (hp && p ? '<label>Posisi saat layar lebih tinggi<select data-u="edLetakHP">' +
      ['Atas','Tengah','Bawah'].map(function (nama) {
        var v = nama.toLowerCase();
        return '<option value="' + v + '"' + (p.posisi === v ? ' selected' : '') + '>' + nama + '</option>';
      }).join('') + '</select></label><small>Pilih Atas agar ruang tambahan muncul di bawah desain.</small>' : '') + '</section>';
}
Aksi.edLetakHP = function (t) {
  var p = E && acuanHP(E.d);
  if (!p || ALAT !== 'hp' || !/^(atas|tengah|bawah)$/.test(t.value)) return;
  akhiriSunting(); hentiWaktu(); catat(); p.posisi = t.value; berubah();
};
Aksi.edProporsi = function (t) {
  if (!E || ALAT !== 'hp') return;
  akhiriSunting(); hentiWaktu(); catat();
  if (t.checked) E.d.tema.proporsiHP = Object.assign({posisi:'atas'}, ukuranDesainHP(E, E.fullHP === undefined ? bg() : null));
  else delete E.d.tema.proporsiHP;
  gambarSemua(); berubah();
};
function pilihanHP() {
  return [390,360,430].map(function (l) {
    return ['auto','browser','full'].map(function (m) {
      if (m === 'auto') return '<option value="' + l + '-auto">Otomatis · ' + l + ' × ' + UKURAN_LAYAR[l][0] + ' → ' + TINGGI_HP[l] + '</option>';
      return '<option value="' + l + '-' + m + '">' + (m === 'full' ? 'Fullscreen' : 'Browser') + ' · ' + l + ' × ' + (m === 'full' ? TINGGI_HP[l] : UKURAN_LAYAR[l][0]) + '</option>';
    }).join('');
  }).join('');
}
Aksi.edModeHP = function (b) {
  if (!E) return;
  var v = b.value.split('-'), l = +v[0];
  if (!TINGGI_HP[l]) return;
  if (acuanHP(E.d)) { ukurKanvas(); return toast('Proporsi terkunci. Gunakan Pratinjau untuk mencoba ukuran lain.'); }
  E.fullHP = v[1] === 'auto' ? undefined : v[1] === 'full';
  Aksi.edLebar({dataset:{l:l}}); if (E.kiri === 'tema') gambarKiri();
};
function ukurKanvas() { var k = $('#kv'); if (!k || !E) return;
  var patokan = acuanHP(E.d);
  if (patokan && ALAT === 'hp') { E.lebar = patokan.w; }
  if (TINGGI_HP[E.lebar]) E.lebarHP = E.lebar;
  var hp = innerWidth <= 900, p = hp ? 8 : 14, L = E.lebar, acuan = patokan && TINGGI_HP[L] ? patokan.h : (E.fullHP !== false && TINGGI_HP[L]) || UKURAN_LAYAR[L][0], z = E.zoom || 1, s = Math.min(1, (k.clientWidth - 2 * p) / L), f = E.fr.style; var selHP = $('.zm .mode-hp');
  if (selHP) {
    selHP.hidden = !TINGGI_HP[L]; selHP.disabled = !!patokan;
    if (!selHP.options.length) selHP.innerHTML = pilihanHP();
    if (!selHP.hidden) selHP.value = L + (patokan ? (patokan.h === TINGGI_HP[L] ? '-full' : '-browser') : E.fullHP === undefined ? '-auto' : E.fullHP ? '-full' : '-browser');
  }
  if (L <= 430 && !hp) s = Math.min(s, Math.max(E.fullHP !== false ? .35 : .62, (k.clientHeight - 2 * p) / acuan)); f.width = L + 'px'; var pn = hp ? innerHeight - 54 - 62 - 58 - 2 * p : k.clientHeight - 2 * p; var tg = Math.max(200, pn / s / Math.min(1, z)); s *= z; f.height = tg + 'px'; E.tampak = (k.clientHeight - 2 * p) / s; if (E.doc) { var du = E.doc.documentElement.style, tl = acuan; var sampul = !patokan && TINGGI_HP[L] && E.fullHP === undefined ? UKURAN_LAYAR[L][0] : tl;
    du.setProperty('--lhe', tl + 'px'); du.setProperty('--lh-sampul', sampul + 'px');
    if (du && E.doc.documentElement.classList) {
      E.doc.documentElement.classList.toggle('kanvas-hp', !!TINGGI_HP[L]);
      E.doc.documentElement.classList.toggle('sampul-pendek', !!TINGGI_HP[L] && sampul <= 660);
    }
    if (E.S && E.S.paskan) E.S.paskan();
    du.setProperty('--kole', Math.round(L < 600 ? 480 : Math.max(340, Math.min(480, tl / 1.72))) + 'px'); } if (E.doc) E.doc.body.style.paddingBottom = Math.max(0, tg - E.tampak * Math.max(1, z)) + 'px'; f.transform = 'scale(' + s + ')'; var lb = L * s > k.clientWidth - 2 * p + 1; f.left = lb ? p + 'px' : '50%'; f.marginLeft = lb ? 0 : -L * s / 2 + 'px'; k.classList.toggle('besar', z > 1); var ru = $('.zmr', k); ru.style.cssText = z > 1 ? 'width:' + (L * s + 2 * p) + 'px;height:' + (tg * s + 2 * p) + 'px' : ''; E.skala = s; var zp = $('.zm output'); if (zp) zp.textContent = Math.round(s * 100) + '%'; tandaiAlat(); }
/* menggulir kanvas ke bagian/hiasan, memperhitungkan panel yang menutupi bawah layar HP */
function keKanvas(e, tengah, halus) { if (!e || !E.w) return; var r = e.getBoundingClientRect(), t = E.tampak || E.w.innerHeight, y = tengah ? r.top - Math.max(20, (t - r.height) / 2) : r.top; if (!tengah && r.top >= 0 && r.top < t * .4 && !((E.zoom || 1) > 1)) return; E.w.scrollTo({ top: E.w.scrollY + y, behavior: halus && !((E.zoom || 1) > 1) ? 'smooth' : 'auto' }); if ((E.zoom || 1) > 1) { var k = $('#kv'), q = e.getBoundingClientRect(), s = E.skala; k.scrollLeft = (q.left + q.width / 2) * s - k.clientWidth / 2; k.scrollTop = tengah ? (q.top + q.height / 2) * s - k.clientHeight / 2 : q.top * s; } }
function bg(id) { return E.d.bagian.filter(function (b) { return b.id === (id || E.b); })[0]; }
function hs() { var b = bg(); return b && E.h ? b.hiasan.filter(function (h) { return h.id === E.h; })[0] : null; }
function elBag(id) { return E.doc && E.doc.querySelector('.bag[data-id="' + (id || E.b) + '"]'); }
function elHs(id) { return E.doc && E.doc.querySelector('.hs[data-h="' + (id || E.h) + '"]'); }

/* ---------- riwayat & simpan otomatis */
function catat(kunci) { var t = Date.now(); if (!(kunci && E.kk === kunci && t - E.kt < 900)) { E.undo.push(JSON.stringify(E.d)); if (E.undo.length > 60) E.undo.shift(); E.redo = []; } E.kk = kunci; E.kt = t; }
function berubah() { E.kotor++; tampilMuat(); segarWaktu(); segarAlat(); statusSimpan(); var x = E; clearTimeout(E.tm); E.tm = setTimeout(function () { simpanDesain(x); }, 3000); $('#eu').disabled = !E.undo.length; $('#er').disabled = !E.redo.length; }
function statusSimpan(g) { var s = $('#es'); if (!s || !E) return; s.className = 'st' + (g ? ' salah' : ''); s.textContent = g || (E.jalan ? 'Menyimpan…' : E.kotor ? 'Belum tersimpan' : 'Tersimpan'); $('#eu').disabled = !E.undo.length; $('#er').disabled = !E.redo.length; }
function simpanDesain(x, paksa) {
  if (x.jalan) return x.jalan.then(function (ok) { return ok && x.kotor ? simpanDesain(x, paksa) : ok; }); if (!x.kotor && !paksa) return Promise.resolve(true); if (x.konflik && !paksa) return Promise.resolve(false); clearTimeout(x.tm);
  var n = x.kotor, r = rid(), p = { id: x.id, versi: x.versi, rid: r, rid_lalu: x.gagal || '', desain: Templat.salin(x.d), paksa: paksa ? 1 : 0 }, w = p.desain.tema.warna, jd = U.isi(x.jenis.format_judul || '', x.d.acara).replace(/^[\s&]+|[\s&]+$/g, '') || x.u.judul;
  // Reservasi rasio alami agar jangkar bawah dan titik putar stabil sejak awal.
  if (x.doc && x.doc.querySelectorAll) {
    var rasioFoto = new Map();
    x.doc.querySelectorAll('.hs-u>img').forEach(function (im) {
      var h = im.closest('.hs').__h;
      if (h && im.__rasio) rasioFoto.set(h.aset, im.__rasio);
    });
    p.desain.bagian.forEach(function (b) { (b.hiasan || []).forEach(function (h) {
      if (rasioFoto.has(h.aset)) h.rasioAset = {ref:h.aset,r:rasioFoto.get(h.aset)};
      else if (h.rasioAset && h.rasioAset.ref !== h.aset) delete h.rasioAset;
    }); });
  }
  x.jalan = Data.tulis(x.tpl ? 'template.draf' : 'desain.simpan', p, { diam: true }).then(function (h) { x.jalan = null; x.versi = h.versi; if (h.slug) x.u.slug = h.slug; x.gagal = ''; x.konflik = false; x.kotor = Math.max(0, x.kotor - n); var l = Data.c[Data.k('undangan.list', {})]; if (l) { l.d.forEach(function (u) { if (u.id === x.id) { u.judul = jd; if (h.slug) u.slug = h.slug; u.tanggal_acara = U.tanggalSah(p.desain.acara.tanggal) ? p.desain.acara.tanggal : ''; u.warna = { latar: w.latar, utama: w.utama, aksen: w.aksen, templat: p.desain.tema.templat }; } }); l.h = JSON.stringify(l.d); } if (E === x) { statusSimpan(); if (x.kotor) { clearTimeout(x.tm); x.tm = setTimeout(function () { simpanDesain(x); }, 3000); } } return true; }, function (e) {
    x.jalan = null; if (e.code === 'JARINGAN') x.gagal = r; if (E !== x) { if (e.code !== 'AUTH') toast('Perubahan terakhir belum tersimpan: ' + e.message, 'salah'); return false; }
    if (e.code === 'KONFLIK') { x.konflik = true; statusSimpan('Ada versi lain'); Modal.buka({ judul: 'Diubah di tempat lain', tetap: true, isi: '<p>Desain ini juga sedang diubah di tab atau perangkat lain. Versi mana yang dipakai?</p>', kaki: '<button type="button" class="tb" data-x="lain">Muat versi lain</button><button type="button" class="tb u" data-x="ini">Pakai versi di layar ini</button>', pasang: function (f, m) { f.addEventListener('click', function (y) { var b = y.target.closest('[data-x]'); if (!b) return; m.tutup(true); if (b.dataset.x === 'ini') simpanDesain(x, true); else { x.kotor = 0; Router.tampil(); } }); } }); return false; }
    statusSimpan(e.code === 'JARINGAN' ? 'Gagal, mencoba lagi…' : 'Gagal menyimpan'); if (e.code === 'JARINGAN' || e.code === 'SERVER' || e.code === 'SERVER_BUSY') x.tm = setTimeout(function () { simpanDesain(x); }, 8000); else toast(e.message, 'salah'); return false;
  }); statusSimpan(); return x.jalan;
}
function muatRiwayat(dari, ke) { if (E && E.sn) akhiriSunting(); if (!E || !E[dari].length) return; E[ke].push(JSON.stringify(E.d)); var d = JSON.parse(E[dari].pop()); Object.keys(E.d).forEach(function (k) { delete E.d[k]; }); Object.assign(E.d, d); E.kk = ''; if (!bg()) E.b = E.d.bagian[0].id; if (!hs()) E.h = ''; gambarSemua(); berubah(); }
Aksi.edUndo = function () { muatRiwayat('undo', 'redo'); }; Aksi.edRedo = function () { muatRiwayat('redo', 'undo'); };
function gambarSemua() { bungkusDesain(E.d); ukurKanvas(); if (E.S) { var y = E.w.scrollY; E.S.gambar(); E.w.scrollTo(0, y); } gambarKiri(); gambarKanan(); tandaiKanvas(); $('#ej').textContent = judulEditor(); }
function gambarBagian(id) { bungkusBagian(bg(id)); if (!E.S) return; E.S.gantiBagian(id || E.b); tandaiKanvas(); }

/* ---------- kanvas: pilih, geser, ubah ukuran, putar */
function tandaiKanvas() {
  if (E.sn && (!E.sn.e.isConnected || E.sn.H !== !!E.h || E.sn.H && E.h !== E.sn.id || E.b !== E.sn.b)) akhiriSunting(); if (!E.doc) return; Array.from(E.doc.querySelectorAll('.aktif,.pilih')).forEach(function (e) { e.classList.remove('aktif', 'pilih'); }); Array.from(E.doc.querySelectorAll('.hd,.gbt')).forEach(function (e) { e.remove(); }); var b = elBag(); if (b) b.classList.add('aktif'); (bg() || { hiasan: [] }).hiasan.forEach(function (h) { var e = elHs(h.id); if (e) e.classList.toggle('terkunci', !!h.kunci); });
  var e = E.h && elHs(); if (e && !hs().kunci) { e.classList.add('pilih'); ['a', 'b', 'c', 'd', 'p'].concat(hs().aset === 'teks' ? ['l', 'r'] : hs().kunciRasio ? [] : ['l','r','t','u']).forEach(function (k) { var i = E.doc.createElement('i'); i.className = 'hd ' + k; i.dataset.hd = k; e.appendChild(i); }); }
  saringAdegan(); tandaiBlokKanvas(); tandaiBanyak(); tandaiTertutup(); segarWaktu();
}
function pilihBagian(id, gulir) { batalRol(); E.banyak = false; E.m = null; E.b = id; E.h = ''; E.k = null; tandaiKanvas(); gambarKiri(); gambarKanan(); if (gulir) keKanvas(elBag(), false, true); }
function pilihHiasan(id, bid) { if (bid) E.b = bid; E.h = id; E.k = null; if (!/^(gerak|jalur)$/.test(E.kanan)) E.kanan = tabHias((hs() || {}).aset); tandaiKanvas(); gambarKiri(); gambarKanan(); pakaiRol(); }
function pasangKanvas() {
  var d = E.doc, w = E.w, x = E, jari = {}, g = null; pasangZoom(d, x);
  /* sedang mengetik: peristiwa di dalam tulisan dibiarkan milik peramban; menekan tempat lain menyelesaikan ketikan */
  ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click', 'dblclick', 'contextmenu'].forEach(function (n) { d.addEventListener(n, function (e) { if (E !== x || !x.sn) return; if (diSunting(e) || n !== 'pointerdown') { e.stopImmediatePropagation(); if (n === 'click') e.preventDefault(); if (n === 'pointerdown') { Menu.tutup(); Pop.tutup(); Saran.tutup(); } return; } akhiriSunting(); if (!e.target.isConnected) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); });
  d.addEventListener('click', function (e) { e.preventDefault(); if (E !== x || x.baruGeser) { x.baruGeser = false; return; } if (x.baruTahan && Date.now() - x.baruTahan < 900) { x.baruTahan = 0; return; } var kdn = komDi(e.target.closest('.bag'), e.clientX, e.clientY); if (e.target.closest('.bks')) return ketukBanyak(kenaDi(d, e), E.b, e, true); var a = e.target.closest('.hs'), s = e.target.closest('.bag'), bw = e.target.closest('.bk'), kb = ''; if (bw) a = d.elementsFromPoint(e.clientX, e.clientY).map(function (y) { return y.closest('.hz.dpn .hs'); }).filter(Boolean)[0] || null; if (s && (!a || (a.dataset.h !== E.h && (!a.closest('.dpn') || s.classList.contains('berlapis'))))) kb = blokDi(s, e.clientX, e.clientY); if (kb && a && s.classList.contains('berlapis') && hiasDiDepan(s.dataset.id, a, kb)) kb = ''; if (s && !E.rol && (kb || a || E.banyak || e.shiftKey) && ketukBanyak(kb ? 'k:' + kb : a ? 'h:' + a.dataset.h : '', s.dataset.id, e, false)) return; var kt = kb ? 'k' + kb : a ? 'h' + a.dataset.h : bw ? 'k' + blokKini() : '', dua = kt && x.tk0 && x.tk0.k === kt && Date.now() - x.tk0.w < 340; x.tk0 = { k: kt, w: Date.now() }; if (dua && innerWidth <= 900) { clearTimeout(x.tkT); var gd = hs(); if (gd && a && gd.id === a.dataset.h && gd.aset !== 'teks' && !Bentuk.nama(gd.aset) && !gd.kunci) return Aksi.edGanti(); if (mulaiSunting(e)) return; } if (bw && !a && (!kb || kb === blokKini())) { if (kdn && !teksBlok(blokKini())) bukaDetail(kdn); return sisiUnsur(true); } if (kb) { pilihBlok(kb, s.dataset.id); if (kdn && !teksBlok(kb) && blokKini() === kb && !/^(gerak|jalur)$/.test(E.kanan)) bukaDetail(kdn); return sisiUnsur(); } if (a) { var sm = a.dataset.h === E.h; if (!sm) pilihHiasan(a.dataset.h, s.dataset.id); sisiUnsur(sm); } else if (s) { pilihBagian(s.dataset.id); E.kd = kdn; if (E.kanan === 'gerak') { E.kanan = 'isi'; gambarKanan(); } if (innerWidth > 900 && (E.sisi === 'kn' || E.kiri === 'bagian')) bukaPanel('kn'); } }, true);
  d.addEventListener('dblclick', function (e) { e.preventDefault(); if (E !== x) return; var g = hs(); if (g && g.aset !== 'teks' && !Bentuk.nama(g.aset) && !g.kunci) return Aksi.edGanti(); if (!mulaiSunting(e)) suntingTulisan(); });
  d.addEventListener('contextmenu', function (e) { e.preventDefault(); if (E === x) menuKanan(e); }); d.addEventListener('pointerdown', function () { Menu.tutup(); Pop.tutup(); }, true);
  pasangTahan(d, x);
  d.addEventListener('dragstart', function (e) { e.preventDefault(); });
  d.addEventListener('pointerdown', function (e) {
    if (E === x && banyakMulai(e, x)) return; if (E === x && gerakMulai(e, x)) return; var a = e.target.closest('.hs'), tt = E === x && a && kenaTertutup(e); if (!a || E !== x || e.button) return; x.S.henti3(); if (tt) a = tt.a; else if (a.dataset.h !== E.h) { if (e.pointerType !== 'mouse') return; pilihHiasan(a.dataset.h, a.closest('.bag').dataset.id); a = elHs(); }
    var h = hs(); if (!h || h.kunci) return; jari[e.pointerId] = { x: e.clientX, y: e.clientY }; try { a.setPointerCapture(e.pointerId); } catch (z) { } var n = Object.keys(jari), r = a.getBoundingClientRect(), W = a.closest('.und').clientWidth, S = a.closest('.bag');
    g = { a: a, h: h, W: W, sh: S.clientHeight, x: h.x, y: tinggiDari(a, h, W, S.clientHeight), lebar: h.lebar, rot: h.rot, uk: ((h.ts || {}).uk || 7), cx: r.left + r.width / 2, cy: r.top + r.height / 2, t: tt ? tt.t : e.target.dataset.hd || '', x0: e.clientX, y0: e.clientY, gerak: false, tg: a.offsetHeight }; if (n.length === 2) { var p = jari[n[0]], q = jari[n[1]]; g.dua = { j: Math.hypot(p.x - q.x, p.y - q.y), s: Math.atan2(q.y - p.y, q.x - p.x) }; } e.preventDefault();
  });
  d.addEventListener('pointermove', function (e) {
    if (E === x && (banyakGeser(e) || gerakGeser(e))) return; if (!g || !jari[e.pointerId] || E !== x) return; jari[e.pointerId] = { x: e.clientX, y: e.clientY }; var dx = e.clientX - g.x0, dy = e.clientY - g.y0; if (!g.gerak && !g.dua && Math.hypot(dx, dy) < 3) return; if (!g.gerak) { g.gerak = true; catat(); } var h = g.h, B = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, n = Object.keys(jari);
    var ubahLebar = function (l) { l = h.aset === "teks" ? B(l,4,180) : B(l,1,200); var tb = g.tg * l / g.lebar; h.lebar = bulat(l); if (h.aset === 'teks') { h.ts = h.ts || {}; h.ts.uk = B(bulat(g.uk * l / g.lebar), 1.5, 60); } h.x = bulat(g.x + (g.lebar - l) / 2); g.ky = g.y - (tb - g.tg) / 2 / g.W * 100; };
    g.ky = g.y; if (g.dua && n.length === 2) { var p = jari[n[0]], q = jari[n[1]]; ubahLebar(g.lebar * Math.hypot(p.x - q.x, p.y - q.y) / g.dua.j); h.rot = Math.round(g.rot + (Math.atan2(q.y - p.y, q.x - p.x) - g.dua.s) * 180 / Math.PI); }
    else if (g.t === 'p') { var s = Math.round(Math.atan2(e.clientY - g.cy, e.clientX - g.cx) * 180 / Math.PI + 90); s = ((s + 180) % 360 + 360) % 360 - 180; [0, 45, 90, 135, 180, -45, -90, -135, -180].forEach(function (k) { if (Math.abs(s - k) < 4) s = k; }); h.rot = s; }
    else if (h.aset !== 'teks' && /^[lrtu]$/.test(g.t)) {
      var f = {h:h,x:g.x,y:g.y,l:g.lebar,H:g.tg*100/g.W,r:g.rot};
      tarikSisi(f,g.t,dx*100/g.W,dy*100/g.W,!!h.balik);
      x.S.gayaHiasan(g.a,h); return posisiTertutup();
    }
    else if (g.t === 'l' || g.t === 'r') { lebarTeks(g, dx, dy); x.S.gayaHiasan(g.a, h); return posisiTertutup(); }
    else if (g.t) ubahLebar(g.lebar * Math.hypot(e.clientX - g.cx, e.clientY - g.cy) / Math.max(8, Math.hypot(g.x0 - g.cx, g.y0 - g.cy)));
    else { if (!g.J) g.J = siapJepret(g.a); var j = e.altKey ? { dx: dx, dy: dy } : jepret(g.J, dx, dy, e.pointerType === 'mouse' ? 4 : 6); if (e.altKey) hapusBantu(); h.x = bulat(g.x + j.dx / g.W * 100); g.ky = g.y + j.dy / g.W * 100; }
    h.dasar = 0; h.y = bulat(g.ky); x.S.gayaHiasan(g.a, h); posisiTertutup();
  });
  var lepas = function (e) { if (E === x && (banyakLepas(e, x) || gerakLepas(e, x))) return; if (!jari[e.pointerId]) return; delete jari[e.pointerId]; if (!g) return; if (Object.keys(jari).length) { var k = Object.keys(jari)[0]; g.dua = null; g.x0 = jari[k].x; g.y0 = jari[k].y; g.x = g.h.x; g.y = g.h.dasar ? g.y : g.h.y; g.lebar = g.h.lebar; g.rot = g.h.rot; g.tg = g.a.offsetHeight; g.J = null; return; } hapusBantu(); if (g.gerak) { jangkar(g.a, g.h, g.W, g.sh); x.S.gayaHiasan(g.a, g.h); tandaiTertutup(); x.baruGeser = e.pointerType === 'mouse'; setTimeout(function () { x.baruGeser = false; }, 60); berubah(); gambarKanan(); } g = null; };
  d.addEventListener('pointerup', lepas); d.addEventListener('pointercancel', lepas);
  d.addEventListener('keydown', kunciEditor);
}
// Perpindahan dalam koordinat lokal, bukan bounding box sesudah diputar.
// f.H dan f.l dalam satuan persen lebar kanvas. Sisi berlawanan tetap pada titiknya.
function tarikSisi(f,sisi,dx,dy,balik) {
  var h=f.h, rad=(+f.r||0)*Math.PI/180, c=Math.cos(rad), s=Math.sin(rad);
  if (!f.H || !f.l || h.kunciRasio) return;
  var ix=(sisi==='l'?-1:sisi==='r'?1:0)*(balik?-1:1), iy=sisi==='t'?-1:sisi==='u'?1:0;
  var w=ix ? bulat(Math.max(1,f.H/20, Math.min(200,f.H*50,f.l+ix*(dx*c+dy*s)))) : f.l;
  var t=iy ? Math.max(1,w*.02,Math.min(w*20,900,f.H+iy*(dy*c-dx*s))) : f.H;
  var dw=w-f.l, dh=t-f.H;
  h.lebar=w;
  var rasio=+(t*100/w).toFixed(4);
  if (Bentuk.nama(h.aset) && (ALAT==='hp' || !h.__bk)) {
    h.bt=h.bt||{}; h.bt.t=rasio;
  } else h.rentang=rasio;
  h.x=bulat(f.x+(c*ix*dw-s*iy*dh-dw)/2);
  h.y=bulat(f.y+((f.dasar?-1:1)*(s*ix*dw+c*iy*dh)-dh)/2);
  if (!f.dasar) h.dasar=0;
}
function panelRasio(h) {
  return K.cek('Kunci rasio saat ditarik','H.kunciRasio')+
    '<p class="kcl redup">Tarik sisi untuk mengubah lebar atau tinggi. Tarik sudut untuk menjaga perbandingan.</p>';
}
/* gagang samping kotak teks: hanya lebar kotak yang berubah, huruf tetap, sisi seberangnya diam (juga saat kotaknya miring) */
function lebarTeks(g, dx, dy) {
  var h = g.h, r = g.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), k = g.t === 'r' ? 1 : -1, l = Math.max(4, Math.min(180, g.lebar + k * (dx * c + dy * s) / g.W * 100)); if (Math.abs(l - 100) < .8 && !g.rot) l = 100; h.dasar = 0; h.lebar = bulat(l); h.x = g.x; h.y = g.y; E.S.gayaHiasan(g.a, h);
  var w0 = g.lebar / 100 * g.W, w1 = h.lebar / 100 * g.W, t1 = g.a.offsetHeight, a = -k * w0 / 2, b = -g.tg / 2, a1 = -k * w1 / 2, b1 = -t1 / 2, px = g.x / 100 * g.W + w0 / 2 + a * c - b * s, py = g.y / 100 * g.W + g.tg / 2 + a * s + b * c; h.x = bulat((px - (a1 * c - b1 * s) - w1 / 2) / g.W * 100); h.y = bulat((py - (a1 * s + b1 * c) - t1 / 2) / g.W * 100);
}
/* 80 setelah backend v2.8.0 terpasang; backend lama hanya menyimpan 40, jadi batasnya ikut server */
function maksHias() { return Sesi.boot && Sesi.boot.batas_hiasan || 40; }
function bulat(v) { return Math.round(v * 100) / 100; }
/* posisi disimpan sebagai % lebar; hiasan di paruh bawah dijangkarkan ke tepi bawah agar tetap pas di HP yang lebih tinggi */
function tinggiDari(a, h, W, H) { return h.dasar ? (H - a.offsetHeight) / W * 100 - (h.y - 50) : h.y; }
function jangkar(a, h, W, H) { var t = h.y / 100 * W, bw = H - t - a.offsetHeight; if (ALAT === 'hp' && h.patokHP === 'atas') return;
  if ((ALAT === 'hp' && h.patokHP === 'bawah') || bw < t) { h.dasar = 1; h.y = bulat(bw / W * 100 + 50); } }
function kunciEditor(e) {
  if (!E || Modal.ada() || $('.pra')) return; if (!$('.st3') && kunciZoom(e)) return; var t = e.target, ketik = t.closest && t.closest('input,textarea,select,[contenteditable=true]'); if (E.sn && !Modal.ada() && !Pop.el && kunciSunting(e, ketik)) return; if (!ketik && kunciBanyak(e)) return; if ((e.ctrlKey || e.metaKey) && !e.altKey) { var k = e.key.toLowerCase(); if (k === 's') { e.preventDefault(); return simpanDesain(E); } if (!ketik && k === 'z') { e.preventDefault(); return e.shiftKey ? Aksi.edRedo() : Aksi.edUndo(); } if (!ketik && k === 'y') { e.preventDefault(); return Aksi.edRedo(); } if (!ketik && k === 'd' && E.h) { e.preventDefault(); return Aksi.hsDuplikat(); } if (!ketik && !e.shiftKey && (k === 'c' || k === 'x') && unsur() && !String(getSelection())) { e.preventDefault(); return k === 'c' ? Aksi.edSalin() : Aksi.edPotong(); } if (!ketik && !e.shiftKey && k === 'v' && KLIP) { e.preventDefault(); return Aksi.edTempel(); } return; } if (e.key === 'Escape' && E.rol) return batalRol(); if (e.key === 'Enter' && !ketik && !(t.closest && t.closest('button,a')) && (E.h || blokKini()) && mulaiSunting()) return e.preventDefault();
  if (!ketik && blokKini() && !modeJalur() && !(t.closest && t.closest('button,a') && t.ownerDocument === document)) { var ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (ar) { e.preventDefault(); catat('panah'); var ob = buatBlok(), lk = e.shiftKey ? 5 : .5; ob.x = bulat((ob.x || 0) + ar[0] * lk); ob.y = bulat((ob.y || 0) + ar[1] * lk); E.S.gayaBlok(elBlok(), ob); posisiBk(); return berubah(); } if (e.key === 'Escape') return pilihBagian(E.b); }
  if (ketik || !hs() || (t.closest && t.closest('button,a') && t.ownerDocument === document && !/^(Delete|Backspace)$/.test(e.key))) return; var h = hs(), g = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (g && !h.kunci) { e.preventDefault(); catat('panah'); var s = e.shiftKey ? 5 : .5; h.x = bulat(h.x + g[0] * s); h.y = bulat(h.y + g[1] * s * (h.dasar ? -1 : 1)); E.S.gayaHiasan(elHs(), h); berubah(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); Aksi.hsHapus(); } else if (e.key === 'Escape') pilihBagian(E.b);
}
document.addEventListener('keydown', kunciEditor);

/* ---------- panel */
/* satu panel: 'kr' = alat dari menu utama, 'kn' = pengaturan bagian/unsur yang dipilih. Di HP panel naik dari bawah. */
function bukaPanel(s, diam) {
  E.sisi = s; var c = E.ed.classList, hp = innerWidth <= 900; c.toggle('kr', s === 'kr'); c.toggle('kn', s === 'kn'); if (hp && !diam) { if (E.gw) Aksi.gwTutup(); c.add('buka'); } tandaiMenu(); if (!hp || diam) return;
  var y = E; setTimeout(function () { if (E === y && elBag() && s === 'kn') keKanvas(elHs() || elBlok() || elBag(), !!(elHs() || elBlok()), true); }, 240);
}
/* sesudah unsur diketuk: di laptop panel langsung menyesuaikan; di HP cukup bilah alat, ketuk sekali lagi untuk membuka panel */
function sisiUnsur(lagi) { var x = E, h = hs(); clearTimeout(x.tkT); if (lagi && innerWidth <= 900 && !x.ed.classList.contains('buka') && (h ? h.aset === 'teks' && !h.kunci : isianBlok(bg(), blokKini()))) { x.tkT = setTimeout(function () { if (E === x && !x.sn && (x.h || x.k)) bukaPanel('kn'); }, 345); return; } if (innerWidth > 900 || lagi || E.ed.classList.contains('buka')) bukaPanel('kn'); }
function tandaiMenu() { if (!E || !E.ed) return; var c = E.ed.classList, u = E.h || blokKini() || banyak(), a = innerWidth <= 900 && !c.contains('buka') ? '' : c.contains('kn') ? (u ? '' : E.kanan === 'gaya' ? 'latar' : 'bagian') : E.kiri === 'lapis' ? 'hiasan' : E.kiri === 'muat' ? 'tema' : E.kiri; tampilMuat(); $$('.rel button').forEach(function (b) { var on = b.dataset.t === a; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
Aksi.edRel = function (b) {
  var t = b.dataset.t; if (innerWidth <= 900 && b.classList.contains('on')) return Aksi.edLipat();
  if (t === 'latar') { if (E.h || E.k) pilihBagian(E.b); E.kanan = 'gaya'; gambarKanan(); return bukaPanel('kn'); }
  E.kiri = t; gambarKiri(); bukaPanel('kr');
};
Aksi.edLipat = function () { E.ed.classList.remove('buka'); tandaiMenu(); };
Aksi.edKeDaftar = function () { E.kiri = 'bagian'; gambarKiri(); bukaPanel('kr'); };
Aksi.edKanan = function (b) { E.kanan = b.dataset.t; gambarKanan(); tandaiMenu(); };

/* pembuat isian. p = alamat nilai: B=bagian, H=hiasan, D=desain */
function lihat(p) { if (diblok(p)) return lihatRuas(p); var a = p.split('.'), o = a[0] === 'T' ? nilaiBlok() : { B: bg(), H: hs(), D: E.d }[a[0]]; for (var i = 1; i < a.length && o !== undefined && o !== null; i++) o = o[a[i]]; return o; }
function tulis(p, v) { if (diblok(p)) return tulisRuas(p, v); if (GAYA_RUAS[p]) ratakanRuas(p); var a = p.split('.'), o = a[0] === 'T' ? buatBlok() : { B: bg(), H: hs(), D: E.d }[a[0]]; for (var i = 1; i < a.length - 1; i++) { if (o[a[i]] === null || typeof o[a[i]] !== 'object') o[a[i]] = {}; o = o[a[i]]; } if (v === undefined && o.__bk && Object.getOwnPropertyDescriptor(o, a[a.length - 1]) && Object.getOwnPropertyDescriptor(o, a[a.length - 1]).get) o[a[a.length - 1]] = undefined; else if (v === undefined) delete o[a[a.length - 1]]; else o[a[a.length - 1]] = v; }
var K = {
  n: 0, is: function (l, isi, id, b) { return '<div class="is">' + (id ? '<label for="' + id + '">' : '<span class="lb">') + esc(l) + (id ? '</label>' : '</span>') + isi + (b ? '<small>' + esc(b) + '</small>' : '') + '</div>'; },
  teks: function (l, p, o) { o = o || {}; if (!o.t && /^(H\.tk$|B\.isi\.|D\.tema\.muat\.teks$)/.test(p)) return this.is(l, isianKetik(p, { area: o.area, ph: o.ph, label: l }), '', o.b); var id = 'k' + ++this.n, v = lihat(p); return this.is(l, o.area ? '<textarea id="' + id + '" data-p="' + p + '" rows="' + o.area + '" maxlength="3000">' + esc(v) + '</textarea>' : '<input id="' + id + '" data-p="' + p + '" type="' + (o.t || 'text') + '" value="' + esc(v) + '" maxlength="500"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + ' autocomplete="off">', id, o.b); },
  geser: function (l, p, a, b, s, d, sat) { var id = 'k' + ++this.n, v = lihat(p); if (v === undefined || v === null || v === '') v = d; return this.is(l + (sat ? ' (' + sat + ')' : ''), '<div class="gsr"><input id="' + id + '" type="range" data-p="' + p + '" data-n="1" min="' + a + '" max="' + b + '" step="' + s + '" value="' + v + '"><input type="number" data-p="' + p + '" data-n="1" min="' + a + '" max="' + b + '" step="' + s + '" value="' + v + '" aria-label="' + esc(l) + '"></div>', id); },
  pil: function (l, p, op, d) { var v = lihat(p); if (v === undefined || v === null) v = d === undefined ? '' : d; return this.is(l, '<div class="cps" role="radiogroup" aria-label="' + esc(l) + '">' + op.map(function (x) { var on = String(x[0]) === String(v); return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="edPil" data-p="' + p + '" data-v="' + esc(x[0]) + '"' + (typeof x[0] === 'number' ? ' data-n="1"' : '') + '>' + esc(x[1]) + '</button>'; }).join('') + '</div>'); },
  warna: function (l, p, d, kosong) { var id = 'k' + ++this.n, v = lihat(p); return this.is(l, '<div class="wrn"><input type="color" data-p="' + p + '" value="' + esc(warnaAman(v, d)) + '" aria-label="' + esc(l) + '"><input id="' + id + '" type="text" data-p="' + p + '" data-w="1" value="' + esc(v || '') + '" placeholder="' + esc(kosong ? 'Ikut tema' : d) + '" maxlength="7">' + (kosong && v ? '<button type="button" class="tb k i t" data-a="edHapusNilai" data-p="' + p + '" aria-label="Kembali ke tema">' + ik('tutup') + '</button>' : '') + '</div>', id); },
  cek: function (l, p, d) { var v = lihat(p); return '<label class="cek"><input type="checkbox" data-p="' + p + '"' + ((v === undefined ? d : v) ? ' checked' : '') + '> ' + esc(l) + '</label>'; },
  font: function (l, p, kosong) { var v = lihat(p); return this.is(l, '<button type="button" class="fnt" data-a="edFont" data-p="' + p + '" data-k="' + (kosong ? 1 : '') + '"><span' + (v ? ' data-font="' + esc(v) + '"' : '') + '>' + esc(namaFont(v) || 'Ikut tema') + '</span>' + ik('kanan') + '</button>'); },
  foto: function (l, p) { var v = lihat(p) || '', m = /^acara:(\w+)$/.exec(v), r = m ? E.d.acara[m[1]] : v; return this.is(l, '<div class="fto">' + (Media.urai(r) ? '<div><img alt="" data-ref="' + esc(r) + '"><button type="button" class="x" data-a="edFotoHapus" data-p="' + p + '" aria-label="Hapus foto">' + ik('tutup') + '</button></div>' : '') + '<button type="button" class="tm" data-a="edFoto" data-p="' + p + '">' + ik('tambah') + (Media.urai(r) ? 'Ganti' : 'Pilih') + '</button></div>' + (m ? '<small>Dari Data: ' + esc(labelIsian(m[1])) + '</small>' : '')); }
};
function labelIsian(k) { var s = E.jenis.skema.filter(function (x) { return x.k === k; })[0]; return s ? s.label : k; }
function namaFont(v) { var u = Media.urai(v); if (!u) return v; var a = (Data.ada('aset.list', {}) || []).filter(function (x) { return x.ref === v; })[0]; return a ? a.nama : 'Font unggahan'; }
function aset(j) { return (Data.ada('aset.list', {}) || []).filter(function (a) { return j.indexOf(a.jenis) > -1; }); }

function gambarKiri() {
  var e = $('#ek'); if (!e) return; var y = E.kiriT === E.kiri ? e.scrollTop : 0, h = ''; E.kiriT = E.kiri;
  if (E.kiri === 'bagian') h = judulPanel('Halaman', 'Ketuk halaman untuk mengubahnya. Tarik untuk memindahkan.') + '<div class="tumpuk" style="gap:7px" id="lb">' + E.d.bagian.map(function (b, i) { var D = Templat.DEF[b.tipe]; return '<div class="bgn ' + (b.id === E.b ? 'on ' : '') + (b.sembunyi ? 'mati' : '') + '" data-id="' + b.id + '">' + (b.tipe === 'sampul' ? '<span class="pg" style="visibility:hidden">' + ik('geser') + '</span>' : '<span class="pg" data-pegang title="Geser untuk memindahkan">' + ik('geser') + '</span>') + '<button class="nm" data-a="edBagian" data-id="' + b.id + '">' + ik(D.ikon) + '<span class="potong">' + D.label + '</span></button>' + (b.tipe === 'sampul' ? '' : '<button class="kc" data-a="edSembunyi" data-id="' + b.id + '" aria-label="' + (b.sembunyi ? 'Tampilkan ' : 'Sembunyikan ') + D.label + '">' + ik(b.sembunyi ? 'mati' : 'mata') + '</button><button class="kc" data-a="edMenuBagian" data-id="' + b.id + '" aria-label="Menu ' + D.label + '">' + ik('titik') + '</button>') + '</div>'; }).join('') + '</div><button class="tb" data-a="edTambahBagian">' + ik('tambah') + 'Tambah Halaman</button>';
  if (E.kiri === 'ganti') h = panelGanti(); if (E.kiri === 'muat') h = panelMuat();
  if (E.kiri === 'teks') h = panelTambahTeks(); if (E.kiri === 'lapis') h = panelLapisan();
  if (E.kiri === 'foto') h = panelFotoAnda();
  if (E.kiri === 'hiasan') { var b = bg(), kel = kelompokElemen(), K0 = kel[E.kel] || E.kel === 'Bentuk' ? E.kel : 'Semua', ada = function (g) { return K0 === 'Semua' || K0 === g; }; h = judulPanel('Elemen', keBagian()) + '<button type="button" class="tb" data-a="edLapisan">' + ik('lapis') + 'Lapisan (' + b.hiasan.length + ')</button>' + (Sesi.admin() ? '<button type="button" class="tb" data-a="edKoleksi">' + ik('unggah') + 'Tambah untuk semua pengguna</button>' : '') + chipElemen(['Semua', 'Bentuk'].concat(Object.keys(kel)), K0, 'data-a="edKel"') + (ada('Bentuk') ? '<h3>Bentuk</h3>' + kisiElemen(Object.keys(Bentuk.daftar).map(function (k) { return { r: 'btk:' + k, n: Bentuk.daftar[k].label, h: Bentuk.ikon(k) }; }), 'data-a="edHias"') : '') + Object.keys(kel).filter(ada).map(function (g) { return '<h3>' + esc(g) + '</h3>' + kisiElemen(kel[g], 'data-a="edHias"'); }).join(''); }
  if (E.kiri === 'data') h = judulPanel('Data acara', 'Isi sekali, semua tulisan ikut terisi.') + E.jenis.skema.map(function (s) { var p = 'D.acara.' + s.k, l = s.label + (s.wajib ? ' *' : ''); return s.tipe === 'foto' ? K.foto(l, p) : K.teks(l, p, { area: s.tipe === 'paragraf' ? 3 : 0, t: { tanggal: 'date', jam: 'time', tautan: 'url' }[s.tipe] }); }).join('') + K.pil('Zona waktu', 'D.acara.zona', [['WIB', 'WIB'], ['WITA', 'WITA'], ['WIT', 'WIT']], 'WITA') + '<p class="kcl redup">* wajib</p>';
  if (E.kiri === 'tema') h = judulPanel('Desain') + panelProporsiHP() + '<h3>Gaya template</h3><div class="gyt">' + templatBawaan().map(function (t) { return '<button type="button" data-a="edGayaTemplat" data-k="' + t.bawaan + '">' + gambarTemplat(t) + '<span>' + esc(t.nama) + '</span></button>'; }).join('') + '</div><h3>Paduan warna</h3><div class="plt">' + PALET.map(function (x, i) { return '<button type="button" data-a="edPalet" data-i="' + i + '" title="' + x[0] + '" aria-label="Paduan warna ' + x[0] + '">' + [1, 2, 3].map(function (n) { return '<i style="background:' + x[n] + '"></i>'; }).join('') + '</button>'; }).join('') + '</div><h3>Paduan font</h3><div class="fnt-l">' + PADUAN.map(function (x, i) { return '<button type="button" data-a="edPaduan" data-i="' + i + '" data-font="' + x[1] + '">Raka & Nadia<small>' + x[0] + '</small></button>'; }).join('') + '</div>' + K.pil('Animasi pembuka', 'D.tema.buka', Undangan2().BUKA, 'pudar') + '<button type="button" class="fnt" data-a="edMuat"><span style="font-size:15px"><b>Layar loading:</b> ' + ((E.d.tema.muat || {}).on ? 'Buatan sendiri' : 'Bawaan') + '</span>' + ik('kanan') + '</button>' + lanjut('Atur sendiri', '<h3>Warna</h3>' + [['latar', 'Latar'], ['utama', 'Judul & tombol'], ['teks', 'Teks'], ['aksen', 'Aksen'], ['kartu', 'Kartu']].map(function (x) { return K.warna(x[1], 'D.tema.warna.' + x[0], '#888888'); }).join('') + kontras() + '<h3>Font</h3>' + K.font('Judul', 'D.tema.font.judul') + K.font('Isi', 'D.tema.font.isi') + K.font('Tulisan tangan', 'D.tema.font.tulis') + '<h3>Efek</h3>' + K.pil('Bentuk tombol & kartu', 'D.tema.bentuk', [['lembut', 'Membulat'], ['garis', 'Sedang'], ['kertas', 'Kertas'], ['mewah', 'Tegas']], 'lembut') + K.pil('Partikel', 'D.tema.partikel', Undangan2().PARTIKEL, '') + K.cek('Gulir pas per bagian', 'D.tema.magnet', 1) + '<h3>Animasi semua halaman</h3>' + animasiHtml('D.tema.anim'));
  if (E.kiri === 'musik') { var m = E.d.musik || {}, L = [['', 'Tanpa musik', ''], ['bawaan:pagi', 'Piano Pagi', 'Bawaan'], ['bawaan:senja', 'Kotak Musik Senja', 'Bawaan'], ['bawaan:malam', 'Petikan Malam', 'Bawaan']].concat(aset(['MUSIK']).map(function (a) { return [a.ref, a.nama, a.platform ? 'Bersama' : 'Milik Anda']; })); h = judulPanel('Musik', 'Mulai saat undangan dibuka.') + '<div>' + L.map(function (x) { return '<div class="lagu">' + (x[0] ? '<button class="tb k i" data-a="putarLagu" data-r="' + esc(x[0]) + '" aria-label="Dengarkan ' + esc(x[1]) + '">' + ik('main') + '</button>' : '<span style="width:36px"></span>') + '<div style="flex:1;min-width:0"><b class="potong" style="display:block">' + esc(x[1]) + '</b><span class="kcl redup">' + x[2] + '</span></div><button class="tb k ' + ((m.aset || '') === x[0] ? 'u' : '') + '" data-a="edMusik" data-r="' + esc(x[0]) + '">' + ((m.aset || '') === x[0] ? 'Dipakai' : 'Pakai') + '</button></div>'; }).join('') + '</div><button class="tb" data-a="edUnggahMusik">' + ik('unggah') + 'Unggah MP3</button>' + (m.aset ? K.geser('Mulai dari detik ke', 'D.musik.mulai', 0, 300, 1, 0) + K.geser('Volume', 'D.musik.volume', .1, 1, .05, .6) : ''); }
  var sama = E.kiriB === E.kiri, bk = sama ? $$('details[open][data-it]', e).map(function (d) { return d.dataset.it; }) : []; E.kiriB = E.kiri; e.innerHTML = h; if (sama && E.kiri === 'ganti') $$('details.gth', e).forEach(function (d) { d.open = false; }); bk.forEach(function (k) { var d = $('details[data-it="' + k + '"]', e); if (d) d.open = true; }); pasangIsian(e); if (E.kiri === 'ganti') pasangGantiTeks(e); e.scrollTop = y; isiMedia(e); if (E.kiri === 'bagian') pasangUrut($('#lb')); if (E.kiri === 'lapis') pasangLapis($('#lp')); tandaiMenu();
}
function Undangan2() { return E.w && E.w.Undangan ? E.w.Undangan : { BUKA: [['amplop', 'Amplop terbuka'], ['tirai', 'Tirai terbelah'], ['pintu', 'Pintu terbuka'], ['segel', 'Segel pecah'], ['pudar', 'Memudar']], PARTIKEL: [['', 'Tanpa'], ['kelopak', 'Kelopak jatuh'], ['bintang', 'Kilau bintang'], ['kunang', 'Kunang-kunang'], ['salju', 'Salju'], ['daun', 'Daun jatuh']], MASUK: [], TEKS: [], ULANG: [], GULIR: [] }; }
function rasio(a, b) { var L = function (h) { return [1, 3, 5].map(function (i) { var c = parseInt(h.substr(i, 2), 16) / 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }).reduce(function (s, c, i) { return s + c * [.2126, .7152, .0722][i]; }, 0); }, x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function kontras() { var w = E.d.tema.warna, l = []; if (rasio(warnaAman(w.teks, '#444444'), warnaAman(w.latar, '#ffffff')) < 4.5) l.push('Teks sulit dibaca di atas latar.'); if (rasio(warnaAman(w.utama, '#444444'), warnaAman(w.latar, '#ffffff')) < 3) l.push('Judul kurang kontras dengan latar.'); return '<div id="ktr">' + (l.length ? '<p class="catatan kuning">' + l.join(' ') + '</p>' : '') + '</div>'; }
function animasiHtml(p) { var u = Undangan2(), t = p[0] === 'B' ? [['ikut', 'Ikut tema']] : []; var a = K.pil('Foto', p + '.foto', t.concat(u.MASUK), p[0] === 'B' ? 'ikut' : 'naik') + K.pil('Judul', p + '.teks', t.concat(u.TEKS), p[0] === 'B' ? 'ikut' : 'pudar'), d = E.d.tema.anim || {}; return a + K.geser('Durasi', p + '.d', .3, 4, .1, d.d || 1, 'detik') + K.geser('Kekuatan', p + '.kuat', .2, 2, .1, d.kuat || 1) + K.cek('Ulangi setiap kali terlihat', p + '.ulang', d.ulang) + '<button type="button" class="tb k" data-a="edPutar">' + ik('main') + 'Putar</button>'; }
/* tab pertama panel kanan sesuai jenis hiasan */
function tabHias(a) { return a === 'teks' ? 'teks' : Bentuk.nama(a) ? 'bentuk' : 'posisi'; }
function gbrHias(a, w) { if (a === 'teks') return ik('huruf'); if (Bentuk.nama(a)) return Bentuk.ikon(Bentuk.nama(a)); var q = /^orn:([a-z-]+)$/.exec(a || ''); return q ? Ornamen.svg(q[1], w).replace('<svg', '<svg style="max-width:30px;max-height:30px"') : Media.urai(a) && Media.urai(a).f !== 'json' ? '<img alt="" style="max-width:30px;max-height:30px" data-ref="' + esc(a) + '">' : ik('bunga'); }
function namaHias(a, h) { if (h && h.slot) return h.slot; if (a === 'teks') { var tx = h && U.isi(h.tk || '', Object.assign({ tamu: 'Nama tamu' }, St3 && St3.acara || E.d.acara), {}).trim(); return tx ? '“' + tx.slice(0, 24) + '”' : 'Teks'; } if (Bentuk.nama(a)) return Bentuk.daftar[Bentuk.nama(a)].label; var q = /^orn:([a-z-]+)$/.exec(a || ''); if (q) return Ornamen.daftar[q[1]] ? Ornamen.daftar[q[1]].label : 'Hiasan'; var x = (Data.ada('aset.list', {}) || []).filter(function (y) { return y.ref === a; })[0]; return x ? x.nama : 'Gambar'; }

/* pilihan di dalam satu tab */
function subTab(L, t) { return '<div class="sub-t" role="group">' + L.map(function (x) { return '<button type="button" data-a="edKanan" data-t="' + x[0] + '" class="' + (x[0] === t ? 'on' : '') + '" aria-pressed="' + (x[0] === t) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
/* jalan pintas di tab Isi: semua yang bisa diubah dari satu halaman */
function pintas(b) {
  var V = Templat.DEF[b.tipe].varian, t = function (i, n, k, a) { return '<button type="button" ' + a + '>' + ik(i) + '<b>' + n + '</b>' + (k ? '<small class="potong">' + esc(k) + '</small>' : '') + '</button>'; }, l = b.latar || {}, m = V.filter(function (v) { return v[0] === b.varian; })[0] || V[0];
  return '<div class="pnt-g">' + (E.S && V.length > 1 ? t('kotak', 'Model', m[1], 'data-a="edModel"') : '') + t('layar', 'Latar', { warna: 'Warna', gradasi: 'Gradasi', gambar: 'Gambar', slide: 'Slideshow', video: 'Video' }[l.jenis] || (punyaFotoLatar(b) ? 'Foto' : 'Ikut tema'), 'data-a="edKanan" data-t="gaya"') + t('bunga', 'Animasi', b.tipe === 'sampul' ? 'Cara terbuka' : 'Gerakan', 'data-a="edKanan" data-t="gerak"') + t('jam', 'Garis waktu', 'Urutan masuk', 'data-a="gwBuka"') + t('lapis', 'Lapisan', 'Depan belakang', 'data-a="edLapisan"') + t('tambah', 'Tambah', 'Gambar, teks', 'data-a="edTambahUnsur"') + '</div>';
}
Aksi.edTambahUnsur = function () { E.kiri = 'hiasan'; gambarKiri(); bukaPanel('kr'); };
function panelLatarTetap(b) {
  var l = E.d.latarTetap || {}, m = l.mode, p = 'D.latarTetap.';
  var s = K.pil('Latar setelah sampul',p+'mode',[
    ['','Per halaman'],['gambar','Gambar tetap'],['jalan','Berjalan ke kiri'],
    ['slide','Slideshow ke kiri'],['video','Video tetap']
  ],'');
  if (!m) return s;
  s += '<p class="kcl redup">Satu latar untuk semua halaman isi. Pilih Per halaman untuk memulihkan latar lama. Sampul tetap terpisah.</p>';
  if (m === 'video') {
    s += K.is('Video berulang tanpa suara','<button type="button" class="tb k" data-a="edVideo" data-tetap="1">'+ik('video')+(l.video?'Ganti video':'Pilih video')+'</button>', '', 'MP4 atau WebM hingga 3 MB.');
    s += K.foto('Gambar pengganti video',p+'poster');
    if (!l.poster) s += '<p class="kcl redup">Pilih gambar pengganti agar latar terlihat saat mode hemat data aktif.</p>';
  } else if (m === 'slide') {
    s += isianBagian({k:'foto',label:'Foto slideshow',t:'fotoBanyak',maks:10},p+'foto') +
      K.geser('Lama tiap foto',p+'sd',2,20,.5,5,'detik');
    if ((l.foto || []).length < 2) s += '<p class="kcl redup">Pilih minimal dua foto agar slide bergerak.</p>';
  } else {
    s += K.foto('Gambar bersama',p+'gambar');
    s += m === 'jalan' ? K.geser('Waktu satu putaran',p+'d',4,120,1,40,'detik') :
      K.geser('Geser atas – bawah',p+'posisi',0,100,1,50,'%');
  }
  return s + K.geser('Gelapkan latar bersama',p+'gelap',0,90,1,38,'%') +
    K.cek('Gulir pas per bagian','D.tema.magnet',1) +
    '<p class="kcl redup">Matikan untuk menggulir bebas. Pilih elemen → Animasi → Mengikuti guliran. Atur transparansi di Opasitas.</p>' +
    (b.tipe === 'sampul' ? '<h3>Latar sampul</h3>' : '<h3>Latar per halaman</h3><p class="kcl redup">Setelan berikut berlaku saat latar bersama tidak dipakai.</p>');
}
function gambarKanan() {
  var r = $('#ekh'); if (!r) return; var lama = $('.ep-isi', r), kn = E.h || E.b, y = lama && E.knT === E.kanan + kn ? lama.scrollTop : 0, buka = $$('details[open][data-it]', r).map(function (d) { return d.dataset.it; }); E.knT = E.kanan + kn; var b = bg(), h = hs(), s = ''; if (!b) return; var D = Templat.DEF[b.tipe];
  if (h) {
    var teks = h.aset === 'teks', tb = E.kanan === 'gerak' ? 'gerak' : E.kanan === 'jalur' ? 'jalur' : E.kanan === 'foto' && adaFoto() ? 'foto' : E.kanan !== 'posisi' ? tabHias(h.aset) : 'posisi', wr = /^orn:/.test(h.aset) ? (Ornamen.daftar[h.aset.slice(4)] || { warna: [] }).warna : [];
    s = kepalaPanel(esc(namaHias(h.aset, h)) + '<button type="button" class="nmi" data-a="hsNama" data-id="' + h.id + '" aria-label="Ubah nama" title="Ubah nama">' + ik('edit') + '</button>') + '<div class="ep-tab">' + (teks ? [['teks', 'Teks']] : Bentuk.nama(h.aset) ? [['bentuk', 'Bentuk']] : []).concat(adaFoto() ? [['foto', 'Filter']] : [], [['posisi', 'Posisi'], ['gerak', 'Animasi']]).map(function (t) { return '<button data-a="edKanan" data-t="' + t[0] + '" class="' + (t[0] === tb || (t[0] === 'gerak' && tb === 'jalur') ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div class="ep-isi">' + (/^(gerak|jalur)$/.test(tb) ? subTab([['gerak', 'Masuk & gerak'], ['jalur', 'Jalur bebas']], tb) : '');
    if (tb === 'teks') s += panelTeks(h); else if (tb === 'foto') s += panelFilter('H'); else if (tb === 'bentuk') s += panelBentuk(h); else if (tb === 'jalur') s += panelGerak('H', h);
    else if (tb === 'posisi') s += tombolAlat() + tombolRata() + tombolLapis() + (ALAT === 'hp' ? K.pil('Patokan vertikal HP', 'H.patokHP', [['','Otomatis'],['atas','Atas'],['bawah','Bawah']], '') + '<p class="redup">Pilih Atas agar jarak gambar dari atas tetap saat layar memanjang.</p>' : '') + '<div class="ubn">' + [['balik', 'Balik', 'hsBalik'], ['salin', 'Duplikat', 'hsDuplikat'], h.kunci ? ['kunci', 'Buka kunci', 'hsKunci', 'on'] : ['kunci2', 'Kunci', 'hsKunci'], ['hapus', 'Hapus', 'hsHapus', 'bahaya']].map(function (x) { return '<button type="button" data-a="' + x[2] + '" data-id="' + h.id + '" class="' + (x[3] || '') + '">' + ik(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>' + K.geser(teks ? 'Lebar kotak' : 'Ukuran', 'H.lebar', teks ? 4 : 1, teks ? 180 : 200, 1, 30) + (teks ? '' : panelRasio(h)) + K.geser('Putar', 'H.rot', -180, 180, 1, 0, '°') + K.geser('Opasitas', 'H.op', 0, 100, 1, 100, '%') + ((b.kam || {}).on ? K.geser('Kedalaman 3D', 'H.z', -100, 100, 5, h.depan ? 40 : -40) : '') + K.pil('Terhadap tulisan', 'H.depan', [[0, 'Di belakang'], [1, 'Di depan']], 0) + wr.map(function (w, i) { return K.warna('Warna ' + (i + 1), 'H.warna.' + i, w, true); }).join('') + lanjut('Posisi tepat', K.geser('Kiri – kanan', 'H.x', -80, 120, .5, 0) + K.geser(h.dasar ? 'Jarak dari bawah' : 'Jarak dari atas', 'H.y', h.dasar ? -30 : -80, 400, .5, 0));
    else { var u = Undangan2(); s += (b.tipe === 'sampul' ? panelPeran(h) : '') + '<h3>Animasi saat muncul</h3>' + K.pil('Gerakan', 'H.masuk.p', u.MASUK.concat(teks ? MASUK_TEKS : []), '') + K.geser('Durasi', 'H.masuk.d', .2, 6, .1, 1, 'detik') + '<button type="button" class="tb k" data-a="edCoba">' + ik('main') + 'Coba animasinya</button><button type="button" class="tb k" data-a="gwBuka">' + ik('jam') + 'Atur urutan di garis waktu</button><h3>Gerakan terus-menerus</h3>' + K.pil('Gerakan', 'H.ulang.p', u.ULANG, '') + ((h.ulang || {}).p ? K.geser('Lama satu putaran', 'H.ulang.d', 1, 60, 1, 6, 'detik') : '') + '<h3>Waktu muncul</h3>' + K.pil('Kapan masuk', 'H.masuk.w', [['', 'Saat terlihat'], ['gulir', 'Mengikuti guliran']], '') + ((h.masuk || {}).w === 'gulir' ? K.geser('Mulai masuk', 'H.masuk.ga', 0, 90, 5, 0, '% guliran') + K.geser('Selesai masuk', 'H.masuk.gb', 10, 100, 5, 100, '% guliran') + '<p class="kcl redup">Lihat hasilnya di Pratinjau.</p>' : (b.urut || {}).on ? (b.urut.wk ? K.geser('Mulai pada detik', 'H.masuk.j', 0, 20, .1, 0) : '<p class="catatan">Mengikuti <b>Urutan masuk</b> halaman ini.</p>') : K.geser('Muncul setelah', 'H.masuk.j', 0, 20, .1, 0, 'detik')) + lanjut('Lanjutan', K.geser('Kekuatan', 'H.masuk.k', .2, 2, .1, 1) + K.cek('Ulangi setiap kali terlihat', 'H.masuk.ulang') + panelPoros(h) + '<h3>Efek saat digulir</h3>' + K.pil('Gerakan', 'H.gulir.p', u.GULIR, '') + K.geser('Kekuatan', 'H.gulir.k', .2, 3, .1, 1) + '<p class="kcl redup">Lihat hasilnya di Pratinjau.</p>' + panelKeluar('H', h)); }
  } else if (blokKini()) s = panelBlok(b, blokKini()); else if (banyak()) s = panelBanyak(); else {
    var t = /^(gerak|gaya|tulis|kam|detail)$/.test(E.kanan) ? E.kanan : 'isi'; s = kepalaPanel(D.label, true) + '<div class="ep-tab">' + [['isi', 'Isi'], [Templat.KOM[b.tipe] ? 'detail' : 'tulis', 'Gaya'], ['gaya', 'Latar'], ['gerak', 'Animasi']].map(function (x) { return '<button data-a="edKanan" data-t="' + x[0] + '" class="' + (x[0] === t || (x[1] === 'Gaya' && /^(detail|tulis)$/.test(t)) || (x[0] === 'gerak' && t === 'kam') ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><div class="ep-isi">' + (/^(detail|tulis)$/.test(t) && Templat.KOM[b.tipe] ? subTab([['detail', 'Tombol & kartu'], ['tulis', 'Font & warna']], t) : /^(gerak|kam)$/.test(t) ? subTab([['gerak', 'Gerakan'], ['kam', 'Efek 3D']], t) : '');
    if (t === 'detail') s += panelDetail(); if (t === 'isi') { var LJ = D.isi.filter(function (f) { return f.lj; }), isiB = function (f) { return isianBagian(f, 'B.isi.' + f.k); }; s += pintas(b) + D.isi.filter(function (f) { return !f.lj; }).map(isiB).join('') + (LJ.length ? '<details class="itm" data-it="lainnya"><summary><span>Tulisan & pilihan lain</span>' + ik('kanan') + '</summary><div class="tumpuk">' + LJ.map(isiB).join('') + '</div></details>' : '') + ketData(JSON.stringify(b.isi)); }
    if (t === 'gaya') { var l = b.latar || {}, j = l.jenis || 'tema', fotoLatar = punyaFotoLatar(b); s += panelLatarTetap(b) + K.pil('Jenis latar', 'B.latar.jenis', [['tema', /^(penuh|foto|kiri)$/.test(b.varian) ? 'Foto halaman' : 'Ikut tema'], ['warna', 'Warna'], ['gradasi', 'Gradasi'], ['gambar', 'Gambar / GIF'], ['slide', 'Slideshow'], ['video', 'Video']], 'tema') + (j === 'warna' || j === 'gradasi' ? K.warna('Warna ' + (j === 'gradasi' ? 'awal' : 'latar'), 'B.latar.w1', E.d.tema.warna.latar) : '') + (j === 'gradasi' ? K.warna('Warna akhir', 'B.latar.w2', E.d.tema.warna.kartu) + K.geser('Arah', 'B.latar.sudut', 0, 360, 5, 180, '°') : '') + (j === 'gambar' ? K.foto('Gambar latar', 'B.latar.aset') : '') + (fotoLatar ? panelLatarBaru(b, l, j) : '') + (fotoLatar ? K.geser('Gelapkan gambar', 'B.latar.gelap', 0, 90, 1, 38, '%') + (/^(slide|video)$/.test(j) ? '' : K.geser('Buramkan', 'B.latar.blur', 0, 20, 1, 0) + K.geser('Geser atas – bawah', 'B.latar.posisi', 0, 100, 1, 50, '%')) + (j === 'gambar' ? K.cek('Efek paralaks saat digulir', 'B.latar.paralaks') : '') : '') + lanjut('Tekstur & tepi', K.pil('Tekstur', 'B.latar.pola', [['', 'Polos'], ['kertas', 'Kertas'], ['toile', 'Daun'], ['bintik', 'Bintik'], ['garis', 'Garis'], ['bintang', 'Bintang'], ['geometri', 'Geometri']], '') + (b.tipe === 'sampul' ? '' : K.pil('Tepi atas', 'B.tepi', [['', 'Lurus'], ['sobek', 'Sobekan kertas'], ['lengkung', 'Lengkung'], ['gelombang', 'Gelombang'], ['miring', 'Miring']], '') + K.geser('Jarak atas – bawah', 'B.gaya.padat', .3, 2.5, .1, 1))) + '<button type="button" class="tb k" data-a="edGayaSemua">' + ik('salin') + 'Terapkan ke semua halaman</button>'; }
    if (t === 'tulis') { s += K.font('Font judul', 'B.gaya.fontJudul', true) + K.font('Font isi', 'B.gaya.fontIsi', true) + K.geser('Ukuran judul', 'B.gaya.skala', .6, 1.8, .05, 1) + K.geser('Ukuran isi', 'B.gaya.skalaIsi', .85, 1.6, .05, 1) + K.pil('Perataan', 'B.gaya.rata', [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']], 'center') + K.warna('Warna judul', 'B.gaya.judul', E.d.tema.warna.utama, true) + K.warna('Warna teks', 'B.gaya.teks', E.d.tema.warna.teks, true) + K.warna('Warna aksen & tombol', 'B.gaya.aksen', E.d.tema.warna.aksen, true) + K.geser('Jarak huruf judul', 'B.gaya.jarak', -.05, .4, .01, 0) + '<button type="button" class="tb k" data-a="edGayaSemua">' + ik('salin') + 'Terapkan ke semua halaman</button>'; }
    if (t === 'gerak') s += panelUrut(b);
    if (t === 'kam') s += panel3D(b);
    if (t === 'gerak') s += (punyaFotoLatar(b) && !/^(slide|video)$/.test((b.latar || {}).jenis) ? '<h3>Foto latar</h3>' + pilGerakLatar(b) : '') + (b.tipe === 'sampul' ? panelSampul(b) : '<h3>Muncul otomatis</h3>' + animasiHtml('B.anim')) + '<h3>Hentikan gerakan</h3><button type="button" class="tb k bahaya" data-a="edDiam">' + ik('jeda') + 'Diamkan halaman ini</button>';
  }
  r.innerHTML = s + '</div>'; var e = $('.ep-isi', r); buka.forEach(function (k) { var d = $('details[data-it="' + k + '"]', r); if (d) d.open = true; }); pasangIsian(e); e.scrollTop = y; isiMedia(e); if (E.S) sikapKini(); if (E.kanan !== 'detail') tandaiDetail(null);
  var ada = !!(h || blokKini() || banyak()), tadi = E.tadi; E.tadi = ada; if (tadi && !ada && E.sisi === 'kn') { if (innerWidth > 900) bukaPanel('kr'); else Aksi.edLipat(); } gambarBilah(); tandaiMenu();
}
function isianBagian(f, p) {
  if (f.t === 'cek') return K.cek(f.label, p, f.g);
  if (f.t === 'paragraf') return K.teks(f.label, p, { area: 4 }); if (f.t === 'foto') return K.foto(f.label, p); var v = lihat(p) || [];
  if (f.t === 'fotoBanyak') return K.is(f.label + ' (' + v.length + '/' + f.maks + ')', '<div class="fto">' + v.map(function (x, i) { return '<div>' + (Media.urai(x) ? '<img alt="Foto ' + (i + 1) + '" data-ref="' + esc(x) + '">' : '') + '<button type="button" class="x" data-a="edListHapus" data-p="' + p + '" data-i="' + i + '" aria-label="Hapus foto ' + (i + 1) + '">' + ik('tutup') + '</button><span class="g">' + (i ? '<button type="button" data-a="edListGeser" data-p="' + p + '" data-i="' + i + '" data-d="-1" aria-label="Pindah ke depan">' + ik('kiri') + '</button>' : '') + (i < v.length - 1 ? '<button type="button" data-a="edListGeser" data-p="' + p + '" data-i="' + i + '" data-d="1" aria-label="Pindah ke belakang">' + ik('kanan') + '</button>' : '') + '</span></div>'; }).join('') + (v.length < f.maks ? '<button type="button" class="tm" data-a="edFotoBanyak" data-p="' + p + '" data-m="' + f.maks + '">' + ik('tambah') + 'Tambah</button>' : '') + '</div>');
  if (f.t === 'warnaBanyak') return K.is(f.label, '<div class="tumpuk" style="gap:8px">' + v.map(function (x, i) { return '<div class="wrn"><input type="color" data-p="' + p + '.' + i + '" value="' + esc(warnaAman(x, '#888888')) + '" aria-label="Warna ' + (i + 1) + '"><span class="mono" style="flex:1">' + esc(x) + '</span><button type="button" class="tb k i t" data-a="edListHapus" data-p="' + p + '" data-i="' + i + '" aria-label="Hapus warna">' + ik('hapus') + '</button></div>'; }).join('') + (v.length < f.maks ? '<button type="button" class="tb k" data-a="edWarnaTambah" data-p="' + p + '">' + ik('tambah') + 'Tambah warna</button>' : '') + '</div>');
  if (f.t === 'item') return K.is(f.label, '<div class="tumpuk" style="gap:9px">' + v.map(function (x, i) { var j = U.isi(x[f.f[0].t === 'foto' ? f.f[1].k : f.f[0].k === 'waktu' || f.f[0].k === 'jam' ? 'judul' : f.f[0].k] || '', E.d.acara, {}) || f.satuan + ' ' + (i + 1); return '<details class="itm" data-it="' + p + i + '"' + (E.bukaItem === p + i ? ' open' : '') + '><summary><span class="potong">' + esc(j) + '</span>' + ik('kanan') + '</summary><div class="tumpuk" style="gap:10px">' + f.f.map(function (y) { return isianBagian(y, p + '.' + i + '.' + y.k); }).join('') + '<div class="baris">' + (i ? '<button type="button" class="tb k" data-a="edListGeser" data-p="' + p + '" data-i="' + i + '" data-d="-1">Naik</button>' : '') + (i < v.length - 1 ? '<button type="button" class="tb k" data-a="edListGeser" data-p="' + p + '" data-i="' + i + '" data-d="1">Turun</button>' : '') + '<button type="button" class="tb k bahaya" data-a="edListHapus" data-p="' + p + '" data-i="' + i + '">Hapus</button></div></div></details>'; }).join('') + (v.length < f.maks ? '<button type="button" class="tb k" data-a="edItemTambah" data-p="' + p + '">' + ik('tambah') + 'Tambah ' + f.satuan + '</button>' : '') + '</div>');
  return K.teks(f.label, p, { ph: f.g });
}

/* ---------- menerapkan perubahan dari isian */
var gambarAcara = tunda(function () { if (E && E.S) { var y = E.w.scrollY; E.S.gambar(); E.w.scrollTo(0, y); tandaiKanvas(); $('#ej').textContent = judulEditor(); } }, 260), gbB = 0;
function terapkan(p, panel) {
  if (p.indexOf('D.latarTetap.') === 0) {
    // Saat penggeser ditarik, jangan buat ulang video atau panel yang sedang aktif.
    if (panel) gambarSemua();
    else if (E.S && E.S.tetap) {
      var e = E.S.tetap, l = E.d.latarTetap;
      if (p === 'D.latarTetap.gelap') {
        var t = e.querySelector('.tirai');
        if (!t) { t = E.doc.createElement('div'); t.className = 'tirai'; e.querySelector('.lt').appendChild(t); }
        t.style.background = 'rgba(0,0,0,' + l.gelap/100 + ')';
      } else if (p === 'D.latarTetap.posisi') e.querySelector('img').style.objectPosition = '50% ' + l.posisi + '%';
      else if (p === 'D.latarTetap.d') e.querySelector('.ft').style.setProperty('--ld',l.d+'s');
    }
    berubah(); return;
  }
  if (p === 'H.kunciRasio') { tandaiKanvas(); berubah(); return; }
  if (E.S && terapkanGerak(p, panel)) return;
  if (p === 'B.kam.on') { var kb = bg(); gambarBagian(); berubah(); gambarKanan(); if (kb.kam.on) E.S.uji3(E.b, true); return; }
  if (/^B\.kom\./.test(p)) { if (/\.ik$/.test(p)) gambarBagian(); else E.S.gayaKom(E.b); if (E.k) posisiBk(); berubah(); if (panel) gambarKanan(); return; }
  if (/^(B\.kam\.|B\.hiasan\.\d+\.z$|H\.z$)/.test(p)) { if (E.S) E.S.uji3(E.b, /\.(zA|zB|bolak|pemicu)$/.test(p)); berubah(); if (panel) gambarKanan(); return; }
  if (p[0] === 'H') { var h = hs(), e = elHs(); if (/^H\.(lebar|rentang|rot|x|y|op|tk|ts\..+|bt\..+|flt\..+)$/.test(p) && e) E.S.gayaHiasan(e, h); else gambarBagian(); }
  else if (p[0] === 'B') { cancelAnimationFrame(gbB); gbB = requestAnimationFrame(function () { if (E) gambarBagian(); }); }
  else if (/^D\.(acara|tema\.warna|tema\.partikel)/.test(p)) { if (E.S && /warna/.test(p)) E.S.tema(); gambarAcara(); if (/warna/.test(p) && $('#ktr')) $('#ktr').outerHTML = kontras(); } else if (/^D\.tema/.test(p) && E.S) { E.S.tema(); tandaiKanvas(); }
  berubah(); if (panel) { gambarKanan(); if (p[0] === 'D') gambarKiri(); }
}
document.addEventListener('input', function (e) {
  var t = e.target, p = t.dataset && t.dataset.p; if (!p || !E || t.isContentEditable) return; var v = t.type === 'checkbox' ? (t.checked ? 1 : 0) : t.value; if (t.dataset.n) { if (v === '' || !isFinite(+v)) return; v = +v; if (t.type === 'number') v = Math.max(+t.min, Math.min(+t.max, v)); }
  if (t.dataset.w) { if (!/^#[0-9a-f]{6}$/i.test(v)) return; }
  catat(p); if (/^H\.warna\.\d$/.test(p) && !Array.isArray(hs().warna)) hs().warna = Ornamen.daftar[hs().aset.slice(4)].warna.slice(); tulis(p, v); $$('[data-p="' + p + '"]').forEach(function (x) { if (x !== t && x.type !== 'checkbox' && x.tagName === 'INPUT') x.value = v; }); terapkan(p);
});
document.addEventListener('change', function (e) { var t = e.target; if (E && t.dataset.p === 'D.latarTetap.sd') gambarSemua(); if (E && t.dataset && t.dataset.p && t.dataset.n && t.type === 'number') t.value = lihat(t.dataset.p); });
Aksi.edPil = function (b) { var p = b.dataset.p, v = b.dataset.n ? +b.dataset.v : b.dataset.v; if (p === 'H.patokHP') {
    var h = hs(), a = elHs(), bagian = elBag();
    if (!h || !a || !bagian || ALAT !== 'hp' || !bagian.clientWidth) return;
    if (h.kunci) return toast('Buka kunci elemen sebelum mengubah patokan.');
    var W = bagian.clientWidth, H = bagian.clientHeight, y = tinggiDari(a,h,W,H);
    catat();
    if (v) h.patokHP = v; else delete h.patokHP;
    h.dasar = 0; h.y = bulat(y); jangkar(a,h,W,H);
    E.S.gayaHiasan(a,h); gambarKanan(); berubah(); return;
  }
  catat(); if (p.indexOf('B.anim.') === 0 && v === 'ikut') tulis(p, undefined); else if (/^[HT]\.ulang\.p$/.test(p) && v) { var ob = p[0] === 'H' ? hs() : buatBlok(); ob.ulang = gerakAwal(ob.ulang, v, p[0] === 'H'); } else tulis(p, v); if (p === 'H.peran.p' && v) { var pr0 = hs().peran; delete pr0.j; delete pr0.d; peranDipasang(); } if (p === 'B.latar.jenis') bg().latar.ganti = 1; if (p === 'H.depan') { E.kk = ''; } terapkan(p, true); if (/^[HT]\.(masuk|ulang|keluar)\.p$/.test(p) && v) setTimeout(function () { if (E) putarWaktu(kyKini(), true); }, 80); else if (/anim/.test(p) && v) setTimeout(Aksi.edPutar, 80); };
Aksi.edHapusNilai = function (b) { catat(); if (/^H\.warna/.test(b.dataset.p)) tulis('H.warna', undefined); else tulis(b.dataset.p, undefined); terapkan(b.dataset.p, true); };
/* pilihan font: font unggahan sendiri di atas, lalu pilihan bawaan */
Aksi.edFont = function (b) {
  var p = b.dataset.p, v = lihat(p) || '', L = { tulis: 'Tulisan tangan', judul: 'Judul', isi: 'Isi' }; var html = function () { var a = aset(['FONT']); return '<div class="antara"><h3>Font Anda</h3><button type="button" class="tb k" data-uf>' + ik('unggah') + 'Unggah font</button></div>' + (a.length ? '<div class="fnt-l">' + a.map(function (x) { return '<button type="button" data-fv="' + esc(x.ref) + '" data-font="' + esc(x.ref) + '" class="' + (x.ref === v ? 'on' : '') + '">Raka & Nadia<small>' + esc(x.nama) + '</small></button>'; }).join('') + '</div>' : '<p class="kcl redup">TTF, OTF, WOFF, atau WOFF2</p>') + Object.keys(L).map(function (k) { return '<h3>' + L[k] + '</h3><div class="fnt-l">' + Object.keys(Font.G[k]).map(function (n) { return '<button type="button" data-fv="' + n + '" data-font="' + n + '" class="' + (n === v ? 'on' : '') + '">Raka & Nadia<small>' + n + '</small></button>'; }).join('') + '</div>'; }).join(''); };
  Modal.buka({ judul: 'Pilih font', lebar: true, kaki: b.dataset.k ? '<button type="button" class="tb" data-fv="">Ikut tema</button>' : false, isi: '<div id="fl" class="tumpuk">' + html() + '</div>', pasang: function (f, m) { f.addEventListener('click', function (e) { if (e.target.closest('[data-uf]')) return unggahAset('FONT').then(function (h) { if (h.length && f.isConnected) { $('#fl', f).innerHTML = html(); isiMedia(f); } }); var x = e.target.closest('[data-fv]'); if (!x || !E) return; catat(); tulis(p, x.dataset.fv || undefined); m.tutup(true); terapkan(p, true); if (p[0] === 'D' && E.S) E.S.tema(); }); } });
};
function pilihFoto(j, banyak) {     // pustaka foto + unggah
  return new Promise(function (ok) { var h = [], html = function () { var a = aset([j === 'LATAR' ? 'LATAR' : 'FOTO', 'FOTO', 'LATAR'].concat(j === 'LATAR' ? ['ANIMASI'] : [])).filter(function (x) { return x.jenis !== 'ANIMASI' || /^(gif|webp)$/.test(x.format); }); return a.length ? '<div class="aset">' + a.map(function (x) { return '<button type="button" class="ast" style="border:0;background:none;padding:0;cursor:pointer" data-r="' + esc(x.ref) + '" aria-label="Pilih ' + esc(x.nama) + '"><span class="gb" style="' + (h.indexOf(x.ref) > -1 ? 'outline:3px solid var(--biru)' : '') + '"><img alt="" loading="lazy" data-ref="' + esc(x.ref) + '" style="padding:0;object-fit:cover"></span></button>'; }).join('') + '</div>' : '<p class="redup" style="text-align:center">Belum ada foto. Unggah foto pertama Anda.</p>'; };
    Modal.buka({ judul: banyak ? 'Pilih foto' : 'Pilih satu foto', lebar: true, tombol: 'Pakai', kaki: banyak ? undefined : false, isi: '<button type="button" class="tb u" data-u2>' + ik('unggah') + 'Unggah foto baru</button>' + (j === 'LATAR' ? '<button type="button" class="tb" data-ug>' + ik('unggah') + 'Unggah GIF / WebP bergerak</button>' : '') + '<div id="pf">' + html() + '</div>', pasang: function (f, m) { f.addEventListener('click', function (e) { if (e.target.closest('[data-ug]')) return Unggah.langsung('ANIMASI', false).then(function (a) { if (!a.length) return; if (!/^(gif|webp|png)$/.test(a[0].format)) return toast('Untuk latar, gunakan GIF atau WebP.', 'salah'); h = [a[0].ref]; if (f.isConnected) m.tutup(true); }); if (e.target.closest('[data-u2]')) return Unggah.langsung(j === 'LATAR' ? 'LATAR' : 'FOTO', !!banyak).then(function (a) { if (!a.length) return; h = h.concat(a.map(function (x) { return x.ref; })); if (!f.isConnected) return; if (!banyak) return m.tutup(true); $('#pf', f).innerHTML = html(); isiMedia(f); }); var x = e.target.closest('[data-r]'); if (!x) return; var i = h.indexOf(x.dataset.r); if (!banyak) { h = [x.dataset.r]; return m.tutup(true); } if (i > -1) h.splice(i, 1); else h.push(x.dataset.r); $('.gb', x).style.outline = i > -1 ? '' : '3px solid var(--biru)'; }); }, kirim: function () { E.pakaiFoto = true; }, saatTutup: function () { var y = banyak && !(E && E.pakaiFoto) ? [] : h; if (E) E.pakaiFoto = false; ok(y); } }); });
}
function alamatFoto(p) { var m = /^acara:(\w+)$/.exec(lihat(p) || ''); return m ? 'D.acara.' + m[1] : p; }
Aksi.edFoto = function (b) { var p = alamatFoto(b.dataset.p), x = E, bi = E.b, hi = E.h; pilihFoto(/latar|latarGbr/.test(p) ? 'LATAR' : 'FOTO').then(function (h) { if (!h.length || E !== x) return; E.b = bi; E.h = hi; catat(); tulis(p, h[0]); terapkan(p, true); }); };
Aksi.edFotoHapus = function (b) { var p = alamatFoto(b.dataset.p); catat(); tulis(p, ''); terapkan(p, true); };
Aksi.edFotoBanyak = function (b) { var p = b.dataset.p, x = E, bi = E.b; pilihFoto('FOTO', true).then(function (h) { if (!h.length || E !== x) return; E.b = bi; catat(); tulis(p, (lihat(p) || []).concat(h).slice(0, +b.dataset.m)); terapkan(p, true); }); };
Aksi.edListHapus = function (b) { catat(); lihat(b.dataset.p).splice(+b.dataset.i, 1); terapkan(b.dataset.p, true); };
Aksi.edListGeser = function (b) { var a = lihat(b.dataset.p), i = +b.dataset.i, k = i + +b.dataset.d; if (k < 0 || k >= a.length) return; catat(); a.splice(k, 0, a.splice(i, 1)[0]); terapkan(b.dataset.p, true); };
Aksi.edItemTambah = function (b) { var p = b.dataset.p, a = lihat(p); catat(); if (!Array.isArray(a)) { a = []; tulis(p, a); } a.push({}); E.bukaItem = p + (a.length - 1); terapkan(p, true); E.bukaItem = ''; };
Aksi.edWarnaTambah = function (b) { catat(); if (!Array.isArray(lihat(b.dataset.p))) tulis(b.dataset.p, []); lihat(b.dataset.p).push(E.d.tema.warna.aksen); terapkan(b.dataset.p, true); };

/* ---------- bagian */
Aksi.edBagian = function (b) { E.kanan = 'isi'; pilihBagian(b.dataset.id, true); bukaPanel('kn'); };
Aksi.edSembunyi = function (b) { var x = bg(b.dataset.id); catat(); x.sembunyi = x.sembunyi ? 0 : 1; gambarBagian(x.id); berubah(); gambarKiri(); };
Aksi.edMenuBagian = function (t) { var id = t.dataset.id, i = E.d.bagian.findIndex(function (b) { return b.id === id; }), pindah = function (k) { catat(); E.d.bagian.splice(k, 0, E.d.bagian.splice(i, 1)[0]); gambarSemua(); berubah(); }; Menu.buka(t, [i > 1 && { ik: 'undo', t: 'Naikkan', f: function () { pindah(i - 1); } }, i < E.d.bagian.length - 1 && { ik: 'redo', t: 'Turunkan', f: function () { pindah(i + 1); } }, { ik: 'salin', t: 'Duplikat', f: function () { if (E.d.bagian.length >= 40) return toast('Maksimal 40 halaman.', 'salah'); catat(); var k = Templat.salin(bg(id)); k.id = 'b' + Templat.id(); k.hiasan.forEach(function (h) { h.id = 'h' + Templat.id(); }); E.d.bagian.splice(i + 1, 0, k); E.b = k.id; E.h = ''; gambarSemua(); berubah(); } }, { ik: 'hapus', t: 'Hapus', bahaya: true, f: function () { catat(); E.d.bagian.splice(i, 1); E.h = ''; if (E.b === id) E.b = E.d.bagian[Math.max(0, i - 1)].id; gambarSemua(); berubah(); toast('Bagian dihapus', '', 'Urungkan', Aksi.edUndo); } }]); };
Aksi.edTambahBagian = function () { if (E.d.bagian.length >= 40) return toast('Maksimal 40 halaman.', 'salah'); var ada = {}; E.d.bagian.forEach(function (b) { ada[b.tipe] = 1; }); Modal.buka({ judul: 'Tambah bagian', kaki: false, isi: '<div class="g2 tetap" style="gap:8px">' + Object.keys(Templat.DEF).filter(function (k) { return !ada[k] || ['sampul', 'rsvp', 'ucapan'].indexOf(k) < 0; }).map(function (k) { return '<button type="button" class="tb" style="justify-content:flex-start" data-k="' + k + '">' + ik(Templat.DEF[k].ikon) + '<span class="potong">' + Templat.DEF[k].label + '</span></button>'; }).join('') + '</div>', pasang: function (f, m) { f.addEventListener('click', function (e) { var x = e.target.closest('[data-k]'); if (!x) return; m.tutup(true); catat(); var k = x.dataset.k, b = Templat.bagianBaru(k, E.jenis, Templat.TEMA[E.d.tema.templat] || null, E.d.bagian.length), i = E.d.bagian.findIndex(function (y) { return y.id === E.b; }); if (k === 'dresscode') b.isi.warna = [E.d.tema.warna.aksen, E.d.tema.warna.utama]; if (k === 'sampul') i = -1; E.d.bagian.splice(i + 1, 0, b); E.b = b.id; E.h = ''; E.kanan = 'isi'; gambarSemua(); berubah(); setTimeout(function () { if (E) keKanvas(elBag()); }, 60); bukaPanel('kn'); }); } }); };
function pasangUrut(l) {
  l.addEventListener('pointerdown', function (e) { var p = e.target.closest('[data-pegang]'); if (!p) return; e.preventDefault(); var k = p.closest('.bgn'), y0 = JSON.stringify(E.d.bagian.map(function (b) { return b.id; })); k.classList.add('angkat'); var kv = $('#kv iframe'); kv.style.pointerEvents = 'none';
    var g = function (m) { var a = $$('.bgn', l).filter(function (x) { return x !== k; }), t = null; a.forEach(function (x, i) { var r = x.getBoundingClientRect(); if (i && !t && m.clientY < r.top + r.height / 2) t = x; }); l.insertBefore(k, t); var s = $('#ek').getBoundingClientRect(); if (m.clientY > s.bottom - 40) $('#ek').scrollTop += 9; if (m.clientY < s.top + 40) $('#ek').scrollTop -= 9; }, s = function () { removeEventListener('pointermove', g); removeEventListener('pointerup', s); removeEventListener('pointercancel', s); kv.style.pointerEvents = ''; k.classList.remove('angkat'); var u = $$('.bgn', l).map(function (x) { return x.dataset.id; }); if (JSON.stringify(u) === y0) return; catat(); E.d.bagian.sort(function (a, b) { return u.indexOf(a.id) - u.indexOf(b.id); }); gambarSemua(); berubah(); };
    addEventListener('pointermove', g); addEventListener('pointerup', s); addEventListener('pointercancel', s); });
}
Aksi.edGayaSemua = function () { var b = bg(); catat(); E.d.bagian.forEach(function (x) { if (x === b || x.tipe === 'sampul') return; if (!/^(gambar|slide|video)$/.test((b.latar || {}).jenis)) x.latar = Templat.salin(b.latar || {}); x.gaya = Templat.salin(b.gaya || {}); }); gambarSemua(); berubah(); toast('Gaya diterapkan ke semua bagian', '', 'Urungkan', Aksi.edUndo); };
Aksi.edGayaTemplat = function (t) { var k = t.dataset.k, x = E, B = templatBawaan(true).filter(function (y) { return y.bawaan === k; })[0]; Modal.tanya('Terapkan gaya ' + B.nama + '?', 'Warna, font, latar, tata letak, dan hiasan diganti. Isi tulisan dan foto Anda tetap. Bisa diurungkan.', 'Terapkan', function () { return (B.ubah ? panggil('template.ambil', { id: B.tid }, { baca: true }).then(function (r) { return r.data; }) : Promise.resolve(null)).then(function (ub) { if (E !== x) return; catat(); var T = Templat.TEMA[k]; var mg = E.d.tema.magnet, mt = E.d.tema.muat, ph = acuanHP(E.d); E.d.tema = Templat.salin(T.tema); if (mg !== undefined) E.d.tema.magnet = mg; E.d.bagian.forEach(function (b, i) { var n = Templat.bagianBaru(b.tipe, E.jenis, T, i); ['varian', 'latar', 'tepi', 'gaya', 'anim', 'hiasan'].forEach(function (f) { b[f] = n[f]; }); delete b.kom; delete b.urut; delete b.kam; }); if (ub) pakaiGaya(E.d, ub); E.h = ''; if (mt) E.d.tema.muat = mt; if (ph) E.d.tema.proporsiHP = ph; else delete E.d.tema.proporsiHP; gambarSemua(); berubah(); }); }, false); };

/* ---------- hiasan */
function tambahHias(ref) { var b = bg(), h = Templat.hiasanBaru(ref), q = /^orn:([a-z-]+)$/.exec(ref); if (b.hiasan.length >= maksHias()) return toast('Maksimal ' + maksHias() + ' hiasan per halaman.', 'salah'); if (q) { var k = Ornamen.daftar[q[1]].kelompok; h.lebar = k === 'Rangkaian' ? 55 : k === 'Bingkai' ? 72 : k === 'Daun' ? 45 : k === 'Sampul' ? 50 : 26; if (b.tipe === 'sampul' && PERAN_ORN[q[1]]) { h.peran = { p: PERAN_ORN[q[1]] }; peranDipasang(); } if (k === 'Bergerak') h.ulang = { p: 'melayang', d: 6 }; } if (ref === 'teks') { h.lebar = 80; h.tk = 'Tulis di sini'; h.ts = { uk: 8 }; h.masuk = { p: 'naik', d: 1, j: 0 }; } if (Bentuk.nama(ref)) { h.lebar = 50; h.bt = {}; } h.x = bulat(50 - h.lebar / 2); var e = elBag(); if (e && E.w) { var r = e.getBoundingClientRect(), t = Math.min(r.height * .7, Math.max(0, -r.top) + Math.min(E.tampak || E.w.innerHeight, r.height) * .3); h.y = bulat(t / e.clientWidth * 100); } if (b.kam && b.kam.on && Array.isArray(b.kam.pos) && b.kam.pos.length > 1) { var pa = adeganEd(b) || b.kam.pos[0]; h.di = [pa.id]; if (pa.L) h.L = pa.L; h.x = bulat(h.x + (+pa.x || 0)); h.y = bulat((+h.y || 0) + (+pa.y || 0)); } catat(); b.hiasan.push(h); E.h = h.id; E.k = null; E.kanan = tabHias(ref); gambarBagian(); gambarKiri(); gambarKanan(); berubah(); if (E.kanan !== 'posisi') { bukaPanel('kn'); if (ref === 'teks') mulaiSunting(null, true); return; } var g = 0; E.d.bagian.forEach(function (x) { x.hiasan.forEach(function (y) { if (y.ulang && y.ulang.p && x === b) g++; }); }); if (g > 8) toast('Terlalu banyak hiasan bergerak bisa berat di HP tamu.'); if (innerWidth <= 900) Aksi.edLipat(); }
Aksi.edHias = function (b) { tambahHias(b.dataset.r); };
Aksi.edUnggahHias = function () { var x = E; Unggah.langsung('GAMBAR', true).then(function (a) { if (!a.length || E !== x) return; tambahHias(a[a.length - 1].ref); }); };
Aksi.edPilihHiasan = function (b) { pilihHiasan(b.dataset.id); E.kanan = tabHias((hs() || {}).aset); gambarKanan(); keKanvas(elHs(), true); bukaPanel('kn'); };
Aksi.edSelesaiHias = function () { var asal = E.dari3 ? 'kam' : E.dariU ? 'gerak' : ''; E.dari3 = E.dariU = 0; if (asal) E.kanan = asal; pilihBagian(E.b); if (asal) bukaPanel('kn'); };
function ubahHias(id, f, k) { var h = bg().hiasan.filter(function (x) { return x.id === id; })[0]; if (!h) return; catat(k); f(h); gambarBagian(); gambarKiri(); gambarKanan(); berubah(); }
Aksi.hsMata = function (b) { ubahHias(b.dataset.id, function (h) { h.sembunyi = h.sembunyi ? 0 : 1; }); }; Aksi.hsKunci = function (b) { ubahHias(b.dataset.id, function (h) { h.kunci = h.kunci ? 0 : 1; }); }; Aksi.hsBalik = function () { ubahHias(E.h, function (h) { h.balik = h.balik ? 0 : 1; }); };
Aksi.hsHapus = function () { var b = bg(); catat(); b.hiasan = b.hiasan.filter(function (h) { return h.id !== E.h; }); E.h = ''; gambarBagian(); gambarKiri(); gambarKanan(); berubah(); toast('Hiasan dihapus', '', 'Urungkan', Aksi.edUndo); };
Aksi.hsDuplikat = function () { var b = bg(), h = Templat.salin(hs()); if (b.hiasan.length >= maksHias()) return; catat(); h.id = 'h' + Templat.id(); h.x = bulat(h.x + 4); h.y = bulat(h.y + (h.dasar ? -4 : 4)); h.kunci = 0; b.hiasan.push(h); E.h = h.id; gambarBagian(); gambarKiri(); gambarKanan(); berubah(); };
/* ---------- musik */
Aksi.edMusik = function (b) { catat(); if (!E.d.musik) E.d.musik = {}; E.d.musik.aset = b.dataset.r; berubah(); gambarKiri(); };
Aksi.edUnggahMusik = function () { var x = E; unggahAset('MUSIK').then(function (a) { if (!a.length || E !== x) return; catat(); E.d.musik = Object.assign({ volume: .6 }, E.d.musik, { aset: a[0].ref, mulai: 0 }); berubah(); gambarKiri(); }); };

/* ---------- pratinjau, coba di HP, terbitkan */
var LAYAR_PRA = { hp: [390, 670, 'hp', 'HP'], tab: [768, 950, 'tablet', 'Tablet'], lap: [1366, 650, 'layar', 'Laptop'] };
Aksi.edPratinjau = function (op) {
  var bukaLgs = op && op.buka;
  if (!E) return; hentikanLagu(); akhiriSunting(); hentiWaktu(); var x = E, d = document.createElement('div'), S, L = ALAT; d.className = 'pra'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Pratinjau');
  d.innerHTML = '<header><b>Pratinjau</b><div class="s3t" role="group" aria-label="Lihat di">' + Object.keys(LAYAR_PRA).map(function (k) { return '<button type="button" data-pl="' + k + '" aria-label="' + LAYAR_PRA[k][3] + '">' + ik(LAYAR_PRA[k][2]) + '<span>' + LAYAR_PRA[k][3] + '</span></button>'; }).join('') + '</div><span class="baris"><button class="tb k" data-pu aria-label="Ulang dari awal">' + ik('segar') + '<span>Ulang</span></button><button class="tb k i" data-pt aria-label="Tutup pratinjau">' + ik('tutup') + '</button></span></header><div class="pra-mode"><select aria-label="Lebar HP" data-pw><option value="360">HP 360 px</option><option value="390">HP 390 px</option><option value="430">HP 430 px</option></select><select data-pm aria-label="Simulasi layar"><option value="auto">Otomatis</option><option value="browser">Browser</option><option value="full">Fullscreen</option></select><output aria-live="polite"></output></div><div class="pra-k"><div class="prb"><div class="prt"><i></i><span>undangan Anda</span><i></i></div><iframe title="Pratinjau undangan" allow="autoplay" src="u/?bingkai=1"></iframe><div class="prn"><i></i></div></div></div>'; document.body.appendChild(d);
  var lebarHP = $('[data-pw]', d), modeHP = $('[data-pm]', d), terbukaHP = false;
  var acuan = ukuranDesainHP(x), sesi = 0, tutup = false, otomatis, bingkai;
  lebarHP.value = String(acuan.w);
  modeHP.value = x.fullHP === true ? 'full' : 'auto';
  var f = $('iframe', d), ukur = function () {
    var hp = L === 'hp', w = LAYAR_PRA[L], k = $('.pra-k',d), q = $('.prb',d);
    var l = hp ? +lebarHP.value : w[0], full = hp && (modeHP.value === 'full' || (modeHP.value === 'auto' && terbukaHP));
    var th = hp ? TINGGI_HP[l] : w[1]+56, tinggi = hp && !full ? UKURAN_LAYAR[l][0] : hp ? th : w[1];
    d.classList.toggle('sim-hp',hp);
    $('.pra-mode output',d).textContent = l + ' × ' + tinggi;
    $('.pra-mode output',d).title = acuanHP(x.d) ? 'Proporsi terkunci pada ' + x.d.tema.proporsiHP.w + ' × ' + x.d.tema.proporsiHP.h : 'Ukuran tampilan';
    var s = Math.min(1,(k.clientWidth-24)/l,(k.clientHeight-24)/th);
    q.className = 'prb ' + L + (full ? ' sim-full' : '');
    q.style.cssText = 'width:' + l + 'px;height:' + th + 'px;transform:translate(-50%,-50%) scale(' + Math.max(.1,s).toFixed(4) + ')';
    $('.prn',q).style.height = hp && !full ? (th-tinggi-56) + 'px' : '';
    $$('[data-pl]', d).forEach(function (b) { b.classList.toggle('on', b.dataset.pl === L); b.setAttribute('aria-pressed', b.dataset.pl === L); });
  };
  modeHP.onchange = ukur;
  lebarHP.onchange = function () { ukur(); ulang(); };
  function hentikan() {
    sesi++; clearTimeout(otomatis);
    if (bingkai && bingkai.LayarMuat) bingkai.clearTimeout(bingkai.LayarMuat.tm);
    if (S) { S.akhir(); S = null; }
  }
  var main = function (w) {
    if (tutup || !d.isConnected) return;
    hentikan(); bingkai = w; var id = sesi;
    terbukaHP = x.d.bagian.some(function (b) { return !!b.tipe; }) && !x.d.bagian.some(function (b) { return b.tipe === 'sampul' && !b.sembunyi; }); ukur(); var om = !bukaLgs && w.LayarMuat && U.muat(x.d), r = w.document.getElementById('undangan'); Array.from(w.document.querySelectorAll('.lmx')).forEach(function (y) { y.remove(); }); w.document.documentElement.className = ''; w.scrollTo(0, 0); if (!om) return isi1(w, r); r.className = ''; r.textContent = ''; w.LayarMuat.selesai(r, '', x.d, function () { if (!tutup && id === sesi && d.isConnected && r.isConnected) isi1(w, r); }); }, isi1 = function (w, r) { r.textContent = ''; if (S) S.akhir(); S = w.Undangan.tampil(r, Templat.salin(x.d), { simulasiHP: L === 'hp' ? function () {
      // Kompensasi bilah browser simulasi yang hilang dari atas iframe.
      var atas = f.offsetTop || 0;
      terbukaHP = true; ukur();
      return atas - (f.offsetTop || 0);
    } : null, ringan: false, jenis: x.jenis, tamu: { nama: 'Bapak Ahmad & Keluarga', batas: 3 }, ucapan: [{ nama: 'Ibu Rina', isi: 'Selamat berbahagia, semoga dilancarkan sampai hari H.' }], kirimRsvp: function (p) { return Promise.resolve({ kehadiran: p.kehadiran, jumlah: p.kehadiran === 'TIDAK' ? 0 : p.jumlah }); }, kirimUcapan: function (p) { return Promise.resolve([{ nama: 'Bapak Ahmad & Keluarga', isi: p.isi }]); } }).mulai(); if (bukaLgs) { var S1 = S; otomatis = setTimeout(function () { if (S === S1 && d.isConnected) S1.buka(); }, 1100); } }, ulang = function () { if (f.contentWindow && f.contentWindow.Undangan) main(f.contentWindow); };
  var t = function () { if (tutup) return; tutup = true; hentikan(); d.remove(); document.removeEventListener('keydown', k); window.removeEventListener('resize', ukur); window.removeEventListener('hashchange', t); }, k = function (e) { if (e.key === 'Escape') t(); }; ukur(); window.addEventListener('resize', ukur);
  saatBingkai(f).then(function (w) { if (d.isConnected) main(w); }).catch(function (e) { toast(e.message, 'salah'); }); $('[data-pt]', d).onclick = t; $('[data-pu]', d).onclick = ulang; $$('[data-pl]', d).forEach(function (b) { b.onclick = function () { if (L === b.dataset.pl) return; L = b.dataset.pl; ukur(); requestAnimationFrame(function () { if (d.isConnected) ulang(); }); }; }); document.addEventListener('keydown', k); window.addEventListener('hashchange', t); $('[data-pt]', d).focus();
};
Aksi.edMenu = function (b) { var bukanT = !E.tpl; Menu.buka(b, [!acuanHP(E.d) && { ik: 'hp', t: 'Ukuran layar HP', f: function () {
    Modal.buka({ judul: 'Ukuran layar HP', kaki: false, isi: '<div class="tumpuk">' + pilihanHP().replace(/<option value="/g, '<button type="button" class="tb" data-mhp="').replace(/<\/option>/g, '</button>') + '</div>', pasang: function (f, m) {
      $$('[data-mhp]', f).forEach(function (t) { t.onclick = function () { m.tutup(true); Aksi.edModeHP({value:t.dataset.mhp}); }; });
    } });
  } }, innerWidth <= 900 && E.redo.length && { ik: 'redo', t: 'Ulangi', f: Aksi.edRedo }, { ik: 'main', t: 'Putar animasi halaman ini', f: Aksi.edPutar }, bukanT && { ik: 'centang', t: 'Periksa undangan', f: Aksi.edPeriksa }, bukanT && { ik: 'jam', t: 'Riwayat versi', f: Aksi.edRiwayat }, { ik: 'tanya', t: 'Panduan', f: function () { panduanEditor(true); } }, innerWidth <= 900 && ALAT !== 'hp' && { ik: 'hp', t: 'Atur tampilan HP', f: function () { Aksi.edLebar({ dataset: { l: 390 } }); } }, innerWidth <= 900 && ALAT !== 'tab' && { ik: 'tablet', t: 'Atur tampilan tablet', f: function () { Aksi.edLebar({ dataset: { l: 768 } }); } }, innerWidth <= 900 && ALAT !== 'lap' && { ik: 'layar', t: 'Atur tampilan laptop', f: function () { Aksi.edLebar({ dataset: { l: 1366 } }); } }, innerWidth > 900 && !acuanHP(E.d) && { ik: 'hp', t: 'Layar HP kecil', f: function () { Aksi.edLebar({ dataset: { l: 360 } }); } }, innerWidth > 900 && !acuanHP(E.d) && { ik: 'hp', t: 'Layar HP besar', f: function () { Aksi.edLebar({ dataset: { l: 430 } }); } }, bukanT && { ik: 'hp', t: 'Coba di HP Saya', f: cobaHp }, bukanT && { ik: 'atur', t: 'Alamat, batas RSVP & pesan', f: function () { aturUndangan(E.u, function (u) { if (E) { E.u = u; } }); } }, bukanT && { ik: 'gambar', t: 'Gambar pratinjau WhatsApp', f: aturPratinjau }, E.tpl && { ik: 'segar', t: 'Buang perubahan', bahaya: true, f: buangDrafTemplat }, bukanT && { ik: 'kotak', t: 'Simpan sebagai template', f: function () { var u = E.u; simpanDesain(E).then(function (o) { if (o) simpanTemplat(u); }); } }, bukanT && { ik: 'orang', t: 'Kelola tamu', f: function () { Router.pergi('#/tamu'); } }]); };
function cobaHp() { if (KONFIG.DEMO) return toast('Fitur ini aktif setelah aplikasi dipasang. Di mode demo, gunakan Pratinjau.', 'salah'); var x = E; Modal.buka({ judul: 'Coba di HP Saya', kaki: false, isi: '<div class="tumpuk" style="justify-items:center;text-align:center" id="qh"><span class="putaran"></span></div>', pasang: function (f) { simpanDesain(x).then(function (o) { if (!o) throw new Error('Desain belum tersimpan.'); return Promise.all([panggil('undangan.tautanDraf', { id: x.id }, { baca: true }), muatSkrip('vendor/qrcode.js')]); }).then(function (h) { var l = KONFIG.AKAR + 'u/?draf=' + encodeURIComponent(h[0].data.draf), q = qrcode(0, 'L'); q.addData(l); q.make(); $('#qh', f).innerHTML = '<div style="width:min(270px,76vw)">' + q.createSvgTag({ cellSize: 3, margin: 6, scalable: true }) + '</div><p class="redup">Pindai dengan kamera HP. Link draf ini berlaku 24 jam.</p><button type="button" class="tb" id="sl">' + ik('salin') + 'Salin link</button>'; $('#sl', f).onclick = function () { salin(l); }; }).catch(function (e) { $('#qh', f).textContent = e.message; }); } }); }
/* gambar pratinjau WhatsApp: otomatis dari undangan ini, atau foto pilihan pengguna */
function panelPratinjau(w, x) {
  var gb = function () { var ft = (x.d.pratinjau || {}).foto; w.innerHTML = '<div class="gwa"><span class="putaran"></span></div><div class="baris" style="margin-top:8px"><button type="button" class="tb k" data-gp>' + ik('foto') + (ft ? 'Ganti foto' : 'Pilih foto sendiri') + '</button>' + (ft ? '<button type="button" class="tb k t" data-go>Kembali ke otomatis</button>' : '') + '</div>'; Pratinjau.gambar(x.d, x.jenis).then(function (c) { var k = $('.gwa', w); if (!k) return; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Gambar pratinjau WhatsApp'); k.textContent = ''; k.appendChild(c); }).catch(function (e) { var k = $('.gwa', w); if (k) k.textContent = 'Gambar belum bisa dibuat: ' + e.message; }); };
  w.onclick = function (e) { if (e.target.closest('[data-gp]')) pilihFoto('FOTO').then(function (h) { if (!h.length || E !== x) return; catat(); x.d.pratinjau = Object.assign({}, x.d.pratinjau, { foto: h[0] }); berubah(); gb(); }); else if (e.target.closest('[data-go]')) { catat(); delete x.d.pratinjau.foto; berubah(); gb(); } }; gb();
}
function aturPratinjau() { var x = E; Modal.buka({ judul: 'Gambar pratinjau WhatsApp', kaki: '<button type="button" class="tb u" data-tutup>Selesai</button>', isi: '<div id="gwa"></div><p class="kcl redup">Gambar baru dipakai setelah undangan diterbitkan. Link yang sudah pernah dikirim bisa tetap menampilkan gambar lama karena disimpan oleh WhatsApp.</p>', pasang: function (f) { panelPratinjau($('#gwa', f), x); } }); }
function kurang() { return E.jenis.skema.filter(function (s) { return s.wajib && !String(E.d.acara[s.k] || '').trim(); }); }
Aksi.edTerbit = function () {
  if (E.tpl) return simpanEditorTemplat();
  var x = E, k = kurang(), berat = E.d.bagian.reduce(function (n, b) { return n + (b.sembunyi ? 0 : ((b.isi || {}).foto && Array.isArray(b.isi.foto) ? b.isi.foto.length : 0)); }, 0), L = x.S ? periksaDesain() : [];
  if (k.length) return Modal.buka({ judul: 'Lengkapi data dulu', tombol: 'Isi sekarang', isi: '<p>Yang merah wajib diisi sebelum terbit.</p>' + daftarPeriksa(L), pasang: function (f, m) { pasangPeriksa(f, m, L); }, kirim: function () { E.kiri = 'data'; gambarKiri(); bukaPanel('kr'); setTimeout(function () { var i = $('[data-p="D.acara.' + k[0].k + '"]'); if (i) { i.focus(); i.scrollIntoView({ block: 'center' }); } }, 60); } });
  if (x.kotor || x.jalan) { var tb = $('[data-a=edTerbit]'); if (tb.classList.contains('proses')) return; tb.classList.add('proses'); return simpanDesain(x).then(function (o) { tb.classList.remove('proses'); if (o && E === x) Aksi.edTerbit(); else if (o === false && !x.konflik) toast('Desain belum tersimpan. Coba lagi.', 'salah'); }); }
  Modal.buka({ judul: x.u.versi_terbit ? 'Terbitkan perubahan?' : 'Terbitkan undangan?', tombol: 'Terbitkan Sekarang', isi: (L.length ? '<h3>' + L.length + ' hal perlu dicek</h3>' : '') + daftarPeriksa(L) + '<p class="catatan" style="overflow-wrap:anywhere">' + esc(linkUndangan(x.u.slug)) + '</p><p class="redup">' + (x.u.versi_terbit ? 'Tamu akan melihat versi terbaru. Link yang sudah dikirim tetap sama.' : 'Setelah terbit, tamu dapat membuka link pribadinya masing-masing.') + '</p>' + '<div class="is"><span class="lb">Gambar yang tampil di WhatsApp</span><div id="gwa"></div></div>', pasang: function (f, m) { panelPratinjau($('#gwa', f), x); pasangPeriksa(f, m, L); }, kirim: function () { return Pratinjau.siapkan(x).then(function () { return simpanDesain(x); }).then(function (o) { if (!o) throw new Error('Desain belum tersimpan. Coba lagi.'); return Data.tulis('undangan.terbit', { id: x.id }, { sesudah: [['undangan.list', {}], ['undangan.data', { id: x.id }]] }); }).then(function (u) { x.u = u; Pilih.lain = u; Modal.tutupSemua(); Modal.buka({ judul: 'Undangan sudah terbit', kaki: '<button type="button" class="tb" data-tutup>Lanjut mengedit</button><a class="tb u" href="#/tamu" data-tutup>' + ik('orang') + 'Kirim ke Tamu</a>', isi: '<p>Kirim <b>link pribadi</b> dari menu Tamu agar nama setiap tamu tampil di sampul.</p><div class="baris"><a class="tb" target="_blank" rel="noopener" href="' + esc(linkUndangan(u.slug)) + '">' + ik('mata') + 'Lihat undangan</a></div>' }); return false; }).catch(function (e) { if (e.fields && e.fields.kurang) e.fields = null; throw e; }); } });
};
