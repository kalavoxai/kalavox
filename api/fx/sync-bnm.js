async function syncOnce(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secret = process.env.CRON_SECRET;
  const auth = req.headers.authorization || '';
  const adminKey = req.headers['x-admin-key'] || '';
  if (!secret || (auth !== 'Bearer ' + secret && adminKey !== secret)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(req.query&&req.query.action==='expire'){
    const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'};
    const now=new Date().toISOString();
    const g=await fetch(url+'/rest/v1/generations?status=eq.completed&licence=eq.personal&expires_at=lt.'+now,{method:'PATCH',headers,body:JSON.stringify({status:'expired',is_private:false})});
    const gj=await g.json();
    const c=await fetch(url+'/rest/v1/verification_codes?expires_at=lt.'+now,{method:'DELETE',headers});
    const cj=await c.json().catch(()=>[]);
    if(!g.ok)return res.status(500).json({error:'generations expire failed',detail:gj});
    return res.status(200).json({ok:true,now,expired_generations:Array.isArray(gj)?gj.length:0,deleted_codes:Array.isArray(cj)?cj.length:0});
  }
  const mytHour = Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
  const session = req.query.session || (mytHour < 15 ? '1200' : '1700');

  try {
    const r = await fetch(
      'https://api.bnm.gov.my/public/exchange-rate?session=' + session + '&quote=rm',
      { headers: { Accept: 'application/vnd.BNM.API.v1+json' } }
    );
    const j = await r.json();
    if (!r.ok || !Array.isArray(j.data)) {
      console.error('BNM ERROR', JSON.stringify(j));
      return res.status(502).json({ error: 'BNM fetch failed' });
    }

    const rateDate = j.meta?.last_updated?.slice(0, 10);
    if (!rateDate) {
      console.error('BNM DATE MISSING', JSON.stringify(j.meta || {}));
      return res.status(502).json({ error: 'BNM rate date missing' });
    }

    const rows = j.data
      .map(x => ({
        rate_date: rateDate,
        session_time: String(session),
        currency_code: x.currency_code,
        unit: Number(x.unit || 1),
        buying_rate: x.rate?.buying_rate ?? null,
        selling_rate: x.rate?.selling_rate ?? null,
        middle_rate: x.rate?.middle_rate,
        source: 'BNM',
        source_url: 'https://api.bnm.gov.my/public/exchange-rate',
        fetched_at: new Date().toISOString()
      }))
      .filter(x => x.currency_code && x.middle_rate);

    if (rows.length < 20) {
      return res.status(502).json({
        error: 'BNM currencies incomplete',
        found: rows.map(x => x.currency_code)
      });
    }

    const up = await fetch(
      url + '/rest/v1/fx_rates?on_conflict=rate_date,session_time,currency_code',
      {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: 'Bearer ' + key,
          'Content-Type': 'application/json',
          'Content-Profile': 'kalavox_pay',
          Prefer: 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify(rows)
      }
    );
    const saved = await up.json();
    if (!up.ok) {
      console.error('SUPABASE FX ERROR', JSON.stringify(saved));
      return res.status(500).json({ error: 'Failed to save FX rates' });
    }

    return res.status(200).json({
      ok: true,
      rate_date: rateDate,
      session_time: String(session),
      count: saved.length,
      currencies: saved.map(x => x.currency_code)
    });
  } catch (e) {
    console.error('FX SYNC ERROR', e);
    return res.status(500).json({ error: 'Server error, please try again' });
  }
}
export default async function handler(req, res) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let status = 500, body = { error: 'Server error, please try again' };
    const fakeRes = {
      status(code) { status = code; return this; },
      json(data) { body = data; return this; }
    };
    await syncOnce(req, fakeRes);
    if (status !== 502 || attempt === 2) return res.status(status).json(body);
    await new Promise(r => setTimeout(r, 3000));
  }
}
