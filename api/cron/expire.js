export default async function handler(req,res){
 if(req.method!=='GET'&&req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 const secret=process.env.CRON_SECRET,auth=req.headers.authorization||'',adminKey=req.headers['x-admin-key']||'';
 if(!secret||(auth!=='Bearer '+secret&&adminKey!==secret))return res.status(401).json({error:'Unauthorized'});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'};
 const now=new Date().toISOString();
 const g=await fetch(url+'/rest/v1/generations?status=eq.completed&licence=eq.personal&expires_at=lt.'+now,{method:'PATCH',headers,body:JSON.stringify({status:'expired',is_private:false})});
 const gj=await g.json();
 const c=await fetch(url+'/rest/v1/verification_codes?expires_at=lt.'+now,{method:'DELETE',headers});
 const cj=await c.json().catch(()=>[]);
 if(!g.ok)return res.status(500).json({error:'generations expire failed',detail:gj});
 return res.status(200).json({ok:true,now,expired_generations:Array.isArray(gj)?gj.length:0,deleted_codes:Array.isArray(cj)?cj.length:0});
}
