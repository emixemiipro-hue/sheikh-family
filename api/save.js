const { ok, gh, branch } = require('./_lib');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = req.body || {};
  if (!ok(b.password)) {
    await new Promise(r => setTimeout(r, 900));
    return res.status(401).json({ error: 'Wrong password' });
  }
  if (!process.env.GITHUB_TOKEN) return res.status(500).json({ error: 'GITHUB_TOKEN is not set in Vercel' });
  try {
    if (b.action === 'blob') {
      if (typeof b.content !== 'string' || b.content.length > 4000000) return res.status(400).json({ error: 'Image too large' });
      const r = await gh('POST', 'git/blobs', { content: b.content, encoding: 'base64' });
      return res.status(200).json({ sha: r.sha });
    }
    if (b.action === 'commit') {
      const d = b.data;
      if (!d || !d.sheikh || !Array.isArray(d.orgs)) return res.status(400).json({ error: 'Invalid data' });
      const files = (Array.isArray(b.files) ? b.files : []).filter(f => /^images\/u\/[\w.-]+$/.test(f.path) && /^[0-9a-f]{40}$/.test(f.sha));
      const dj = await gh('POST', 'git/blobs', { content: Buffer.from(JSON.stringify(d)).toString('base64'), encoding: 'base64' });
      const ref = await gh('GET', 'git/ref/heads/' + branch());
      const cm = await gh('GET', 'git/commits/' + ref.object.sha);
      const tree = [{ path: 'data.json', mode: '100644', type: 'blob', sha: dj.sha }, ...files.map(f => ({ path: f.path, mode: '100644', type: 'blob', sha: f.sha }))];
      const nt = await gh('POST', 'git/trees', { base_tree: cm.tree.sha, tree });
      const nc = await gh('POST', 'git/commits', { message: 'Update site data (admin)', tree: nt.sha, parents: [ref.object.sha] });
      await gh('PATCH', 'git/refs/heads/' + branch(), { sha: nc.sha });
      return res.status(200).json({ ok: true });
    }
    res.status(400).json({ error: 'Unknown action' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
