export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = {
    apikey: key,
    Authorization: 'Bearer ' + key,
    'Content-Type': 'application/json',
    'Accept-Profile': 'kalavox_pay'
  };

  try {
    const r = await fetch(`${url}/rest/v1/coin_packs?select=*`, { headers });
    const rows = await r.json();
    if (!r.ok) {
      console.error('SUPABASE COIN PACKS ERROR', JSON.stringify(rows));
      return res.status(500).json({ error: 'Failed to load coin packs' });
    }
    return res.status(200).json({ ok: true, packs: rows });
  } catch (e) {
    return res.status(500).json({ error: 'Server error, please try again' });
  }
}