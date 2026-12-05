const { repo, branch } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const headers = { Accept: 'application/vnd.github.raw+json', 'User-Agent': 'sheikh-site' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
    const r = await fetch(`https://api.github.com/repos/${repo()}/contents/data.json?ref=${branch()}`, { headers });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const t = await r.text();
    res.setHeader('Content-Type', 'application/json');
    res.status(200).send(t);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
