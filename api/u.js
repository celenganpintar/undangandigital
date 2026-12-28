// Halaman undangan di Vercel: pratinjau WhatsApp per undangan dan desain yang sudah menempel di halaman.
const fs = require('fs'), path = require('path'), gas = require('./_gas');
const simpan = new Map(), jalan = new Map(), muatAkhir = new Map(); let html;
/* Banyak tamu membuka link pada saat yang sama: satu permintaan ke Apps Script dipakai bersama. */
function ambil(slug) {
  if (jalan.has(slug)) return jalan.get(slug);
  const j = gas('publik.desain', { slug }).then((d) => {
    if (simpan.size > 300) simpan.clear(); simpan.set(slug, { t: Date.now(), d });
    /* Hanya setelan loading yang diingat lebih lama, bukan isi undangan. Dipakai bila Apps Script sedang tidak menjawab. */
    const T = d && d.desain && d.desain.tema, m = d && d.keadaan === 'PRIVAT' ? d.muat || null : T && T.muat && T.muat.on ? muatDari(d.desain) : null;
    if (muatAkhir.size > 300) muatAkhir.clear(); if (m && /^(ADA|PRIVAT)$/.test(d.keadaan)) muatAkhir.set(slug, { t: Date.now(), m }); else muatAkhir.delete(slug);
    return d;
  }).finally(() => jalan.delete(slug));
  jalan.set(slug, j); return j;
}
/* sama dengan CC.util.muat di Logika_Util: hanya bagian yang boleh tampil sebelum undangan dibuka */
function muatDari(d) {
  const a = d.acara || {}, T = d.tema || {}, isi = (t) => String(t || '').replace(/\{\{\s*([a-z0-9_]+)[^}]*\}\}/g, (m, k) => (/^\d{4}-\d\d-\d\d$/.test(a[k] || '') ? '' : String(a[k] || '')));
  const ini = [a.panggilan_pria, a.panggilan_wanita, a.panggilan_anak, a.panggilan].map((n) => String(n || '').trim().charAt(0).toUpperCase()).filter(Boolean).slice(0, 2).join(' & ');
  return { m: T.muat, teks: isi(T.muat.teks).trim().slice(0, 200), ini, warna: T.warna || {}, font: { judul: (T.font || {}).judul || '' } };
}
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
// Hanya untuk gambar pratinjau, tanpa membuka link atau mendaftarkan perangkat tamu.
async function gambarWA(nama, res) {
  res.setHeader('Cache-Control', 'no-store');
  const m = typeof nama === 'string' && /^([\w-]{10,80})\.jpg$/.exec(nama);
  if (!m) return res.status(400).end();
  const id = m[1];
  const jpeg = b => b && b.length > 4 && b[0] === 255 && b[1] === 216 && b[2] === 255 &&
    b[b.length - 2] === 255 && b[b.length - 1] === 217;
  let foto;
  // Jalur cepat hanya untuk ID yang sudah diberikan oleh publik.desain.
  const dikenal = [...simpan.values()].some(({ d,t }) => Date.now()-t < 30000 && d && /^(ADA|PRIVAT)$/.test(d.keadaan) && d.gambar === `drv:${id}:jpg:0`);
  if (dikenal) {
    try {
      const r = await fetch(`https://lh3.googleusercontent.com/d/${id}=w1200`, {
        signal: AbortSignal.timeout(1200), redirect: 'error', headers: { Accept: 'image/jpeg' }
      });
      if (r.status === 200 && /^image\/jpeg\b/i.test(r.headers.get('content-type') || '')) foto = Buffer.from(await r.arrayBuffer());
    } catch { /* Gunakan berkas asli jika thumbnail lambat atau ditolak. */ }
  }
  // Jika permintaan tiba di server berbeda, langsung pakai ASET terdaftar seperti api/media.
  if (!jpeg(foto)) {
    try {
      const asli = await gas('publik.berkas', { id }, 8000);
      if (asli.format !== 'jpg') return res.status(404).end();
      foto = Buffer.from(asli.b64, 'base64');
    } catch (e) { return res.status(e.code === 'TIDAK_ADA' ? 404 : 502).end(); }
  }
  if (!jpeg(foto)) return res.status(502).end();
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, immutable');
  return res.status(200).send(foto);
}
module.exports = async (req, res) => {
  const slug = String(req.query.slug || '').toLowerCase(), kode = String(req.query.kode || '');
  if (!slug && !kode && req.query.wa !== undefined) return gambarWA(req.query.wa, res);
  if (!html) html = fs.readFileSync(path.join(process.cwd(), 'u/index.html'), 'utf8');
  let d = null;
  if (/^[a-z0-9-]{3,50}$/.test(slug)) {
    const c = simpan.get(slug);
    if (c && Date.now() - c.t < 30000) d = c.d;
    else { try { d = await ambil(slug); } catch (e) { simpan.delete(slug); d = null; } }   // gagal: browser mengambil sendiri
  }
  let og = '';
  if (d && /^(ADA|PRIVAT)$/.test(d.keadaan)) {
    const g = /^drv:([\w-]+):(jpg|png|webp):0$/.exec(d.gambar || ''), t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d.tanggal || '');
    const tgl = t ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(Date.UTC(+t[1], +t[2] - 1, +t[3]))) : '';
    og = `<meta property="og:type" content="website"><meta property="og:title" content="Undangan ${esc(d.judul)}"><meta property="og:description" content="${esc(tgl ? tgl + '. ' : '')}Ketuk untuk membuka undangan Anda.">`;
    if (g) {
      // Kartu terbitan editor berupa JPEG 1200 × 630. Untuk PRIVAT, GAS tidak mengirim d.desain.
      const kartu = g[2] === 'jpg' && (d.keadaan === 'PRIVAT' || d.desain?.pratinjau?.ref === d.gambar);
      const host = req.headers?.host || '';
      const lokal = kartu && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host) && g[1].length >= 10 && g[1].length <= 80;
      // Satu URL gambar per aset untuk semua tamu, tanpa kode tamu atau cookie.
      const src = lokal ? `https://${host}/api/u?wa=${g[1]}.jpg` : `https://lh3.googleusercontent.com/d/${g[1]}=w1200`;
      og += `<meta property="og:image" content="${src}">`;
      if (kartu) og += '<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">';
      og += `<meta property="og:image:alt" content="Undangan ${esc(d.judul)}">`;
    }
    og += `<meta name="twitter:card" content="${g ? 'summary_large_image' : 'summary'}">`;
  }
  /* warna latar loading buatan sendiri dipasang sejak cat pertama, sebelum skrip berjalan */
  const ml = !d && muatAkhir.get(slug), mk = ml && Date.now() - ml.t < 600000 ? ml.m : null, tm = d ? (d.desain ? d.desain.tema : d.muat ? { muat: d.muat.m, warna: d.muat.warna } : null) : mk ? { muat: mk.m, warna: mk.warna } : null, hx = (v) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '', lt = tm && tm.muat && tm.muat.on ? hx(tm.muat.lt) || hx((tm.warna || {}).latar) : '';
  const kepala = '<base href="/u/">' + (lt ? `<style id="lmb">body,#undangan>#tunggu{background:${lt}!important}</style>` : '') + `<script>window.__VERCEL__=1;window.__LINK__=${json([slug, /^[A-Za-z0-9]{10}$/.test(kode) ? kode : ''])};${d ? 'window.__AWAL__=' + json(d) : mk ? 'window.__MUAT__=' + json(mk) : ''}</script>`;
  // Letakkan OG sebelum data desain yang bisa sangat panjang. Jangan ubah data atau urutan skrip tamu.
  const templat = og ? html.replace(/<!--OG-->[\s\S]*?<!--\/OG-->/, '').replace(/<title>.*?<\/title>/, () => `<title>Undangan ${esc(d.judul)}</title>`) : html;
  const h = templat.replace('<meta charset="utf-8">', () => '<meta charset="utf-8">' + og + kepala);
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'no-store');
  res.status(d && d.keadaan === 'TIDAK_ADA' ? 404 : 200).send(h);
};
