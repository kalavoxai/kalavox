import { fxGate } from '../lib/fx-gate.js';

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
    const latestR = await fetch(
      url + '/rest/v1/fx_rates?select=rate_date,session_time&order=rate_date.desc,session_time.desc&limit=1',
      { headers }
    );
    const latest = await latestR.json();
    if (!latestR.ok || !latest.length) {
      return res.status(503).json({ error: 'FX rates not synced yet' });
    }

    const { rate_date, session_time } = latest[0];
    const r = await fetch(
      url + '/rest/v1/fx_rates?select=currency_code,unit,middle_rate,myr_per_unit' +
      '&rate_date=eq.' + rate_date +
      '&session_time=eq.' + session_time,
      { headers }
    );
    const rows = await r.json();
    if (!r.ok) return res.status(500).json({ error: 'Failed to load FX rates' });

    const myrPer = { MYR: 1 };
    rows.forEach(x => { myrPer[x.currency_code] = Number(x.myr_per_unit); });

    if (!myrPer.USD) return res.status(503).json({ error: 'USD FX rate missing' });

    const ratesPerUsd = {};
    Object.keys(myrPer).forEach(code => {
      ratesPerUsd[code] = myrPer.USD / myrPer[code];
    });
    ratesPerUsd.USD = 1;
const gate = fxGate(rate_date);
    return res.status(200).json({
      ok: true,
      source: 'BNM',
      rate_date,
      session_time,      fx_gate: gate,
      base: 'USD',
      rates: ratesPerUsd,
      myr_per_unit: myrPer
    });
  } catch (e) {
    return res.status(500).json({ error: 'Server error, please try again' });
  }
}