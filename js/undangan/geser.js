/* geser.js — v2.13.0: memilih, menggeser, dan mengubah ukuran elemen yang diizinkan. Fungsi ini berdiri sendiri karena juga dikirim ke dalam bingkai
   terisolasi Template AI, jadi tidak boleh memakai apa pun dari luar.
   o = {doc, daftar(): [{id, el, izin, nama}], lebar(): px untuk 100%, saatPilih(id, info), saatUbah(id, {dx, dy, s}, info), utuh: pemilih elemen penting} */
function GESER(o) {
  'use strict';
  var d = o.doc, w = d.defaultView, pil = null, gerak = null, mati = false, kotak = d.createElement('div'), garis = [d.createElement('i'), d.createElement('i')], gaya = d.createElement('style'), raf = 0;
  gaya.textContent = '.gsr-k{position:fixed;z-index:2147483000;border:2px solid #3F6FCB;border-radius:4px;pointer-events:none;box-sizing:border-box;box-shadow:0 0 0 1px rgba(255,255,255,.8)}.gsr-k[hidden],.gsr-g[hidden]{display:none!important}.gsr-k b{position:absolute;right:-17px;bottom:-17px;width:34px;height:34px;pointer-events:auto;touch-action:none;cursor:nwse-resize;background:radial-gradient(circle,#3F6FCB 0 8px,#fff 8px 11px,transparent 12px)}.gsr-g{position:fixed;z-index:2147482999;background:#E0457B;pointer-events:none}.gsr-t{touch-action:none!important;cursor:move!important}';
  kotak.className = 'gsr-k'; kotak.hidden = true; var gagang = d.createElement('b'); kotak.appendChild(gagang); garis.forEach(function (g) { g.className = 'gsr-g'; g.hidden = true; }); d.head.appendChild(gaya); d.body.appendChild(kotak); garis.forEach(function (g) { d.body.appendChild(g); });
  function cari(id) { return o.daftar().filter(function (x) { return x.id === id; })[0]; }
  function kena(x, y) { var L = o.daftar(), E = d.elementsFromPoint(x, y); for (var i = 0; i < E.length; i++) { if (kotak.contains(E[i])) continue; for (var e = E[i]; e && e !== d.body; e = e.parentElement) { for (var j = 0; j < L.length; j++) if (L[j].el === e && L[j].izin.length) return L[j]; } } return null; }
  function letak() { if (mati) return; raf = 0; if (!pil || !pil.el.isConnected) { if (pil) { var b = cari(pil.id); if (b) { pil = b; tandai(true); } } if (!pil || !pil.el.isConnected) { kotak.hidden = true; return; } } var r = pil.el.getBoundingClientRect(), s = kotak.style; kotak.hidden = !r.width; s.left = r.left - 3 + 'px'; s.top = r.top - 3 + 'px'; s.width = r.width + 6 + 'px'; s.height = r.height + 6 + 'px'; gagang.hidden = !bisa('resize') && !bisa('fontSize'); gagang.style.display = gagang.hidden ? 'none' : ''; }
  function minta() { if (!raf) raf = w.requestAnimationFrame(letak); }
  function bisa(z) { return pil && pil.izin.indexOf(z) > -1; }
  function tandai(on) { if (pil) pil.el.classList.toggle('gsr-t', on && bisa('move')); }
  function pilih(x, diam) { if (pil && x && pil.id === x.id) { pil = x; tandai(true); return minta(); } tandai(false); pil = x; tandai(true); letak(); if (!diam) o.saatPilih(x ? x.id : '', x ? info() : null); }
  function px(v) { var a = String(v || '').split(/\s+/); return [parseFloat(a[0]) || 0, parseFloat(a[1]) || 0]; }
  function info() {
    var r = pil.el.getBoundingClientRect(), W = d.documentElement.clientWidth, P = []; if (r.left < -2 || r.right > W + 2) P.push('luar'); else if (r.left < W * .025 || r.right > W * .975) { if (r.width < W * .9) P.push('tepi'); }
    if (o.utuh) Array.prototype.forEach.call(d.querySelectorAll(o.utuh), function (e) { if (e === pil.el || e.contains(pil.el) || pil.el.contains(e)) return; var q = e.getBoundingClientRect(), a = Math.min(r.right, q.right) - Math.max(r.left, q.left), b = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (q.width && a > 6 && b > 6 && P.indexOf('tumpuk') < 0) P.push('tumpuk'); });
    return { peringatan: P, izin: pil.izin, nama: pil.nama || '' };
  }
  function pandu(r) {      // garis bantu: tengah layar, batas aman, dan tengah elemen lain
    var W = d.documentElement.clientWidth, cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, X = [[W / 2, cx], [W * .05, r.left], [W * .95, r.right]], Y = [], bx = null, by = null;
    o.daftar().forEach(function (x) { if (x.el === pil.el || x.el.contains(pil.el) || pil.el.contains(x.el)) return; var q = x.el.getBoundingClientRect(); if (!q.width || q.bottom < 0 || q.top > w.innerHeight) return; X.push([(q.left + q.right) / 2, cx]); Y.push([(q.top + q.bottom) / 2, cy]); });
    X.forEach(function (p) { var t = p[0] - p[1]; if (Math.abs(t) < 6 && (!bx || Math.abs(t) < Math.abs(bx[0]))) bx = [t, p[0]]; }); Y.forEach(function (p) { var t = p[0] - p[1]; if (Math.abs(t) < 5 && (!by || Math.abs(t) < Math.abs(by[0]))) by = [t, p[0]]; });
    garis[0].hidden = !bx; garis[1].hidden = !by; if (bx) garis[0].style.cssText = 'left:' + bx[1] + 'px;top:0;width:1px;height:100%'; if (by) garis[1].style.cssText = 'top:' + by[1] + 'px;left:0;height:1px;width:100%'; return [bx ? bx[0] : 0, by ? by[0] : 0];
  }
  function mulai(e) {
    if (mati || e.button > 0) return; if (e.target === gagang) { e.preventDefault(); e.stopPropagation(); var r = pil.el.getBoundingClientRect(), c = [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; gerak = { j: 's', c: c, r0: Math.max(20, Math.hypot(e.clientX - c[0], e.clientY - c[1])), s0: parseFloat(w.getComputedStyle(pil.el).scale) || 1, s: 1, id: e.pointerId }; try { gagang.setPointerCapture(e.pointerId); } catch (x) { } return; }
    var x = kena(e.clientX, e.clientY), sama = pil && x && pil.id === x.id; if (!x) { if (e.pointerType === 'mouse') pilih(null); else gerak = { j: 'ketuk', x: e.clientX, y: e.clientY, kosong: 1, id: e.pointerId }; return; }
    if (e.pointerType !== 'mouse' && !sama) { gerak = { j: 'ketuk', x: e.clientX, y: e.clientY, t: x, id: e.pointerId }; return; }       // sentuhan pertama memilih, supaya halaman tetap bisa digulir
    pilih(x); if (!bisa('move')) return; e.preventDefault(); var t = px(w.getComputedStyle(pil.el).translate); gerak = { j: 'm', x: e.clientX, y: e.clientY, t: t, k: skala(pil.el), id: e.pointerId, dx: 0, dy: 0 }; try { pil.el.setPointerCapture(e.pointerId); } catch (y) { }
  }
  /* wadah yang diperkecil (pratinjau berskala atau zoom) ikut dihitung */
  function skala(el) { var p = el.offsetParent || d.body, r = p.getBoundingClientRect(); return p.offsetWidth && r.width ? r.width / p.offsetWidth : 1; }
  function jalan(e) {
    if (!gerak || (gerak.id !== undefined && e.pointerId !== gerak.id)) return; if (gerak.j === 'ketuk') { if (Math.hypot(e.clientX - gerak.x, e.clientY - gerak.y) > 9) gerak = null; return; } e.preventDefault();
    if (gerak.j === 's') { gerak.s = Math.max(.3, Math.min(3, Math.hypot(e.clientX - gerak.c[0], e.clientY - gerak.c[1]) / gerak.r0)); pil.el.style.scale = gerak.s0 * gerak.s; return letak(); }
    var dx = e.clientX - gerak.x, dy = e.clientY - gerak.y; if (!gerak.jadi && Math.hypot(dx, dy) < 4) return; gerak.jadi = 1; var pasang = function (a, b) { pil.el.style.translate = (gerak.t[0] + a / gerak.k) + 'px ' + (gerak.t[1] + b / gerak.k) + 'px'; }; pasang(dx, dy); var g = pandu(pil.el.getBoundingClientRect()); if (g[0] || g[1]) { dx += g[0]; dy += g[1]; pasang(dx, dy); } gerak.dx = dx; gerak.dy = dy; letak();
  }
  function usai(e) {
    var g = gerak; if (!g || (g.id !== undefined && e.pointerId !== g.id)) return; gerak = null; garis.forEach(function (x) { x.hidden = true; }); if (g.j === 'ketuk') { if (e.type === 'pointerup') pilih(g.kosong ? null : g.t); return; } if (g.j === 'm' && !g.jadi) return;
    var L = o.lebar(), n = g.j === 's' ? { dx: 0, dy: 0, s: g.s } : { dx: g.dx / g.k / L * 100, dy: g.dy / g.k / L * 100, s: 1 }; o.saatUbah(pil.id, n, info()); minta();
  }
  function tuts(e) { if (!pil || mati || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; var A = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (e.key === 'Escape') return pilih(null); if (!A || !bisa('move')) return; e.preventDefault(); var k = e.shiftKey ? 2 : .5; o.saatUbah(pil.id, { dx: A[0] * k, dy: A[1] * k, s: 1 }, info()); minta(); }
  function tahan(e) { if (mati) return; e.preventDefault(); e.stopPropagation(); }
  d.addEventListener('pointerdown', mulai, true); d.addEventListener('pointermove', jalan, { capture: true, passive: false }); d.addEventListener('pointerup', usai, true); d.addEventListener('pointercancel', usai, true); d.addEventListener('click', tahan, true); d.addEventListener('dragstart', tahan, true); d.addEventListener('keydown', tuts); d.addEventListener('scroll', minta, true); w.addEventListener('resize', minta); if (d.fonts && d.fonts.ready) d.fonts.ready.then(minta);
  return { pilih: function (id, diam) { pilih(id ? cari(id) || null : null, diam); if (pil && pil.el.scrollIntoView && !diam) { var r = pil.el.getBoundingClientRect(); if (r.bottom < 40 || r.top > w.innerHeight - 40) pil.el.scrollIntoView({ block: 'center' }); } }, segar: function () { if (pil) { var x = cari(pil.id); pil = x || null; tandai(true); } minta(); }, periksa: function () { return pil ? info() : null; }, jeda: function (v) { mati = v; if (v) { tandai(false); kotak.hidden = true; } else { tandai(true); letak(); } }, akhir: function () { mati = true; d.removeEventListener('pointerdown', mulai, true); d.removeEventListener('pointermove', jalan, { capture: true }); d.removeEventListener('pointerup', usai, true); d.removeEventListener('pointercancel', usai, true); d.removeEventListener('click', tahan, true); d.removeEventListener('dragstart', tahan, true); d.removeEventListener('keydown', tuts); d.removeEventListener('scroll', minta, true); w.removeEventListener('resize', minta); [kotak, gaya].concat(garis).forEach(function (x) { x.remove(); }); } };
}
