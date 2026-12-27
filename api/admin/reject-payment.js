export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.ADMIN_PAGE_PASSWORD) return res.status(500).json({ error: 'ADMIN_PAGE_PASSWORD not set' });
  if (req.headers['x-admin-page-password'] !== process.env.ADMIN_PAGE_PASSWORD)
    return res.status(401).json({ error: 'Wrong admin password' });
  const payment_id = req.body && req.body.payment_id;
  const reason = (req.body && req.body.reason) || '';
  if (!payment_id) return res.status(400).json({ error: 'payment_id required' });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    const r = await fetch(url + '/rest/v1/rpc/admin_reject_payment', {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'Accept-Profile': 'kalavox_pay', 'Content-Profile': 'kalavox_pay' },
      body: JSON.stringify({ p_payment_id: payment_id, p_admin: 'admin', p_reason: reason })
    });
    const j = await r.json();
    if (!r.ok) return res.status(400).json({ error: j.message || 'Reject failed', detail: j });
    return res.status(200).json({ ok: true, result: j });
  } catch (e) { return res.status(500).json({ error: 'Server error' }); }
}
