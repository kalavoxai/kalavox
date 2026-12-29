import { fxGate } from '../_fx-gate.js';
import { sendPaymentEmail } from '../_docs.js';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Method not allowed' });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: 'Bearer ' + key };
  const payHeaders = { ...headers, 'Accept-Profile': 'kalavox_pay', 'Content-Profile': 'kalavox_pay' };

  const cookie = req.headers.cookie || '';
  const token = (cookie.match(/kv_session=([^;]+)/) || [])[1];
  if (!token) return res.status(401).json({ error: 'Not logged in' });

  const sr = await fetch(`${url}/rest/v1/sessions?token=eq.${encodeURIComponent(token)}&select=user_id,created_at&limit=1`, { headers });
  const srows = await sr.json();
  const session = Array.isArray(srows) ? srows[0] : null;
  if (!session) return res.status(401).json({ error: 'Not logged in' });
  if (Date.now() - new Date(session.created_at).getTime() > 30 * 24 * 60 * 60 * 1000)
    return res.status(401).json({ error: 'Session expired' });

  const ur = await fetch(`${url}/rest/v1/users?id=eq.${session.user_id}&select=id,username,full_name,email,phone&limit=1`, { headers });
  const users = await ur.json();
  const user = Array.isArray(users) ? users[0] : null;
  if (!user) return res.status(401).json({ error: 'Not logged in' });
  if (!user.phone) return res.status(400).json({ error: 'Phone number required' });

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  let form;
  try {
    form = await new Request('http://localhost', {
      method: 'POST',
      headers: { 'content-type': req.headers['content-type'] || '' },
      body: raw
    }).formData();
  } catch {
    return res.status(400).json({ error: 'Invalid form data' });
  }

  const packCode = String(form.get('pack_code') || '').trim();
  const method = String(form.get('method') || '').trim();
  const reference = String(form.get('reference') || '').trim();
  const displayCurrencyRaw = String(form.get('display_currency') || 'MYR').trim().toUpperCase();
  const displayCurrency = /^[A-Z]{3}$/.test(displayCurrencyRaw) && displayCurrencyRaw !== 'XDR' && displayCurrencyRaw !== 'SDR' ? displayCurrencyRaw : 'MYR';
  const proof = form.get('proof');
  const methods = ['Bank Transfer', 'DuitNow', 'Touch n Go eWallet', 'Other'];
  if (!packCode || !methods.includes(method) || !reference)
    return res.status(400).json({ error: 'Pack, method and reference required' });

  const pr = await fetch(`${url}/rest/v1/coin_packs?pack_code=eq.${encodeURIComponent(packCode)}&is_active=eq.true&select=pack_code,pack_name,coins_paid,coins_promo,price_myr&limit=1`, { headers: payHeaders });
  const packs = await pr.json();
  const pack = Array.isArray(packs) ? packs[0] : null;
  if (!pack || !Number(pack.price_myr))
    return res.status(400).json({ error: 'Invalid coin pack' });

  const amountMyr = Math.round(Number(pack.price_myr) * 100) / 100;

  let displayMyrPerUnit = 1;
  let fxRateDate = null;
  let fxSessionTime = null;

  if (displayCurrency !== 'MYR') {
    const fr = await fetch(
      `${url}/rest/v1/fx_rates?currency_code=eq.${encodeURIComponent(displayCurrency)}&select=rate_date,session_time,myr_per_unit&order=rate_date.desc,session_time.desc&limit=1`,
      { headers: payHeaders }
    );
    const fxRows = await fr.json();
    const fx = Array.isArray(fxRows) ? fxRows[0] : null;
    if (!fr.ok || !fx || !Number(fx.myr_per_unit))
      return res.status(503).json({ error: 'FX rate unavailable' });

    const gate = fxGate(fx.rate_date);
    if (!gate.ok)
      return res.status(503).json({ error: 'FX rate stale, payment temporarily unavailable', fx_gate: gate });

    displayMyrPerUnit = Number(fx.myr_per_unit);
    fxRateDate = fx.rate_date;
    fxSessionTime = fx.session_time;
  } else {
    const fr = await fetch(
      `${url}/rest/v1/fx_rates?currency_code=eq.USD&select=rate_date,session_time&order=rate_date.desc,session_time.desc&limit=1`,
      { headers: payHeaders }
    );
    const fxRows = await fr.json();
    const fx = Array.isArray(fxRows) ? fxRows[0] : null;
    if (!fr.ok || !fx)
      return res.status(503).json({ error: 'FX rate unavailable' });
    const gate = fxGate(fx.rate_date);
    if (!gate.ok)
      return res.status(503).json({ error: 'FX rate stale, payment temporarily unavailable', fx_gate: gate });
    fxRateDate = fx.rate_date;
    fxSessionTime = fx.session_time;
  }

  const zeroDecimal = ['JPY', 'KRW', 'IDR', 'VND', 'KHR', 'MMK'];
  const displayAmount = zeroDecimal.includes(displayCurrency)
    ? Math.round(amountMyr / displayMyrPerUnit)
    : Math.round((amountMyr / displayMyrPerUnit) * 100) / 100;

  const dr = await fetch(`${url}/rest/v1/rpc/next_doc_no`, {
    method: 'POST',
    headers: { ...payHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_doc_type: 'PRO' })
  });
  const proformaNo = await dr.json();
  if (!dr.ok || typeof proformaNo !== 'string')
    return res.status(500).json({ error: 'Could not create proforma number' });

  let proofPath = null;
  if (proof && typeof proof === 'object' && proof.size > 0) {
    if (proof.size > 5242880)
      return res.status(400).json({ error: 'Proof file too large, max 5MB' });
    const ext = (proof.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
    proofPath = `${user.id}/${proformaNo}.${ext}`;
    const up = await fetch(`${url}/storage/v1/object/payment-proofs/${proofPath}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': proof.type || 'application/octet-stream', 'x-upsert': 'false' },
      body: Buffer.from(await proof.arrayBuffer())
    });
    if (!up.ok) return res.status(500).json({ error: 'Proof upload failed' });
  }

  const insert = await fetch(`${url}/rest/v1/payments`, {
    method: 'POST',
    headers: { ...payHeaders, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify({
      user_id: String(user.id),
      phone_e164: user.phone,
      proforma_no: proformaNo,
      pack_code: pack.pack_code,
      pack_name: pack.pack_name,
      coins_paid: Number(pack.coins_paid),
      coins_promo: Number(pack.coins_promo || 0),
      currency: 'MYR',
      gross_amount: amountMyr,
      gross_usd: null,
      fx_rate_admin: 1,
      fx_rate_date: fxRateDate,
      fx_session_time: fxSessionTime,
      fx_source: 'BNM',
      display_currency: displayCurrency,
      display_amount: displayAmount,
      display_myr_per_unit: displayMyrPerUnit,
      gross_myr: amountMyr,
      payment_method: method,
      gateway: 'Manual',
      gateway_reference: reference,
      proof_path: proofPath,
      gateway_fee: 0,
      net_amount: amountMyr,
      status: 'pending'
    })
  });
  const inserted = await insert.json();
  if (!insert.ok) return res.status(500).json({ error: 'Could not save payment', detail: inserted });
  let email_ok=false;
  try{ const em=await sendPaymentEmail('proforma',inserted[0],user); email_ok=em.ok; if(!em.ok)console.error('PROFORMA EMAIL',em.error); }catch(e){console.error('PROFORMA EMAIL',e);}

  return res.status(200).json({
    ok: true,
    proforma_no: proformaNo,
    payment_status: 'pending', email_ok,
    currency: 'MYR',
    amount_myr: amountMyr,
    display_currency: displayCurrency,
    display_amount: displayAmount,
    display_myr_per_unit: displayMyrPerUnit,
    fx_rate_date: fxRateDate,
    fx_session_time: fxSessionTime,
    fx_source: 'BNM'
  });
}



