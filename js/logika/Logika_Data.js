/* Logika_Data.gs — jenis acara bawaan: kolom isian, bagian, dan teks awalnya. */
var CC = typeof CC === 'undefined' ? {} : CC;
CC.JENIS_BAWAAN = (function () {
  var K = function (k, label, tipe, wajib) { return { k: k, label: label, tipe: tipe || 'teks', wajib: wajib ? 1 : 0 }; };
  var umum = [K('tanggal', 'Tanggal acara', 'tanggal', 1), K('jam', 'Jam mulai', 'jam', 1), K('jam_selesai', 'Jam selesai', 'jam'), K('tempat', 'Nama tempat', 'teks', 1), K('alamat', 'Alamat lengkap', 'paragraf'), K('peta', 'Tautan Google Maps', 'tautan'), K('foto_utama', 'Foto utama', 'foto')];
  var satu = function (j) { return [{ judul: j, tanggal: '{{tanggal}}', mulai: '{{jam}}', selesai: '{{jam_selesai}}', tempat: '{{tempat}}', alamat: '{{alamat}}', peta: '{{peta}}' }]; };
  return [
    {
      id: 'pernikahan', nama: 'Pernikahan', format_judul: '{{panggilan_pria}} & {{panggilan_wanita}}', sebutan: 'Pernikahan', urutan: 1,
      skema: [K('panggilan_pria', 'Nama panggilan pria', 'teks', 1), K('nama_pria', 'Nama lengkap pria', 'teks', 1), K('ortu_pria', 'Orang tua pria'), K('foto_pria', 'Foto pria', 'foto'), K('panggilan_wanita', 'Nama panggilan wanita', 'teks', 1), K('nama_wanita', 'Nama lengkap wanita', 'teks', 1), K('ortu_wanita', 'Orang tua wanita'), K('foto_wanita', 'Foto wanita', 'foto'),
        K('tanggal', 'Tanggal acara', 'tanggal', 1), K('jam', 'Jam akad', 'jam', 1), K('jam_selesai', 'Akad selesai', 'jam'), K('tempat', 'Tempat akad', 'teks', 1), K('alamat', 'Alamat akad', 'paragraf'), K('peta', 'Tautan Google Maps akad', 'tautan'),
        K('tanggal_resepsi', 'Tanggal resepsi', 'tanggal'), K('jam_resepsi', 'Jam resepsi', 'jam'), K('jam_resepsi_selesai', 'Resepsi selesai', 'jam'), K('tempat_resepsi', 'Tempat resepsi'), K('alamat_resepsi', 'Alamat resepsi', 'paragraf'), K('peta_resepsi', 'Tautan Google Maps resepsi', 'tautan'), K('foto_utama', 'Foto utama (berdua)', 'foto')],
      bagian: ['sampul', 'utama', 'pembuka', 'tokoh', 'hitung', 'cerita', 'lokasi', 'susunan', 'galeri', 'dresscode', 'rsvp', 'amplop', 'ucapan', 'penutup'],
      bawaan: {
        ayat: 'Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.', sumber: 'QS. Ar-Rum: 21',
        tokoh: [{ foto: 'acara:foto_pria', nama: '{{nama_pria}}', ket: 'Putra dari\n{{ortu_pria}}' }, { foto: 'acara:foto_wanita', nama: '{{nama_wanita}}', ket: 'Putri dari\n{{ortu_wanita}}' }],
        lokasi: [satu('Akad Nikah')[0], { judul: 'Resepsi', tanggal: '{{tanggal_resepsi}}', mulai: '{{jam_resepsi}}', selesai: '{{jam_resepsi_selesai}}', tempat: '{{tempat_resepsi}}', alamat: '{{alamat_resepsi}}', peta: '{{peta_resepsi}}' }],
        susunan: [{ jam: '{{jam}}', judul: 'Akad Nikah', ket: '{{tempat}}' }, { jam: '{{jam_resepsi}}', judul: 'Resepsi', ket: '{{tempat_resepsi}}' }]
      }
    },
    {
      id: 'khitanan', nama: 'Khitanan', format_judul: '{{panggilan_anak}}', sebutan: 'Walimatul Khitan', urutan: 2,
      skema: [K('panggilan_anak', 'Nama panggilan anak', 'teks', 1), K('nama_anak', 'Nama lengkap anak', 'teks', 1), K('ortu', 'Nama orang tua', 'teks', 1)].concat(umum), bagian: ['sampul', 'utama', 'pembuka', 'tokoh', 'hitung', 'lokasi', 'galeri', 'rsvp', 'ucapan', 'penutup'],
      bawaan: { ayat: 'Dengan memohon rahmat dan rida Allah SWT, kami bermaksud menyelenggarakan syukuran khitanan putra kami.', sumber: '', tokoh: [{ foto: 'acara:foto_utama', nama: '{{nama_anak}}', ket: 'Putra dari\n{{ortu}}' }], lokasi: satu('Syukuran Khitanan'), susunan: [{ jam: '{{jam}}', judul: 'Syukuran', ket: '{{tempat}}' }] }
    },
    {
      id: 'aqiqah', nama: 'Aqiqah', format_judul: '{{panggilan_anak}}', sebutan: 'Tasyakuran Aqiqah', urutan: 3,
      skema: [K('panggilan_anak', 'Nama panggilan bayi', 'teks', 1), K('nama_anak', 'Nama lengkap bayi', 'teks', 1), K('tanggal_lahir', 'Tanggal lahir', 'tanggal'), K('ortu', 'Nama orang tua', 'teks', 1)].concat(umum), bagian: ['sampul', 'utama', 'pembuka', 'tokoh', 'hitung', 'lokasi', 'galeri', 'rsvp', 'ucapan', 'penutup'],
      bawaan: { ayat: 'Segala puji bagi Allah yang telah menganugerahkan kepada kami seorang buah hati. Kami mengundang Bapak/Ibu/Saudara/i untuk turut mendoakan.', sumber: '', tokoh: [{ foto: 'acara:foto_utama', nama: '{{nama_anak}}', ket: 'Lahir {{tanggal_lahir|sedang}}\nBuah hati dari {{ortu}}' }], lokasi: satu('Tasyakuran Aqiqah'), susunan: [{ jam: '{{jam}}', judul: 'Tasyakuran', ket: '{{tempat}}' }] }
    },
    {
      id: 'ulang-tahun', nama: 'Ulang Tahun', format_judul: '{{panggilan}}', sebutan: 'Perayaan Ulang Tahun', urutan: 4,
      skema: [K('panggilan', 'Nama panggilan', 'teks', 1), K('nama', 'Nama lengkap', 'teks', 1), K('usia', 'Ulang tahun ke-')].concat(umum), bagian: ['sampul', 'utama', 'pembuka', 'tokoh', 'hitung', 'lokasi', 'galeri', 'dresscode', 'rsvp', 'ucapan', 'penutup'],
      bawaan: { ayat: 'Hari istimewa akan lebih bermakna dengan kehadiran orang-orang terdekat. Kami menantikan kehadiran Anda.', sumber: '', tokoh: [{ foto: 'acara:foto_utama', nama: '{{nama}}', ket: 'Ulang tahun ke-{{usia}}' }], lokasi: satu('Pesta Ulang Tahun'), susunan: [{ jam: '{{jam}}', judul: 'Acara dimulai', ket: '{{tempat}}' }] }
    }
  ];
})();
CC.barisJenis = function (j) { return { id: j.id, nama: j.nama, format_judul: j.format_judul, sebutan: j.sebutan, skema_isian: JSON.stringify(j.skema), bagian_bawaan: JSON.stringify(j.bagian), bawaan: JSON.stringify(j.bawaan), status: 'AKTIF', urutan: j.urutan }; };
