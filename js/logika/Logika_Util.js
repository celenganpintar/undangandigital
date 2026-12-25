/* Logika_Util.gs — fungsi bantu murni. Dipakai juga oleh frontend, jadi tidak boleh memanggil layanan Google. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.A = CC.A || {};
CC.galat = function (code, message, fields) { var e = new Error(message); e.code = code; if (fields) e.fields = fields; return e; };
CC.util = {
  HARI: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  BULAN: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  SLUG_SISTEM: ['admin', 'api', 'media', 'css', 'vendor', 'musik', 'ikon', 'index', 'login', 'undangan', 'app', 'assets', 'sw', 'manifest'],
  teks: function (v, maks) { return String(v === null || v === undefined ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, maks || 200); },
  /* 08…, +62…, 62…, 8… → 62…; hasil '' bila kosong, null bila salah */
  wa: function (v) {
    var s = String(v === null || v === undefined ? '' : v).replace(/[^\d]/g, '');
    if (!s) return String(v || '').trim() ? null : '';
    if (s.indexOf('620') === 0) s = '62' + s.slice(3);
    if (s[0] === '0') s = '62' + s.slice(1); else if (s[0] === '8') s = '62' + s;
    return /^62\d{8,13}$/.test(s) ? s : null;
  },
  slug: function (v) {
    var s = String(v || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/&/g, ' dan ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50).replace(/-+$/, '');
  },
  tanggalSah: function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return false; var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; },
  tanggal: function (v, gaya) {
    if (!this.tanggalSah(v)) return '';
    var a = v.split('-').map(Number), hari = this.HARI[new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay()], bl = this.BULAN[a[1] - 1];
    if (gaya === 'angka') return v.slice(8) + ' . ' + v.slice(5, 7) + ' . ' + a[0];
    if (gaya === 'pendek') return a[2] + ' ' + bl.slice(0, 3) + ' ' + a[0];
    if (gaya === 'sedang') return a[2] + ' ' + bl + ' ' + a[0];
    if (gaya === 'hari') return hari; if (gaya === 'tgl') return String(a[2]); if (gaya === 'bulan') return bl; if (gaya === 'tahun') return String(a[0]);
    return hari + ', ' + a[2] + ' ' + bl + ' ' + a[0];
  },
  /* Mengisi {{kolom}} pada teks desain dari data acara. label = tampilkan nama kolom bila kosong (di editor). */
  isi: function (t, acara, label) {
    var self = this; acara = acara || {};
    return String(t === null || t === undefined ? '' : t).replace(/\{\{\s*([a-z0-9_]+)\s*(?:\|\s*([a-z]+)\s*)?\}\}/g, function (m, k, gaya) {
      var v = Object.prototype.hasOwnProperty.call(acara, k) ? acara[k] : '';
      if (v && (gaya || self.tanggalSah(v))) v = self.tanggal(v, gaya) || v;
      return v || (label ? '[' + (label[k] || k.replace(/_/g, ' ')) + ']' : '');
    });
  },
  namaTamu: function (t) { return ((t.sapaan ? t.sapaan + ' ' : '') + t.nama).trim(); },
  /* layar loading buatan sendiri: hanya bagian yang boleh tampil sebelum undangan dibuka. null = pakai bawaan */
  muat: function (d) {
    var m = d && d.tema && d.tema.muat, o, a = (d && d.acara) || {}, T = (d && d.tema) || {}; if (!m || typeof m !== 'object' || !m.on) return null; o = JSON.parse(JSON.stringify(m));
    var ini = [a.panggilan_pria, a.panggilan_wanita, a.panggilan_anak, a.panggilan].map(function (n) { return String(n || '').trim().charAt(0).toUpperCase(); }).filter(Boolean).slice(0, 2).join(' & ');
    return { m: o, teks: this.isi(String(m.teks || ''), a).trim().slice(0, 200), ini: ini, warna: T.warna || {}, font: { judul: (T.font || {}).judul || '' } };
  },
  uid: function (v) { return typeof v === 'string' && /^[A-Za-z0-9_-]{8,48}$/.test(v); },
  json: function (s, d) { try { var o = JSON.parse(s); return o === null || o === undefined ? d : o; } catch (e) { return d; } }
};
