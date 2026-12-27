export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.ADMIN_PAGE_PASSWORD) return res.status(500).json({ error: 'ADMIN_PAGE_PASSWORD not set' });
  if (req.headers['x-admin-page-password'] !== process.env.ADMIN_PAGE_PASSWORD)
    return res.status(401).json({ error: 'Wrong admin password' });
  const action = (req.query && req.query.action) || (req.body && req.body.action) || 'verify';
  if (action === 'verify') return res.status(200).json({ ok: true });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: 'Bearer ' + key };
  const payHeaders = { ...headers, 'Accept-Profile': 'kalavox_pay', 'Content-Profile': 'kalavox_pay' };
  try {
    if (action === 'dashboard') {
      const [pr, ur] = await Promise.all([
        fetch(url + '/rest/v1/payments?status=eq.pending&order=created_at.asc&select=*', { headers: payHeaders }),
        fetch(url + '/rest/v1/users?order=created_at.asc&select=id,username,full_name,email,phone,country,coins_balance,paid_coins,free_coins,account_status,created_at', { headers })
      ]);
      const payments = await pr.json();
      const users = await ur.json();
      if (!pr.ok) return res.status(500).json({ error: 'Payments load failed', detail: payments });
      if (!ur.ok) return res.status(500).json({ error: 'Users load failed', detail: users });
      for (const p of payments) {
        p.proof_url = null;
        if (p.proof_path) {
          const sr = await fetch(url + '/storage/v1/object/sign/payment-proofs/' + p.proof_path, {
            method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ expiresIn: 3600 })
          });
          const sj = await sr.json();
          if (sr.ok && sj.signedURL) p.proof_url = url + '/storage/v1' + sj.signedURL;
        }
        const u = users.find(x => String(x.id) === String(p.user_id));
        p.username = u ? u.username : ''; p.email = u ? u.email : ''; p.name = u ? u.full_name : '';
      }
      return res.status(200).json({ ok: true, pending_payments: payments, users, generations: [] });
    }
    if (action === 'confirm' || action === 'reject') {
      const payment_id = req.body && req.body.payment_id;
      if (!payment_id) return res.status(400).json({ error: 'payment_id required' });
      const rpc = action === 'confirm' ? 'admin_confirm_payment' : 'admin_reject_payment';
      const body = action === 'confirm'
        ? { p_payment_id: payment_id, p_admin: 'admin' }
        : { p_payment_id: payment_id, p_admin: 'admin', p_reason: (req.body && req.body.reason) || '' };
      const r = await fetch(url + '/rest/v1/rpc/' + rpc, {
        method: 'POST',
        headers: { ...payHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const j = await r.json();
      if (!r.ok) return res.status(400).json({ error: j.message || 'Failed', detail: j });
      return res.status(200).json({ ok: true, result: j });
    }
    return res.status(400).json({ error: 'Unknown action' });
  } catch (e) { return res.status(500).json({ error: 'Server error' }); }
}
