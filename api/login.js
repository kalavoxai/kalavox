import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { login, password, remember, device_type } = req.body || {};
  if (!login || !password) return res.status(400).json({ error: 'Please fill all fields' });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };

  try {
    const field = String(login).includes('@') ? 'email' : 'username';
    const r = await fetch(`${url}/rest/v1/users?${field}=ilike.${encodeURIComponent(String(login).trim())}&select=id,username,password_hash&limit=1`, { headers });
    const rows = await r.json();
    const user = Array.isArray(rows) ? rows[0] : null;

    const hash = crypto.createHash('sha256').update(String(password)).digest('hex');
    if (!user || user.password_hash !== hash)
      return res.status(401).json({ error: 'Wrong email/username or password' });

    const device = device_type === 'desktop' ? 'desktop' : 'mobile';
    await fetch(`${url}/rest/v1/sessions?user_id=eq.${user.id}&device_type=eq.${device}`, { method: 'DELETE', headers });

    const token = crypto.randomBytes(32).toString('hex');
    const s = await fetch(`${url}/rest/v1/sessions`, {
      method: 'POST', headers,
      body: JSON.stringify({ user_id: user.id, token, device_type: device })
    });
    if (!s.ok) throw new Error('Session failed');

    const maxAge = remember ? 30 * 24 * 60 * 60 : 24 * 60 * 60;
    res.setHeader('Set-Cookie', `kv_session=${token}; HttpOnly; Path=/; SameSite=Lax; Secure; Max-Age=${maxAge}`);
    return res.status(200).json({ ok: true, redirect: '/library/' });
  } catch (e) {
    return res.status(500).json({ error: 'Login error, try again' });
  }
}