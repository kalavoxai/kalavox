import crypto from 'crypto';
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 const email=String(req.body?.email||'').trim().toLowerCase();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return res.status(400).json({error:'Enter valid email'});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'};
 try{
  const u=await (await fetch(`${url}/rest/v1/users?email=eq.${encodeURIComponent(email)}&select=id`,{headers})).json();
  if(u[0])return res.status(400).json({error:'Email already registered'});
  const since=new Date(Date.now()-3600e3).toISOString();
  const recent=await (await fetch(`${url}/rest/v1/verification_codes?channel=eq.email&destination=eq.${encodeURIComponent(email)}&purpose=eq.signup&created_at=gte.${since}&select=created_at&order=created_at.desc`,{headers})).json();
  if(recent.length>=5)return res.status(429).json({error:'Too many codes, try again in 1 hour'});
  if(recent[0]&&Date.now()-new Date(recent[0].created_at)<60e3)return res.status(429).json({error:'Wait 60 seconds before resending'});
  const code=String(crypto.randomInt(100000,1000000));
  const code_hash=crypto.createHash('sha256').update(email+':'+code+':'+key).digest('hex');
  const ins=await fetch(`${url}/rest/v1/verification_codes`,{method:'POST',headers,body:JSON.stringify({channel:'email',destination:email,purpose:'signup',code_hash,expires_at:new Date(Date.now()+10*60e3).toISOString()})});
  if(!ins.ok)throw new Error(await ins.text());
  const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:'KalaVox <no-reply@kalavox.app>',reply_to:'support@kalavox.app',to:[email],subject:'KalaVox email verification code',text:`Your KalaVox verification code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`})});
  if(!mail.ok){console.error('RESEND',await mail.text());return res.status(502).json({error:'Email sending failed'});}
  return res.status(200).json({ok:true,message:'Code sent to email'});
 }catch(e){console.error(e);return res.status(500).json({error:'Server error, please try again'});}
}
