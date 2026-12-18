import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { username, full_name, phone, email, password, ref } = req.body || {};
  if (!username || !full_name || !phone || !email || !password)
    return res.status(400).json({ error: 'Please fill all fields' });
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username))
    return res.status(400).json({ error: 'User Name: 3-20 letters, numbers or _ only' });
  if (password.length < 8)
    return res.status(400).json({ error: 'Password min. 8 characters' });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: 'return=representation' };

  try {
    let referred_by = null;
    if (ref) {
      const r = await fetch(`${url}/rest/v1/users?referral_code=eq.${encodeURIComponent(ref.toUpperCase())}&select=id`, { headers });
      const rows = await r.json();
      if (rows[0]) referred_by = rows[0].id;
    }
    const referral_code = username.toUpperCase();
    const password_hash = crypto.createHash('sha256').update(password).digest('hex');

    const r = await fetch(`${url}/rest/v1/users`, {
      method: 'POST', headers,
      body: JSON.stringify({ username, full_name, phone, email: email.toLowerCase(), password_hash, referral_code, referred_by })
    });
    const rows = await r.json();
    if (!r.ok) {
      console.error('SUPABASE SIGNUP ERROR', JSON.stringify(rows));
      const m = JSON.stringify(rows);
      if (m.includes('username')) return res.status(400).json({ error: 'User Name already taken' });
      if (m.includes('phone')) return res.status(400).json({ error: 'Phone already registered' });
      if (m.includes('email')) return res.status(400).json({ error: 'Email already registered' });
      return res.status(400).json({ error: 'Signup failed, please try again' });
    }
    const user = rows[0];
    if (referred_by && referred_by !== user.id) {
      await fetch(`${url}/rest/v1/referrals`, {
        method: 'POST', headers,
        body: JSON.stringify({ referrer_id: referred_by, referred_id: user.id, coin_awarded: false })
      });
    }
    return res.status(200).json({ ok: true, share_url: `https://www.kalavox.app/signup/?ref=${referral_code}` });
  } catch (e) {
    return res.status(500).json({ error: 'Server error, please try again' });
  }
}