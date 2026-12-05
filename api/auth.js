const { ok } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set in Vercel' });
  const pw = (req.body || {}).password;
  if (!ok(pw)) {
    await new Promise(r => setTimeout(r, 900));
    return res.status(401).json({ error: 'Wrong password' });
  }
  res.status(200).json({ ok: true, github: !!process.env.GITHUB_TOKEN });
};
