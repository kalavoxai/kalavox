<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Buy Coins - KalaVox</title><link rel="icon" href="/logo-header-black.png">
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif}
body{background:#08080f;color:#fff;min-height:100vh}
.topbar{max-width:1100px;margin:0 auto;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:0;background:rgba(8,8,15,.97);z-index:100;border-bottom:1px solid #23233a}
.logo-img{height:44px;width:auto;object-fit:contain;display:block}
.topbar a.logo-link{background:#000;padding:0;border-radius:0}
.top-actions{display:flex;gap:8px;align-items:center}
.top-actions a{color:#fff;text-decoration:none;font-size:14px;font-weight:700;background:#1a1a2e;border:1px solid #2d2d44;padding:10px 16px;border-radius:999px}
.currency-select{background:#1a1a2e;color:#fff;border:1px solid #2d2d44;padding:10px 12px;border-radius:999px;font-weight:700;font-size:14px;cursor:pointer}
.hero{position:relative;max-width:1100px;margin:0 auto;overflow:hidden;border-radius:0 0 30px 30px;background:#fff}
.hero img.main{width:100%;height:520px;object-fit:cover;object-position:68% center;display:block}
.hero-overlay{position:absolute;left:0;top:0;bottom:0;width:58%;display:flex;flex-direction:column;justify-content:center;padding:28px;background:linear-gradient(90deg,rgba(8,8,15,.96),rgba(8,8,15,.88) 68%,rgba(8,8,15,0))}
.hero-overlay h1{color:#fff;font-size:42px;line-height:1.08;font-weight:900;margin:0 0 12px;text-align:left}
.hero-overlay h1 span{background:linear-gradient(135deg,#f59e0b,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.hero-overlay .sub{color:#e5e5ef;font-size:16px;line-height:1.6;margin:0;text-align:left;opacity:1}
.wrap{max-width:980px;margin:0 auto;padding:20px 16px 30px}
.sub{text-align:center;opacity:.75;line-height:1.6;font-size:14px}
.balances{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}
@media(max-width:650px){.logo-img{height:38px}.hero img.main{height:440px;object-position:72% center}.hero-overlay{width:74%;padding:20px}.hero-overlay h1{font-size:30px}.hero-overlay .sub{font-size:14px}}
@media(max-width:600px){.balances{grid-template-columns:1fr}.top-actions a{padding:9px 12px;font-size:13px}.currency-select{padding:9px 8px;font-size:13px}}
.balance{background:#12121f;border:1px solid #23233a;border-radius:20px;padding:18px;text-align:center;line-height:1.7}
.balance b{font-size:28px;color:#fbbf24}
.packs{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:14px;margin-top:20px}
.pack{background:#12121f;border:1px solid #2d2d44;border-radius:18px;padding:20px;text-align:center;line-height:1.7;cursor:pointer;color:#fff}
.pack.active{background:linear-gradient(135deg,#f59e0b,#a855f7);border:0}
.pack .coins{font-size:26px;font-weight:900}.pack .price{font-size:20px;font-weight:900;color:#fbbf24}
.pack .myr{font-size:12px;opacity:.75}
.pack.active .price{color:#fff}.badge{font-size:12px;font-weight:900;background:#fff;color:#7c3aed;border-radius:999px;padding:3px 9px}
.box{background:#12121f;border:1px solid #23233a;border-radius:24px;padding:20px;margin-top:18px}
label{font-size:13px;font-weight:700;display:block;margin:16px 0 6px}
input,select{width:100%;padding:14px;border-radius:12px;border:1px solid #2d2d44;background:#0a0a15;color:#fff;font-size:16px}
.submit{width:100%;padding:17px;border:0;border-radius:14px;margin-top:20px;font-size:17px;font-weight:900;background:linear-gradient(135deg,#f59e0b,#a855f7);color:#fff;cursor:pointer}
.submit:disabled{opacity:.6;cursor:not-allowed}
#msg{text-align:center;margin-top:16px;font-weight:700;line-height:1.7}
.note{font-size:13px;opacity:.7;line-height:1.7;margin-top:12px}
.footer{max-width:1100px;margin:0 auto;padding:10px 20px 30px;text-align:center;opacity:.65;font-size:12px;line-height:1.7}.footer a{color:#a855f7;text-decoration:none}
.footer-brand{font-size:20px;font-weight:900;color:#fff;opacity:1;margin-bottom:6px}.footer-brand span{color:#a855f7}
</style></head><body>
<div class="topbar"><a href="/" class="logo-link"><img src="/logo-header-black.png" class="logo-img" alt="KalaVox"></a><div class="top-actions"><select id="currencyTop" class="currency-select" aria-label="Display currency"></select><a href="/library/">Library</a><a href="/">Home</a></div></div>
<div class="hero">
<img class="main" src="/hero-coins.jpg" alt="KalaVox Coins">
<div class="hero-overlay">
<h1>BUY <span>COINS</span></h1>
<p class="sub"><span id="heroRate">10 coins = RM1.00</span> • No discount • Manual payment, no gateway fee<br>Paid Coins = Commercial, clean / own logo, MP3, kept forever for Music/Cover</p>
</div>
</div>
<div class="wrap">
<div class="balances">
<div class="balance">🪙 Paid Coins<br><b id="paidBal">-</b><br><small>Commercial generations</small></div>
<div class="balance">🎁 Free Coins<br><b id="freeBal">-</b><br><small>Personal, watermark, 14 days Music/Cover</small></div>
</div>
<div class="packs" id="packs"><p class="sub">Loading coin packs...</p></div>
<p class="note" id="fxNote" style="text-align:center">Prices in MYR. Charge in MYR.</p>
<form class="box" id="buyForm">
<h2 id="selected">Selected: 300 coins, RM30.00</h2>
<p class="note">Pay manually using payment details shown by admin / WhatsApp, then submit proof. Coins added after admin confirms. First purchase: existing unexpired free creations convert to Commercial, watermark removed.</p>
<label>Payment Method</label>
<select name="method" required><option value="">Choose method</option><option>Bank Transfer</option><option>DuitNow</option><option>Touch n Go eWallet</option><option>Other</option></select>
<label>Your Name / Reference</label><input name="reference" placeholder="Name used for payment" required>
<label>Upload Payment Proof</label><input type="file" name="proof" accept="image/*,.pdf" required>
<button class="submit" id="submitBtn">Submit Payment, 300 Coins RM30.00</button>
<div id="msg"></div>
<p class="note">Paid Account forever after first purchase, even balance zero: queue priority, Private, own logo, Paid badge. Future Free Coins generations remain Personal watermark. Coins cannot mix in one generation.</p>
</form>
</div>
<div class="footer"><div class="footer-brand">Kala<span>Vox</span></div><a href="/">Home</a> • <a href="/coins/">Coins</a> • <a href="/movie/">Movie</a> • <a href="/contact/">Contact Us</a> • <a href="/terms/">Terms, Privacy &amp; Copyright</a> • © 2026 KalaVox. All Rights Reserved.<br>Prices estimated in selected currency. Charge in MYR.</div>
<script>
const CURRENCIES=['MYR','USD','SGD','CNY','EUR','GBP','JPY','KRW','INR','IDR','PHP','THB'];
let FX={MYR:1},fxDate='',fxGate=null;
let currency='MYR';
let packCode='COINS_300',coins=300,priceMyr=30;
const msg=document.getElementById('msg');
const badges={COINS_300:'Most Popular',COINS_1000:'Best for Creators',COINS_3000:'Serious Creators'};
const notes={COINS_100:'10 Standard Songs',COINS_300:'2 Premium Videos 15s',COINS_600:'60 Standard Songs',COINS_1000:'50 Premium Songs',COINS_3000:'20 Premium Videos 15s'};
const currencyTop=document.getElementById('currencyTop');
CURRENCIES.forEach(c=>currencyTop.add(new Option(c,c)));
function savedCurrency(){
  const c=(document.cookie.match(/(?:^|; )kv_currency=([^;]+)/)||[])[1];
  const v=c||localStorage.getItem('kv_currency')||localStorage.getItem('kv_display_currency')||'';
  return CURRENCIES.includes(v)?v:'';
}
function saveCurrency(v){
  localStorage.setItem('kv_currency',v);
  localStorage.removeItem('kv_display_currency');
  document.cookie='kv_currency='+v+';path=/;max-age=31536000;SameSite=Lax';
}
currency=savedCurrency()||'MYR';
currencyTop.value=currency;
function fmtMyr(myr){
  return 'RM'+Number(myr).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
}
function fmt(myr){
  if(currency==='MYR')return fmtMyr(myr);
  const v=Number(myr)*(FX[currency]||0);
  if(!v)return fmtMyr(myr);
  const dec=['JPY','KRW','IDR'].includes(currency)?0:2;
  return '≈ '+currency+' '+v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
}
function refreshPrices(){
  document.querySelectorAll('.pack').forEach(b=>{
    const myr=parseFloat(b.dataset.myr);
    b.querySelector('.price').textContent=fmt(myr);
    b.querySelector('.myr').textContent=currency==='MYR'?'':fmtMyr(myr)+' charge';
  });
  document.getElementById('heroRate').textContent='10 coins = '+fmt(1);
  document.getElementById('selected').textContent='Selected: '+coins.toLocaleString()+' coins, '+fmtMyr(priceMyr)+(currency==='MYR'?'':' ('+fmt(priceMyr)+')');
  document.getElementById('submitBtn').textContent='Submit Payment, '+coins.toLocaleString()+' Coins '+fmtMyr(priceMyr);
  const fxNote=document.getElementById('fxNote');
  if(fxGate&&fxGate.status==='FX_STALE'){
    fxNote.textContent='Exchange rates are outdated ('+fxDate+'). Purchases temporarily unavailable.';
    fxNote.style.color='#f87171';
  }else if(currency==='MYR'){
    fxNote.textContent='Prices in MYR. Charge in MYR.';
    fxNote.style.color='';
  }else{
    fxNote.textContent='Prices estimated in '+currency+' based on Bank Negara Malaysia rate'+(fxDate?' as of '+fxDate:'')+'. Charge in MYR.';
    fxNote.style.color='';
  }
}
currencyTop.onchange=()=>{
  currency=currencyTop.value;
  saveCurrency(currency);
  refreshPrices();
};
function selectPack(b){
  packCode=b.dataset.code;coins=parseInt(b.dataset.coins,10);priceMyr=parseFloat(b.dataset.myr);
  document.querySelectorAll('.pack').forEach(x=>x.classList.toggle('active',x===b));
  refreshPrices();
}
fetch('/api/coin-packs').then(r=>r.json()).then(j=>{
  const box=document.getElementById('packs');
  if(!j.ok||!j.packs||!j.packs.length)throw new Error('No packs');
  box.innerHTML='';
  j.packs.filter(p=>p.is_active).sort((a,b)=>a.sort_order-b.sort_order).forEach(p=>{
    const total=p.coins_paid+p.coins_promo;
    const myr=Number(p.price_myr);
    if(!myr)return;
    const b=document.createElement('button');b.type='button';b.className='pack';
    b.dataset.code=p.pack_code;b.dataset.coins=total;b.dataset.myr=myr;
    b.innerHTML=(badges[p.pack_code]?'<span class="badge">'+badges[p.pack_code]+'</span>':'')+
    '<div class="coins">'+total.toLocaleString()+' coins</div>'+
    (p.coins_promo?'<div>+'+p.coins_promo.toLocaleString()+' promo coins</div>':'')+
    '<div class="price"></div><div class="myr"></div>'+(notes[p.pack_code]||'');
    b.onclick=()=>selectPack(b);box.appendChild(b);
    if(p.pack_code==='COINS_300')selectPack(b);
  });
  refreshPrices();
}).catch(()=>{
  document.getElementById('packs').innerHTML='<p class="sub">Coin packs failed to load. Please refresh.</p>';
});
fetch('/api/me').then(r=>r.ok?r.json():null).then(j=>{
  if(!j)return;
  document.getElementById('paidBal').textContent=j.paid_coins??'-';
  document.getElementById('freeBal').textContent=j.free_coins??'-';
}).catch(()=>{});
document.getElementById('buyForm').onsubmit=async e=>{
  e.preventDefault();
  if(fxGate&&!fxGate.ok){
    msg.style.color='#f87171';
    msg.textContent='Exchange rates are outdated. Purchases temporarily unavailable.';
    return;
  }
  const btn=document.getElementById('submitBtn');btn.disabled=true;btn.textContent='Submitting...';
  const data=new FormData(e.target);
  data.append('pack_code',packCode);
  data.append('display_currency',currency);
  try{
    const r=await fetch('/api/payments/manual',{method:'POST',body:data});
    const j=await r.json().catch(()=>({}));
    if(r.status===401){location.href='/login/';return}
    if(!r.ok)throw new Error(j.error||'Submit failed');
    msg.style.color='#4ade80';
    msg.textContent='✅ Payment submitted'+(j.proforma_no?' Proforma '+j.proforma_no:'')+'. Admin will confirm and add '+coins.toLocaleString()+' Paid Coins.';
  }catch(err){
    msg.style.color='#f59e0b';
    msg.textContent='Submit failed, no payment recorded. '+err.message;
  }finally{btn.disabled=false;refreshPrices()}
};
refreshPrices();
fetch('/api/fx-rates').then(r=>r.json()).then(j=>{
  if(!j.ok||!j.rates_from_myr)return;
  FX=j.rates_from_myr;
  fxDate=j.rate_date||'';
  fxGate=j.fx_gate||null;
  if(!savedCurrency()&&CURRENCIES.includes(j.suggested_currency)){
    currency=j.suggested_currency;
    currencyTop.value=currency;
  }
  refreshPrices();
}).catch(()=>{});
</script></body></html>