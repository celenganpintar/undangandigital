// Musik, font, dan gambar bergerak lewat CDN Vercel. Isi berkas tidak pernah berubah, jadi aman disimpan lama.
const gas = require('./_gas');
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', json: 'application/json', mp3: 'audio/mpeg', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };
const jalan = new Map();
const ambil = (id) => { if (!jalan.has(id)) jalan.set(id, gas('publik.berkas', { id }, 25000).finally(() => jalan.delete(id))); return jalan.get(id); };
module.exports = async (req, res) => {
  const id = String(req.query.id || ''); if (!/^[\w-]{10,80}$/.test(id)) return res.status(400).end();
  try {
    const d = await ambil(id);
    res.setHeader('Content-Type', MIME[d.format] || 'application/octet-stream'); res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox"); res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    res.status(200).send(Buffer.from(d.b64, 'base64'));
  } catch (e) { const hilang = e.code === 'TIDAK_ADA'; res.setHeader('Cache-Control', hilang ? 'public, max-age=0, s-maxage=60' : 'no-store'); res.status(hilang ? 404 : 502).end(); }
};
