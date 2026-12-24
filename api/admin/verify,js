export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.ADMIN_PAGE_PASSWORD)
    return res.status(500).json({ error: 'ADMIN_PAGE_PASSWORD not set in Vercel' });
  if (req.headers['x-admin-page-password'] !== process.env.ADMIN_PAGE_PASSWORD)
    return res.status(401).json({ error: 'Wrong admin password' });
  return res.status(200).json({ ok: true });
}