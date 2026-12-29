import { sendPaymentEmail } from '../_docs.js';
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
        fetch(url + '/rest/v1/users?order=created_at.asc&select=id,username,full_name,email,phone,country,coins_balance,paid_coins,free_coins,is_paid_account,account_status,created_at', { headers })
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
      users.forEach(u=>{u.banned=(u.account_status==='banned');u.is_paid_account=!!u.is_paid_account}); const rr=await fetch(url+'/rest/v1/reports?order=created_at.desc&limit=100&select=id,generation_id,reporter_id,reason,details,status,created_at',{headers});const reports=rr.ok?await rr.json():[];return res.status(200).json({ ok: true, pending_payments: payments, users, generations: [], reports });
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
      if(action==='confirm'&&j.payment&&j.payment.user_id){
        const uid=encodeURIComponent(j.payment.user_id);
        const ur0=await fetch(url+'/rest/v1/users?id=eq.'+uid+'&select=is_paid_account',{headers});
        const uj0=await ur0.json();
        if(Array.isArray(uj0)&&uj0[0]&&!uj0[0].is_paid_account){
          const nowIso=new Date().toISOString();
          const alive='&licence=eq.personal&or=(expires_at.is.null,expires_at.gt.'+nowIso+')';
          await fetch(url+'/rest/v1/generations?user_id=eq.'+uid+'&type=neq.video'+alive,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({licence:'commercial',expires_at:null})});
          await fetch(url+'/rest/v1/generations?user_id=eq.'+uid+'&type=eq.video'+alive,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({licence:'commercial'})});
        }
        await fetch(url+'/rest/v1/users?id=eq.'+uid,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({is_paid_account:true})});
      }
      let email_ok=false,email_error='';
      try{
        const pmt=action==='confirm'?j.payment:j;
        const ur=await fetch(url+'/rest/v1/users?id=eq.'+encodeURIComponent(pmt.user_id)+'&select=username,full_name,email,phone',{headers});
        const uj=await ur.json();
        const em=await sendPaymentEmail(action==='confirm'?'confirmed':'rejected',pmt,uj[0]||{},{coins_balance:j.coins_balance,reason:req.body&&req.body.reason});
        email_ok=em.ok; email_error=em.error||'';
      }catch(e){email_error=String(e&&e.message||e);}
      return res.status(200).json({ ok: true, result: j, email_ok, email_error });
    }
    if (action === 'takedown' || action === 'dismiss_report') {
      const jh={...headers,'Content-Type':'application/json',Prefer:'return=representation'};
      if(action==='dismiss_report'){
        if(!req.body||!req.body.report_id)return res.status(400).json({error:'report_id required'});
        const r=await fetch(url+'/rest/v1/reports?id=eq.'+encodeURIComponent(req.body.report_id),{method:'PATCH',headers:jh,body:JSON.stringify({status:'dismissed'})});
        const j=await r.json();if(!r.ok||!j[0])return res.status(404).json({error:'report not found'});
        return res.status(200).json({ok:true});
      }
      if(!req.body||!req.body.generation_id)return res.status(400).json({error:'generation_id required'});
      const gid=encodeURIComponent(req.body.generation_id);
      const r=await fetch(url+'/rest/v1/generations?id=eq.'+gid,{method:'PATCH',headers:jh,body:JSON.stringify({status:'removed',is_private:true})});
      const j=await r.json();if(!r.ok||!j[0])return res.status(404).json({error:'generation not found',detail:j});
      await fetch(url+'/rest/v1/reports?generation_id=eq.'+gid+'&status=eq.open',{method:'PATCH',headers:jh,body:JSON.stringify({status:'actioned'})});
      return res.status(200).json({ok:true});
    }
    if (action === 'adjust' || action === 'ban') {
      const user_id = req.body && req.body.user_id;
      if (!user_id) return res.status(400).json({ error: 'user_id required' });
      let patch;
      if (action === 'ban') {
        patch = { account_status: req.body.banned ? 'banned' : 'active' };
      } else {
        const gr = await fetch(url + '/rest/v1/users?id=eq.' + encodeURIComponent(user_id) + '&select=paid_coins,free_coins', { headers });
        const gj = await gr.json();
        if (!gr.ok || !gj.length) return res.status(404).json({ error: 'User not found', detail: gj });
        let paid = gj[0].paid_coins || 0, free = gj[0].free_coins || 0;
        const delta = parseInt(req.body.coins, 10);
        if (isNaN(delta)) return res.status(400).json({ error: 'coins required' });
        if (req.body.coin_type === 'paid') paid = Math.max(0, paid + delta); else free = Math.max(0, free + delta);
        patch = { paid_coins: paid, free_coins: free, coins_balance: paid + free };
      }
      const r = await fetch(url + '/rest/v1/users?id=eq.' + encodeURIComponent(user_id), {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify(patch)
      });
      const j = await r.json();
      if (!r.ok) return res.status(400).json({ error: j.message || 'Update failed', detail: j });
      return res.status(200).json({ ok: true, user: j[0] || null });
    }
    return res.status(400).json({ error: 'Unknown action' });
  } catch (e) { return res.status(500).json({ error: 'Server error' }); }
}



