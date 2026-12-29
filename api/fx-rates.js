import { fxGate } from './_fx-gate.js';

const COUNTRY_CURRENCY = {
  MY: 'MYR', SG: 'SGD', CN: 'CNY', US: 'USD', GB: 'GBP',
  JP: 'JPY', KR: 'KRW', IN: 'INR', ID: 'IDR', PH: 'PHP', TH: 'THB',
  AT: 'EUR', BE: 'EUR', HR: 'EUR', CY: 'EUR', EE: 'EUR', FI: 'EUR',
  FR: 'EUR', DE: 'EUR', GR: 'EUR', IE: 'EUR', IT: 'EUR', LV: 'EUR',
  LT: 'EUR', LU: 'EUR', MT: 'EUR', NL: 'EUR', PT: 'EUR', SK: 'EUR',
  SI: 'EUR', ES: 'EUR',
  AE: 'AED', AU: 'AUD', BN: 'BND', CA: 'CAD', CH: 'CHF',
  EG: 'EGP', HK: 'HKD', KH: 'KHR', MM: 'MMK', NP: 'NPR',
  NZ: 'NZD', PK: 'PKR', SA: 'SAR', TW: 'TWD', VN: 'VND'
};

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

  const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
  let suggested_currency = COUNTRY_CURRENCY[country] || 'USD';

  try {
    const latestR = await fetch(
      url + '/rest/v1/fx_rates?select=rate_date,session_time,fetched_at&order=rate_date.desc,session_time.desc&limit=1',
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

    const POPULAR = ['USD','SGD','CNY','EUR','GBP','JPY','KRW','INR','IDR','PHP','THB','AUD','HKD','TWD','VND','AED','SAR'];
    const available = rows.map(x => x.currency_code).filter(c => c && c !== 'XDR' && c !== 'SDR');
    const rest = available.filter(c => !POPULAR.includes(c)).sort();
    const currencies = ['MYR', ...POPULAR.filter(c => available.includes(c)), ...rest];
    if (!currencies.includes(suggested_currency)) suggested_currency = 'USD';
    const ratesFromMyr = {};
    currencies.forEach(code => {
      if (myrPer[code] > 0) ratesFromMyr[code] = 1 / myrPer[code];
    });
    ratesFromMyr.MYR = 1;

    const gate = fxGate(rate_date, latest[0].fetched_at);
    return res.status(200).json({
      ok: true,
      source: 'BNM',
      rate_date,
      session_time,
      fx_gate: gate,
      base: 'MYR',
      currencies,
      country: country || null,
      suggested_currency,
      rates_from_myr: ratesFromMyr,
      myr_per_unit: myrPer
    });
  } catch (e) {
    return res.status(500).json({ error: 'Server error, please try again' });
  }
}
