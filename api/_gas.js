// Alamat GAS dibaca dari js/config.js, jadi tidak perlu setelan tambahan di Vercel.
const fs = require('fs'), path = require('path');
let url;
module.exports = async function gas(action, payload, batas) {
  if (!url) { const m = /GAS_URL:\s*['"](https:\/\/[^'"]+)['"]/.exec(fs.readFileSync(path.join(process.cwd(), 'js/config.js'), 'utf8')); if (!m) throw new Error('GAS_URL belum diisi'); url = m[1]; }
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload }), redirect: 'follow', signal: AbortSignal.timeout(batas || 9000) });
  const o = await r.json(); if (!o.ok) { const e = new Error(o.error.message); e.code = o.error.code; throw e; } return o.data;
};
