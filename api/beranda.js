// Setelan halaman depan dan desain contoh template (?t=id), disimpan sebentar di jaringan Vercel agar pengunjung tidak menunggu Google Sheets.
const gas = require('./_gas');
module.exports = async (req, res) => {
  try { const t = String(req.query.t || ''), d = t ? await gas('publik.templat', { id: t.slice(0, 60) }) : await gas('auth.config', {}); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=86400'); res.status(200).json(d); } catch (e) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({}); }
};
