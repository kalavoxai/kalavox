export default async function handler(req, res) {
  const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/kv_session=([^;]+)/);
  if (!match) return res.status(401).json({ error: 'no cookie', cookie });
  const token = match[1];
  const headers = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY };
  const sRes = await fetch(SUPABASE_URL + '/rest/v1/sessions?token=eq.' + encodeURIComponent(token) + '&select=user_id,created_at', { headers });
  const sessions = await sRes.json();
  if (!Array.isArray(sessions) || !sessions[0]) return res.status(401).json({ error: 'no session', token, status: sRes.status, body: sessions });
  const uRes = await fetch(SUPABASE_URL + '/rest/v1/users?id=eq.' + sessions[0].user_id + '&select=id,username,full_name,email,phone,coins_balance,paid_coins,free_coins,is_paid_account', { headers });
  const users = await uRes.json();
  if (!Array.isArray(users) || !users[0]) return res.status(401).json({ error: 'no user', status: uRes.status, body: users });
  if(req.query&&req.query.action==='private'){
  if(req.method!=='POST')return res.status(405).json({error:'method'});
  const b=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
  if(!b.id||typeof b.is_private!=='boolean')return res.status(400).json({error:'bad'});
  if(b.is_private&&!users[0].is_paid_account)return res.status(403).json({error:'Private is a Paid Account feature'});
  const r=await fetch(SUPABASE_URL+'/rest/v1/generations?id=eq.'+encodeURIComponent(b.id)+'&user_id=eq.'+users[0].id,{method:'PATCH',headers:{...headers,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({is_private:b.is_private})});
  const j=await r.json();
  if(!r.ok||!Array.isArray(j)||!j[0])return res.status(404).json({error:'not found'});
  return res.status(200).json({ok:true,is_private:j[0].is_private});
 }
 if(req.query&&req.query.action==='library'){
  const gRes=await fetch(SUPABASE_URL+'/rest/v1/generations?user_id=eq.'+users[0].id+'&status=eq.completed&order=created_at.desc&limit=200&select=id,type,title,licence,quality,file_url,download_url,thumbnail_url,share_url,certificate_url,is_private,expires_at,created_at',{headers});
  const g=await gRes.json();const now=Date.now();
  const items=(Array.isArray(g)?g:[]).filter(x=>!x.expires_at||new Date(x.expires_at).getTime()>now);
  return res.status(200).json({ok:true,is_paid_account:!!users[0].is_paid_account,paid_coins:users[0].paid_coins||0,free_coins:users[0].free_coins||0,items});
 }
 return res.status(200).json({ user: users[0], is_paid_account:!!users[0].is_paid_account, paid_coins: users[0].paid_coins||0, free_coins: users[0].free_coins||0 });
}
