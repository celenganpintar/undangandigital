/* rapi.js — perilaku tampilan saja (v2.17): menu bawah mengambang, judul kecil saat digulir, menu samping ringkas,
   panel editor yang bisa ditutup, pemilih halaman di samping bingkai HP, dan pilihan ukuran pratinjau. Tidak menyentuh data. */
var Rapi = (function () {
  var tenang = matchMedia('(prefers-reduced-motion: reduce)'), yLama = 0, antre = false, lama = null, gerak = null;

  /* ---------- menu bawah: penanda tab yang mengecil, meluncur, lalu membesar */
  function penanda(animasi) {
    var n = document.querySelector('.nav-hp'); if (!n) return; var on = n.querySelector('.on'), i = n.querySelector('i.ind');
    if (!i) { i = document.createElement('i'); i.className = 'ind'; i.setAttribute('aria-hidden', 'true'); n.insertBefore(i, n.firstChild); animasi = false; lama = null; }
    if (!on || !on.offsetWidth) { i.style.opacity = 0; return; }
    var x = on.offsetLeft, w = on.offsetWidth, dari = lama && lama !== on && n.contains(lama) && lama.offsetWidth ? { x: lama.offsetLeft, w: lama.offsetWidth } : null;
    if (gerak && lama === on) return;      // sedang meluncur ke tab yang sama: jangan diputus
    lama = on; if (gerak) { gerak.cancel(); gerak = null; }
    (n.__a || []).forEach(function (q) { if (animasi) q.cancel(); }); i.style.opacity = 1; i.style.width = w + 'px'; i.style.transform = 'translateX(' + x + 'px)';
    if (!animasi || !dari || tenang.matches || !i.animate) return;
    var t = function (px, s) { return 'translateX(' + px + 'px) scale(' + s + ')'; }, g;
    g = gerak = i.animate([{ transform: t(dari.x, '1,1'), width: dari.w + 'px' }, { transform: t(dari.x, '.66,.7'), width: dari.w + 'px', offset: .22 }, { transform: t((dari.x + x) / 2, '1.25,.46'), width: w + 'px', offset: .52 }, { transform: t(x, '.7,.74'), width: w + 'px', offset: .76 }, { transform: t(x, '1,1'), width: w + 'px' }], { duration: 440, easing: 'cubic-bezier(.45,.05,.25,1)' });
    g.onfinish = function () { if (gerak === g) { gerak = null; penanda(false); } };
  }
  /* bar dan penandanya dianimasikan bersama: waktu dan lengkungnya sama, jadi penanda tidak pernah tertinggal */
  function kecil(v, langsung) {
    var n = document.querySelector('.nav-hp'), i, on, w0, x0, l0, w1, x1, l1, o; if (!n || n.classList.contains('kecil') === v) return; i = n.querySelector('i.ind'); on = n.querySelector('.on');
    if (langsung || !i || !on || tenang.matches || !n.animate) { n.classList.toggle('kecil', v); return langsung ? undefined : penanda(false); }
    w0 = n.getBoundingClientRect().width; x0 = on.offsetLeft; l0 = on.offsetWidth; (n.__a || []).forEach(function (a) { a.cancel(); }); if (gerak) { gerak.cancel(); gerak = null; }
    n.classList.toggle('kecil', v); w1 = n.getBoundingClientRect().width; x1 = on.offsetLeft; l1 = on.offsetWidth; penanda(false); o = { duration: 220, easing: 'cubic-bezier(.3,.1,.2,1)' };
    n.__a = [n.animate([{ maxWidth: w0 + 'px' }, { maxWidth: w1 + 'px' }], o), i.animate([{ transform: 'translateX(' + x0 + 'px)', width: l0 + 'px' }, { transform: 'translateX(' + x1 + 'px)', width: l1 + 'px' }], o)];
  }

  /* ---------- gulir: menu bawah dan judul kecil */
  function judul() {
    var h = document.querySelector('#isi .atas h1'), p = document.querySelector('.judul-kecil');
    var perlu = innerWidth <= 780 && h && h.getBoundingClientRect().bottom < 0;
    if (!perlu) { if (p) p.classList.remove('tampil'); return; }
    if (!p) { p = document.createElement('div'); p.className = 'judul-kecil'; p.setAttribute('aria-hidden', 'true'); document.body.appendChild(p); }
    if (p.textContent !== h.textContent) p.textContent = h.textContent; p.classList.add('tampil');
  }
  function gulir() {
    antre = false; var maks = document.documentElement.scrollHeight - innerHeight, y = Math.max(0, Math.min(scrollY, maks)), d = y - yLama;
    if (y < 40) kecil(false); else if (d > 6) kecil(true); else if (d < -6) kecil(false);
    if (Math.abs(d) > 6 || y < 40) yLama = y; judul();
  }
  addEventListener('scroll', function () { if (!antre) { antre = true; requestAnimationFrame(gulir); } }, { passive: true });
  addEventListener('resize', function () { penanda(false); judul(); letakkan(); samping(); });
  addEventListener('hashchange', function () { yLama = 0; var p = document.querySelector('.judul-kecil'); if (p) p.classList.remove('tampil'); });
  document.addEventListener('focusin', function (e) { var k = false; try { k = e.target.matches(':focus-visible'); } catch (x) { } if (k && e.target.closest('.nav-hp')) kecil(false); });

  /* ---------- menu samping laptop: bisa diringkas jadi ikon */
  function ciutKini() { try { return localStorage.getItem('ud_ciut') === '1'; } catch (e) { return false; } }
  function samping() {
    var r = document.querySelector('.rangka'); if (!r) return; var s = r.querySelector('.sisi'), b = s && s.querySelector('.ciut-tb');
    if (s && !b) { b = document.createElement('button'); b.type = 'button'; b.className = 'ciut-tb'; b.setAttribute('data-ciut', '1'); s.insertBefore(b, s.children[1] || null); Array.from(s.querySelectorAll('.nav')).forEach(function (a) { a.title = a.textContent.trim(); }); }
    var c = ciutKini() && innerWidth > 780; r.classList.toggle('ciut', c);
    if (b) { b.textContent = c ? '»' : '«'; b.setAttribute('aria-label', c ? 'Lebarkan menu' : 'Ringkas menu'); b.title = b.getAttribute('aria-label'); b.setAttribute('aria-expanded', !c); }
  }

  /* ---------- editor: panel bisa ditutup, pemilih halaman & adegan di samping bingkai HP (laptop) */
  function panelTombol() {
    var kw = document.querySelector('.ed .kw'), ed = kw && kw.parentNode; if (!kw) return; var b = kw.querySelector('.tutup-panel');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'tutup-panel'; b.setAttribute('data-panel', '1'); kw.appendChild(b); }
    var t = ed.classList.contains('smb'); b.textContent = t ? '›' : '‹'; b.setAttribute('aria-label', t ? 'Buka panel' : 'Tutup panel'); b.title = b.getAttribute('aria-label'); b.setAttribute('aria-expanded', !t);
  }
  /* tegak di kiri bingkai bila muat; kalau tidak (layar sempit, Tablet, Laptop) berjajar di atas bingkai, dan kanvas diturunkan agar tidak tertutup */
  function letakkan() {
    var kw = document.querySelector('.ed .kw'), kv = kw && kw.querySelector('.kanvas'), hp = kv && kv.querySelector('.hpb'); if (!hp) return;
    var L = ['smk', 'dvc', 'adc'].map(function (c) { return kw.querySelector(':scope>.' + c); }).filter(Boolean);
    L.forEach(function (e) { e.classList.remove('tegak', 'jajar', 'baris-hp'); e.style.left = e.style.top = e.style.maxWidth = ''; });
    var turun = function (px) { px = px ? px + 'px' : ''; if (kv.style.marginTop !== px) kv.style.marginTop = px; };
    L = L.filter(function (e) { return !e.hidden && e.offsetWidth; }); if (!L.length) return turun(0); if (innerWidth <= 900) return letakkanHP(kv, L, turun);
    var k = kw.getBoundingClientRect(), c = kv.getBoundingClientRect(), r = hp.getBoundingClientRect(), geser = parseFloat(kv.style.marginTop) || 0, tinggi = c.height + geser;
    if (!r.width || c.height < 60) return;
    var lebarPenuh = r.width * (tinggi - 32) / Math.max(20, c.height - 32), ruang = r.left - k.left + (r.width - lebarPenuh) / 2, w = 0, t = 0;
    var tegak = !L.some(function (e) { return e.classList.contains('dvc'); });
    if (tegak) { L.forEach(function (e) { e.classList.add('tegak'); }); L.forEach(function (e) { w = Math.max(w, e.offsetWidth); t += e.offsetHeight + 10; }); tegak = ruang >= w + 36 && t <= tinggi - 20; }
    if (tegak) {
      turun(0); var y = Math.max(10, Math.min(Math.max(10, r.top - c.top) + 24, tinggi - t - 10));
      L.forEach(function (e) { e.style.left = Math.round(ruang - w - 16 + (w - e.offsetWidth) / 2) + 'px'; e.style.top = Math.round(y) + 'px'; y += e.offsetHeight + 10; }); return;
    }
    L.forEach(function (e) { e.classList.remove('tegak'); e.classList.add('jajar'); });
    var baris = [[]], pjg = 0; L.forEach(function (e) { if (pjg && pjg + e.offsetWidth + 8 > k.width - 24) { baris.push([]); pjg = 0; } baris[baris.length - 1].push(e); pjg += e.offsetWidth + 8; });
    var ya = 8; baris.forEach(function (B) { var lb = B.reduce(function (n, e) { return n + e.offsetWidth + 8; }, -8), tg = Math.max.apply(null, B.map(function (e) { return e.offsetHeight; })), x = Math.max(12, (k.width - lb) / 2); B.forEach(function (e) { e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(ya + (tg - e.offsetHeight) / 2) + 'px'; x += e.offsetWidth + 8; }); ya += tg + 6; });
    turun(Math.round(ya));
  }
  /* HP: Sampul/Isi dan nomor adegan satu baris di atas bingkai (nomor bisa digeser), keterangan Tablet/Laptop di baris sendiri. Kanvas mulai di bawahnya. */
  function letakkanHP(kv, L, turun) {
    var m = parseFloat(kv.style.marginTop) || 0, lebar = kv.clientWidth - 16, y = kv.offsetTop - m + 6, y0 = y;
    [L.filter(function (e) { return e.classList.contains('dvc'); }), L.filter(function (e) { return !e.classList.contains('dvc'); })].forEach(function (B) {
      if (!B.length) return; var sisa = lebar, x; B.forEach(function (e) { e.classList.add('baris-hp'); });
      B.forEach(function (e, i) { e.style.maxWidth = sisa + 'px'; sisa -= e.offsetWidth + (i < B.length - 1 ? 6 : 0); });
      x = 8 + Math.max(0, sisa / 2); var t = Math.max.apply(null, B.map(function (e) { return e.offsetHeight; }));
      B.forEach(function (e) { e.style.left = Math.round(x) + 'px'; e.style.setProperty('top', Math.round(y + (t - e.offsetHeight) / 2) + 'px', 'important'); x += e.offsetWidth + 6; }); y += t + 6;
    });
    turun(Math.round(y - y0 + 2));
    var a = document.querySelector('.kw>.adc.baris-hp>div'), on = a && a.querySelector('.on'); if (on && a.scrollWidth > a.clientWidth) a.scrollLeft = on.offsetLeft - a.offsetLeft - (a.clientWidth - on.offsetWidth) / 2;
  }
  var pantauEd = null, diamati = null, antreEd = false;
  function segarEditor() {
    if (antreEd) return; antreEd = true; requestAnimationFrame(function () { antreEd = false; panelTombol(); letakkan(); });
  }
  function pasangEditor() {
    var kw = document.querySelector('.ed .kw'); if (kw === diamati) return;
    if (pantauEd) { pantauEd.m.disconnect(); if (pantauEd.r) pantauEd.r.disconnect(); pantauEd = null; }
    diamati = kw; if (!kw) return;
    var m = new MutationObserver(segarEditor);
    var hp = kw.querySelector('.hpb');
    if (hp) m.observe(hp, { attributes: true, attributeFilter: ['style', 'class'] });
    ['adc', 'smk', 'dvc'].forEach(function (c) { var e = kw.querySelector(':scope>.' + c); if (e) m.observe(e, { childList: true, attributes: true, attributeFilter: ['hidden'] }); });
    var r = window.ResizeObserver ? new ResizeObserver(segarEditor) : null; if (r) { r.observe(kw); if (hp) r.observe(hp); }
    pantauEd = { m: m, r: r }; segarEditor(); setTimeout(segarEditor, 600);
  }

  /* ---------- pratinjau: pilihan ukuran jadi satu tombol */
  function ukuran() {
    Array.from(document.querySelectorAll('.pv-u:not([data-ringkas])')).forEach(function (p) {
      var L = Array.from(p.querySelectorAll('[data-uk]')); if (!L.length) return; p.setAttribute('data-ringkas', '1');
      var on = L.filter(function (x) { return x.classList.contains('on'); })[0] || L[0], b = document.createElement('button'); b.type = 'button'; b.className = 'pv-pilih'; b.setAttribute('data-ukuran', '1'); b.textContent = on.textContent + ' ▾'; b.setAttribute('aria-label', 'Ukuran layar: ' + on.textContent);
      L.forEach(function (x) { x.hidden = true; x.addEventListener('click', function () { b.textContent = x.textContent + ' ▾'; b.setAttribute('aria-label', 'Ukuran layar: ' + x.textContent); }); }); p.insertBefore(b, p.firstChild);
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ukuran],[data-ciut],[data-panel]'); if (!t) return;
    if (t.hasAttribute('data-ciut')) { try { localStorage.setItem('ud_ciut', ciutKini() ? '0' : '1'); } catch (x) { } samping(); return; }
    if (t.hasAttribute('data-panel')) { var ed = t.closest('.ed'); ed.classList.toggle('smb'); panelTombol(); return; }
    var L = Array.from(t.parentNode.querySelectorAll('[data-uk]'));
    Menu.buka(t, L.map(function (x) { return { ik: x.classList.contains('on') ? 'centang' : /Tablet/.test(x.textContent) ? 'tablet' : /Laptop/.test(x.textContent) ? 'layar' : 'hp', t: x.textContent, f: function () { x.click(); } }; }));
  });

  /* satu pemantau untuk halaman yang digambar ulang */
  var antreDom = false;
  new MutationObserver(function () {
    if (antreDom) return; antreDom = true;
    requestAnimationFrame(function () { antreDom = false; if (document.querySelector('.nav-hp') && !document.querySelector('.nav-hp i.ind')) penanda(false); if (document.querySelector('.rangka .sisi') && !document.querySelector('.ciut-tb')) samping(); pasangEditor(); ukuran(); });
  }).observe(document.body, { childList: true, subtree: true });

  return { tab: function () { kecil(false, true); penanda(true); }, letakkan: letakkan, kecil: kecil };
})();
