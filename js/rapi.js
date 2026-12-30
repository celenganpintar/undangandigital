/* rapi.js — perilaku tampilan saja (v2.17): menu bawah mengambang, judul kecil saat digulir, menu samping ringkas,
   panel editor yang bisa ditutup, pemilih halaman di samping bingkai HP, dan pilihan ukuran pratinjau. Tidak menyentuh data. */
var Rapi = (function () {
  var tenang = matchMedia('(prefers-reduced-motion: reduce)'), yLama = 0, antre = false, lama = null, gerak = null;

  /* ---------- menu bawah: penanda tab yang mengecil, meluncur, lalu membesar */
  function penanda(animasi) {
    var n = document.querySelector('.nav-hp'); if (!n) return; var on = n.querySelector('.on'), i = n.querySelector('i.ind');
    if (!i) { i = document.createElement('i'); i.className = 'ind'; i.setAttribute('aria-hidden', 'true'); n.insertBefore(i, n.firstChild); animasi = false; lama = null; }
    if (!on || !on.offsetWidth) { i.style.opacity = 0; return; }
    var x = on.offsetLeft, w = on.offsetWidth, a = lama; lama = { x: x, w: w };
    if (gerak) { gerak.cancel(); gerak = null; }
    i.style.opacity = 1; i.style.width = w + 'px'; i.style.transform = 'translateX(' + x + 'px)';
    if (!animasi || !a || a.x === x || tenang.matches || !i.animate) return;
    var t = function (px, s) { return 'translateX(' + px + 'px) scale(' + s + ')'; };
    gerak = i.animate([{ transform: t(a.x, '1,1'), width: a.w + 'px' }, { transform: t(a.x, '.66,.7'), width: a.w + 'px', offset: .22 }, { transform: t((a.x + x) / 2, '1.25,.46'), width: w + 'px', offset: .52 }, { transform: t(x, '.7,.74'), width: w + 'px', offset: .76 }, { transform: t(x, '1,1'), width: w + 'px' }], { duration: 440, easing: 'cubic-bezier(.45,.05,.25,1)' });
  }
  function kecil(v) {
    var n = document.querySelector('.nav-hp'); if (!n || n.classList.contains('kecil') === v) return;
    n.classList.toggle('kecil', v); penanda(false); setTimeout(function () { penanda(false); }, 260);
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
  addEventListener('hashchange', function () { yLama = 0; kecil(false); var p = document.querySelector('.judul-kecil'); if (p) p.classList.remove('tampil'); });
  document.addEventListener('focusin', function (e) { if (e.target.closest && e.target.closest('.nav-hp')) kecil(false); });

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
  function letakkan() {
    var kw = document.querySelector('.ed .kw'); if (!kw) return; var hp = kw.querySelector('.kanvas .hpb'), els = [kw.querySelector(':scope>.smk'), kw.querySelector(':scope>.adc')].filter(Boolean);
    var lepas = function () { els.forEach(function (e) { e.classList.remove('tegak'); e.style.left = e.style.top = ''; }); };
    lepas(); if (!hp || innerWidth <= 900) return;
    var k = kw.getBoundingClientRect(), r = hp.getBoundingClientRect(), ruang = r.left - k.left;
    var tampil = els.filter(function (e) { return !e.hidden; }); tampil.forEach(function (e) { e.classList.add('tegak'); });
    var w = 0, t = 0; tampil.forEach(function (e) { w = Math.max(w, e.offsetWidth); t += e.offsetHeight + 10; });
    if (!r.width || ruang < w + 36 || t > k.height - 80) return lepas();
    var y = Math.max(70, Math.min(r.top - k.top + 24, k.height - t - 10));
    tampil.forEach(function (e) { e.style.left = Math.round(ruang - w - 16 + (w - e.offsetWidth) / 2) + 'px'; e.style.top = Math.round(y) + 'px'; y += e.offsetHeight + 10; });
  }
  var pantauEd = null, diamati = null, antreEd = false;
  function segarEditor() {
    if (antreEd) return; antreEd = true; requestAnimationFrame(function () { antreEd = false; panelTombol(); letakkan(); });
  }
  function pasangEditor() {
    var kw = document.querySelector('.ed .kw'); if (kw === diamati) return;
    if (pantauEd) { pantauEd.m.disconnect(); if (pantauEd.r) pantauEd.r.disconnect(); pantauEd = null; }
    diamati = kw; if (!kw) return;
    var m = new MutationObserver(function (L) { if (L.some(function (x) { var t = x.target; return !(t.classList && (t.classList.contains('tegak') || t.classList.contains('smk') || t.classList.contains('tutup-panel'))) || x.type === 'childList'; })) segarEditor(); });
    var hp = kw.querySelector('.hpb'), adc = kw.querySelector('.adc');
    if (hp) m.observe(hp, { attributes: true, attributeFilter: ['style', 'class'] });
    if (adc) m.observe(adc, { childList: true, attributes: true, attributeFilter: ['hidden'] });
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

  return { tab: function () { kecil(false); penanda(true); }, letakkan: letakkan };
})();
