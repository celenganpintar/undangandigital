// Halaman undangan di Vercel: pratinjau WhatsApp per undangan dan desain yang sudah menempel di halaman.
const fs = require('fs'), path = require('path'), gas = require('./_gas');
const simpan = new Map(); let html;
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
module.exports = async (req, res) => {
  const slug = String(req.query.slug || '').toLowerCase(), kode = String(req.query.kode || '');
  if (!html) html = fs.readFileSync(path.join(process.cwd(), 'u/index.html'), 'utf8');
  let d = null;
  if (/^[a-z0-9-]{3,50}$/.test(slug)) {
    const c = simpan.get(slug);
    if (c && Date.now() - c.t < 30000) d = c.d;
    else { try { d = await gas('publik.desain', { slug }); if (simpan.size > 300) simpan.clear(); simpan.set(slug, { t: Date.now(), d }); } catch (e) { d = c ? c.d : null; } }   // gagal: browser mengambil sendiri
  }
  let og = '';
  if (d && /^(ADA|PRIVAT)$/.test(d.keadaan)) {
    const g = /^drv:([\w-]+):(jpg|png|webp):0$/.exec(d.gambar || ''), t = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d.tanggal || '');
    const tgl = t ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(Date.UTC(+t[1], +t[2] - 1, +t[3]))) : '';
    og = `<meta property="og:type" content="website"><meta property="og:title" content="Undangan ${esc(d.judul)}"><meta property="og:description" content="${esc(tgl ? tgl + '. ' : '')}Ketuk untuk membuka undangan Anda.">${g ? `<meta property="og:image" content="https://lh3.googleusercontent.com/d/${g[1]}=w1200">` : ''}${g && ((d.desain || {}).pratinjau || {}).ref === d.gambar ? '<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ''}<meta name="twitter:card" content="${g ? 'summary_large_image' : 'summary'}">`;
  }
  /* warna latar loading buatan sendiri dipasang sejak cat pertama, sebelum skrip berjalan */
  const tm = d && (d.desain ? d.desain.tema : d.muat ? { muat: d.muat.m, warna: d.muat.warna } : null), hx = (v) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '', lt = tm && tm.muat && tm.muat.on ? hx(tm.muat.lt) || hx((tm.warna || {}).latar) : '';
  const kepala = '<base href="/u/">' + (lt ? `<style id="lmb">body,#undangan>#tunggu{background:${lt}!important}</style>` : '') + `<script>window.__VERCEL__=1;window.__LINK__=${json([slug, /^[A-Za-z0-9]{10}$/.test(kode) ? kode : ''])};${d ? 'window.__AWAL__=' + json(d) : ''}</script>`;
  let h = html.replace('<meta charset="utf-8">', () => '<meta charset="utf-8">' + kepala);
  if (og) h = h.replace(/<!--OG-->[\s\S]*?<!--\/OG-->/, () => og).replace(/<title>.*?<\/title>/, () => `<title>Undangan ${esc(d.judul)}</title>`);
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', d && d.keadaan === 'ADA' ? 'public, max-age=0, s-maxage=30, stale-while-revalidate=60' : 'no-store');
  res.status(d && d.keadaan === 'TIDAK_ADA' ? 404 : 200).send(h);
};
