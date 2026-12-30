/* animasi.js (v2.15.0) — pilihan gerak per perangkat: '' (bawaan, perilaku lama), 'auto', 'aktif', 'mati'.
   Urutan: pilihan orang yang sedang melihat > setelan desain (tema.gerak) > perilaku lama. */
var Gerakan = (function () {
  var SAH = ['', 'auto', 'aktif', 'mati'];
  function ambil() { try { var v = localStorage.getItem('ud_gerak') || ''; return SAH.indexOf(v) > -1 ? v : ''; } catch (e) { return ''; } }
  function redup() { try { return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function mode(d) { var v = ambil() || (d && ((d.tema && d.tema.gerak) || d.gerak)) || ''; return SAH.indexOf(v) > -1 ? v : ''; }
  /* mesin bawaan selama ini selalu bergerak, jadi '' tidak pernah mematikan */
  function mati(d) { var m = mode(d); return m === 'mati' || (m === 'auto' && redup()); }
  /* untuk bagian yang selama ini mengikuti perangkat (Template AI, tampilan aplikasi) */
  function kirim(d) { var m = mode(d); return m === 'auto' ? '' : m; }
  function tandai(d) { var h = document.documentElement, m = mode(d); h.classList.toggle('gerak-aktif', m === 'aktif'); h.classList.toggle('gerak-mati', mati(d)); }
  function pasang(v) { try { if (v && SAH.indexOf(v) > -1) localStorage.setItem('ud_gerak', v); else localStorage.removeItem('ud_gerak'); } catch (e) { } tandai(); }
  if (typeof document !== 'undefined') tandai();
  return { ambil: ambil, mode: mode, mati: mati, kirim: kirim, tandai: tandai, pasang: pasang, redup: redup, PILIHAN: [['', 'Bawaan'], ['auto', 'Otomatis (ikut perangkat)'], ['aktif', 'Selalu Aktif'], ['mati', 'Nonaktif']] };
})();
