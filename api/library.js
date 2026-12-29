export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).json({error:'method'});
 const U=process.env.NEXT_PUBLIC_SUPABASE_URL,K=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const m=(req.headers.cookie||'').match(/kv_session=([^;]+)/);
 if(!m)return res.status(401).json({error:'login'});
 const h={apikey:K,Authorization:'Bearer '+K};
 const s=await (await fetch(U+'/rest/v1/sessions?token=eq.'+encodeURIComponent(m[1])+'&select=user_id',{headers:h})).json();
 if(!Array.isArray(s)||!s[0])return res.status(401).json({error:'session'});
 const uid=s[0].user_id;
 const u=await (await fetch(U+'/rest/v1/users?id=eq.'+uid+'&select=paid_coins,free_coins',{headers:h})).json();
 if(!Array.isArray(u)||!u[0])return res.status(401).json({error:'user'});
 const q='/rest/v1/generations?user_id=eq.'+uid+'&status=eq.completed&order=created_at.desc&limit=200&select=id,type,title,licence,quality,file_url,download_url,thumbnail_url,share_url,certificate_url,is_private,expires_at,created_at';
 const g=await (await fetch(U+q,{headers:h})).json();
 const now=Date.now();
 const items=(Array.isArray(g)?g:[]).filter(x=>!x.expires_at||new Date(x.expires_at).getTime()>now);
 return res.status(200).json({ok:true,paid_coins:u[0].paid_coins||0,free_coins:u[0].free_coins||0,items});
}
