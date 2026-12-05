const crypto = require('crypto');
const repo = () => process.env.GITHUB_REPO || 'emixemiipro-hue/sheikh-family';
const branch = () => process.env.GITHUB_BRANCH || 'main';
const h = s => crypto.createHash('sha256').update(String(s)).digest();
function ok(pw) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof pw !== 'string') return false;
  return crypto.timingSafeEqual(h(pw), h(expected));
}
async function gh(method, path, body) {
  const r = await fetch(`https://api.github.com/repos/${repo()}/${path}`, {
    method,
    headers: {
      Authorization: 'Bearer ' + process.env.GITHUB_TOKEN,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'sheikh-site'
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const t = await r.text();
  let j;
  try { j = JSON.parse(t); } catch (e) { j = { raw: t }; }
  if (!r.ok) throw new Error('GitHub ' + r.status + ' ' + (j.message || ''));
  return j;
}
module.exports = { ok, gh, repo, branch };
