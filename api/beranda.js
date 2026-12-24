// Setelan halaman depan, disimpan sebentar di jaringan Vercel agar pengunjung tidak menunggu Google Sheets.
const gas = require('./_gas');
module.exports = async (req, res) => {
  try { const d = await gas('auth.config', {}); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=86400'); res.status(200).json(d); } catch (e) { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({}); }
};
