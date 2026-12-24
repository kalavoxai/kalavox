export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.COIN_PACK_PASSWORD) return res.status(500).json({ error: 'COIN_PACK_PASSWORD not set in Vercel' });
  if (req.headers['x-coin-pack-password'] !== process.env.COIN_PACK_PASSWORD)
    return res.status(401).json({ error: 'Wrong coin pack password' });

  const { action, pack_code, pack_name, coins_paid, coins_promo, price_myr, is_active, sort_order } = req.body || {};
  if (!/^[A-Z0-9_]{3,30}$/.test(pack_code || ''))
    return res.status(400).json({ error: 'Pack code: A-Z, 0-9, _ only, example COINS_5000' });
  const data = {
    pack_name: String(pack_name || pack_code).trim(),
    coins_paid: parseInt(coins_paid, 10),
    coins_promo: parseInt(coins_promo || 0, 10),
    price_myr: parseFloat(price_myr),
    is_active: !!is_active,
    sort_order: parseInt(sort_order || 99, 10)
  };
  if (!(data.coins_paid > 0) || !(data.coins_promo >= 0) || !(data.price_myr > 0))
    return res.status(400).json({ error: 'Coins and price must be more than 0, promo cannot be negative' });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = {
    apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json',
    'Accept-Profile': 'kalavox_pay', 'Content-Profile': 'kalavox_pay',
    Prefer: 'return=representation'
  };

  try {
    let r;
    if (action === 'add') {
      r = await fetch(`${url}/rest/v1/coin_packs`, {
        method: 'POST', headers,
        body: JSON.stringify({ pack_code, ...data })
      });
    } else if (action === 'save') {
      r = await fetch(`${url}/rest/v1/coin_packs?pack_code=eq.${encodeURIComponent(pack_code)}`, {
        method: 'PATCH', headers,
        body: JSON.stringify(data)
      });
    } else {
      return res.status(400).json({ error: 'Invalid action' });
    }
    const rows = await r.json();
    if (!r.ok) {
      console.error('ADMIN COIN PACKS ERROR', JSON.stringify(rows));
      const m = JSON.stringify(rows);
      if (m.includes('duplicate') || m.includes('unique'))
        return res.status(400).json({ error: 'Pack code already exists' });
      return res.status(400).json({ error: 'Save failed, please try again' });
    }
    if (!rows[0]) return res.status(404).json({ error: 'Pack not found' });
    return res.status(200).json({ ok: true, pack: rows[0] });
  } catch (e) {
    return res.status(500).json({ error: 'Server error, please try again' });
  }
}