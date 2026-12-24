export default async function handler(req, res) {
  const cookie = req.headers.cookie || '';
  const token = (cookie.match(/kv_session=([^;]+)/) || [])[1];
  if (!token) return res.status(401).json({ error: 'Not logged in' });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: 'Bearer ' + key };

  const r = await fetch(`${url}/rest/v1/sessions?token=eq.${encodeURIComponent(token)}&select=user_id,created_at&limit=1`, { headers });
  const rows = await r.json();
  const session = Array.isArray(rows) ? rows[0] : null;
  if (!session) return res.status(401).json({ error: 'Not logged in' });
  if (Date.now() - new Date(session.created_at).getTime() > 30 * 24 * 60 * 60 * 1000)
    return res.status(401).json({ error: 'Session expired' });

  const u = await fetch(`${url}/rest/v1/users?id=eq.${session.user_id}&select=id,username,full_name,email,phone,coins_balance,referral_code&limit=1`, { headers });
  const users = await u.json();
  if (!users[0]) return res.status(401).json({ error: 'Not logged in' });
  return res.status(200).json({ user: users[0] });
}