// Tanda pengenal perangkat untuk undangan privat. Disimpan sebagai cookie dari server karena Safari menghapus simpanan buatan halaman setelah 7 hari.
module.exports = (req, res) => {
  const sah = (v) => (/^[A-Za-z0-9]{16,32}$/.test(v || '') ? v : ''), ada = sah((/(?:^|;\s*)ud_alat=([A-Za-z0-9]+)/.exec(req.headers.cookie || '') || [])[1]), id = ada || sah(String(req.query.id || ''));
  res.setHeader('Cache-Control', 'no-store'); if (!id) return res.status(400).json({ id: '' });
  res.setHeader('Set-Cookie', `ud_alat=${id}; Path=/; Max-Age=34560000; SameSite=Lax; Secure; HttpOnly`); res.status(200).json({ id });
};
