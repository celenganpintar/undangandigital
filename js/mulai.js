/* mulai.js — menyalakan aplikasi. Dengan sesi aktif, layar langsung tampil dari data tersimpan lalu disegarkan di latar. */
(function () {
  function jalan() {
    window.addEventListener('hashchange', function () { Router.tampil(); }); Sesi.muat();
    if (!Sesi.token) return Router.tampil();
    var segar = function () { return panggil('auth.boot', {}, { baca: true, diam: true }).then(function (r) { var lama = JSON.stringify(Sesi.boot); Sesi.setBoot(r.data); if (lama !== JSON.stringify(r.data)) { if ($('#isi')) { gambarRangka(); tandaiNav(Router.id); } return true; } }); };
    if (Sesi.boot) { Data.pulihkan(); Router.tampil(); segar().then(function (u) { if (u && $('#isi')) Router.tampil(); awalSiap(); }).catch(function () { }); return; }
    var s = [['auth.boot', {}], ['undangan.list', {}], ['jenis.list', {}], ['template.list', {}], ['aset.list', {}]];
    panggil('batch', { calls: s.map(function (x) { return { action: x[0], payload: x[1] }; }) }, { baca: true }).then(function (r) { if (!r.data[0].ok) { if (r.data[0].error.code === 'AUTH') return akhiriSesi(); throw new Error(r.data[0].error.message); } Sesi.setBoot(r.data[0].data); s.slice(1).forEach(function (x, i) { if (r.data[i + 1].ok) Data.isi(x[0], x[1], r.data[i + 1].data); }); Router.tampil(); awalSiap(); }).catch(function (e) { $('#app').innerHTML = '<div class="muat-awal" style="flex-direction:column"><p>' + esc(e.message) + '</p><button class="tb u" onclick="location.reload()">Coba lagi</button></div>'; });
  }
  if (KONFIG.DEMO) muatSkrip('js/demo.js').then(function () { return Demo.siap(); }).then(jalan, function (e) { $('#app').textContent = e.message; });
  else { try { if (!sessionStorage.getItem('ud_w')) { sessionStorage.setItem('ud_w', 1); fetch(KONFIG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(function () { }); } } catch (e) { } jalan(); }
  if ('serviceWorker' in navigator && !KONFIG.DEMO && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
})();
