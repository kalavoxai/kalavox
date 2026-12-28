import crypto from 'crypto';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 const {username,full_name,phone,email,password,ref,display_currency,email_code}=req.body||{};
 if(!username||!full_name||!phone||!email||!password)return res.status(400).json({error:'Please fill all fields'});
 if(!/^[a-zA-Z0-9_]{3,20}$/.test(username))return res.status(400).json({error:'User Name: 3-20 letters, numbers or _ only'});
 if(!/^(?=.*[A-Za-z])(?=.*[0-9]).{10,}$/.test(password))return res.status(400).json({error:'Password min. 10 characters, letter + number'});
 const cleanEmail=String(email).trim().toLowerCase();
 const currency=/^[A-Z]{3}$/.test(display_currency||'')?display_currency:'MYR';
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'};
 try{
  const codes=await (await fetch(`${url}/rest/v1/verification_codes?channel=eq.email&destination=eq.${encodeURIComponent(cleanEmail)}&purpose=eq.signup&consumed_at=is.null&select=*&order=created_at.desc&limit=1`,{headers})).json();
  const rec=codes[0];
  if(!rec||new Date(rec.expires_at)<new Date())return res.status(400).json({error:'Email code expired, send new code'});
  if(rec.attempts>=5)return res.status(400).json({error:'Too many attempts, send new code'});
  const hash=crypto.createHash('sha256').update(cleanEmail+':'+String(email_code||'').trim()+':'+key).digest('hex');
  if(hash!==rec.code_hash){
   await fetch(`${url}/rest/v1/verification_codes?id=eq.${rec.id}`,{method:'PATCH',headers,body:JSON.stringify({attempts:rec.attempts+1})});
   return res.status(400).json({error:'Wrong email code'});
  }
  let referred_by=null;
  if(ref){
   const r=await fetch(`${url}/rest/v1/users?referral_code=eq.${encodeURIComponent(String(ref).toUpperCase())}&select=id`,{headers});
   const rows=await r.json(); if(rows[0])referred_by=rows[0].id;
  }
  const referral_code=username.toUpperCase();
  const password_hash=crypto.createHash('sha256').update(password).digest('hex');
  const r=await fetch(`${url}/rest/v1/users`,{method:'POST',headers,body:JSON.stringify({username,full_name,phone,email:cleanEmail,password_hash,referral_code,referred_by,display_currency:currency,email_verified:true})});
  const rows=await r.json();
  if(!r.ok){
   console.error('SUPABASE SIGNUP ERROR',JSON.stringify(rows));
   const m=JSON.stringify(rows);
   if(m.includes('username'))return res.status(400).json({error:'User Name already taken'});
   if(m.includes('phone'))return res.status(400).json({error:'Phone already registered'});
   if(m.includes('email'))return res.status(400).json({error:'Email already registered'});
   return res.status(400).json({error:'Signup failed, please try again'});
  }
  const user=rows[0];
  await fetch(`${url}/rest/v1/verification_codes?id=eq.${rec.id}`,{method:'PATCH',headers,body:JSON.stringify({consumed_at:new Date().toISOString()})});
  if(referred_by&&referred_by!==user.id){
   await fetch(`${url}/rest/v1/referrals`,{method:'POST',headers,body:JSON.stringify({referrer_id:referred_by,referred_id:user.id,reward_given:false})});
  }
  return res.status(200).json({ok:true,share_url:`https://www.kalavox.app/signup/?ref=${referral_code}`});
 }catch(e){console.error(e);return res.status(500).json({error:'Server error, please try again'});}
}
