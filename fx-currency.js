(function(){
var NAMES={MYR:'Malaysian Ringgit',USD:'US Dollar',SGD:'Singapore Dollar',CNY:'Chinese Yuan',EUR:'Euro',GBP:'British Pound',JPY:'Japanese Yen',KRW:'Korean Won',INR:'Indian Rupee',IDR:'Indonesian Rupiah',PHP:'Philippine Peso',THB:'Thai Baht',AUD:'Australian Dollar',HKD:'Hong Kong Dollar',TWD:'Taiwan Dollar',VND:'Vietnamese Dong',AED:'UAE Dirham',SAR:'Saudi Riyal',BND:'Brunei Dollar',CAD:'Canadian Dollar',CHF:'Swiss Franc',EGP:'Egyptian Pound',KHR:'Cambodian Riel',MMK:'Myanmar Kyat',NPR:'Nepalese Rupee',NZD:'New Zealand Dollar',PKR:'Pakistani Rupee'};
if(!document.getElementById('kvCurStyle')){
  var st=document.createElement('style');st.id='kvCurStyle';
  st.textContent='.kv-cur-wrap{position:relative;display:inline-block}.kv-cur-btn{background:#1a1a2e;color:#fff;border:1px solid #2d2d44;border-radius:999px;padding:10px 14px;font-size:14px;font-weight:700;cursor:pointer}.kv-cur-panel{position:absolute;right:0;top:calc(100% + 8px);width:270px;max-width:86vw;background:#141424;border:1px solid #2d2d44;border-radius:14px;padding:10px;z-index:999;box-shadow:0 18px 50px rgba(0,0,0,.5)}.kv-cur-search{width:100%;box-sizing:border-box;background:#1a1a2e;color:#fff;border:1px solid #2d2d44;border-radius:10px;padding:10px;font-size:14px;outline:none}.kv-cur-list{max-height:320px;overflow:auto;margin-top:8px}.kv-cur-item{display:flex;justify-content:space-between;gap:10px;width:100%;box-sizing:border-box;background:none;border:0;color:#fff;text-align:left;padding:10px;border-radius:10px;cursor:pointer;font-size:14px}.kv-cur-item:hover,.kv-cur-item.active{background:#23233d}.kv-cur-name{color:#a8a8c0;font-size:12px;text-align:right}.kv-cur-pin{color:#f5c542;font-size:11px;font-weight:700}';
  document.head.appendChild(st);
}
window.KvCurrency={mount:function(select,opts){
  opts=opts||{};
  var currencies=(opts.currencies||[]).slice(),suggested=opts.suggested||'',value=opts.value||select.value||'MYR';
  var wrap=document.createElement('span');wrap.className='kv-cur-wrap';
  select.parentNode.insertBefore(wrap,select);wrap.appendChild(select);select.style.display='none';
  var btn=document.createElement('button');btn.type='button';btn.className='kv-cur-btn';btn.setAttribute('aria-label','Currency');
  var panel=document.createElement('div');panel.className='kv-cur-panel';panel.style.display='none';
  var search=document.createElement('input');search.className='kv-cur-search';search.placeholder='Search currency...';
  var list=document.createElement('div');list.className='kv-cur-list';
  panel.appendChild(search);panel.appendChild(list);wrap.appendChild(btn);wrap.appendChild(panel);
  function ordered(){
    var arr=currencies.slice();
    if(suggested&&arr.includes(suggested))arr=[suggested].concat(arr.filter(function(c){return c!==suggested;}));
    return arr;
  }
  function render(){
    btn.textContent=value+' ▾';select.value=value;
    var q=search.value.trim().toLowerCase();list.innerHTML='';
    ordered().filter(function(c){return !q||c.toLowerCase().includes(q)||(NAMES[c]||'').toLowerCase().includes(q);})
    .forEach(function(c){
      var b=document.createElement('button');b.type='button';b.className='kv-cur-item'+(c===value?' active':'');
      b.innerHTML='<span><b>'+c+'</b>'+(c===suggested?' <span class="kv-cur-pin">Suggested</span>':'')+'</span><span class="kv-cur-name">'+(NAMES[c]||'')+'</span>';
      b.onclick=function(){value=c;panel.style.display='none';search.value='';render();if(opts.onChange)opts.onChange(c);};
      list.appendChild(b);
    });
    if(!list.children.length)list.innerHTML='<div style="color:#a8a8c0;padding:10px;font-size:14px">No currency found</div>';
  }
  btn.onclick=function(e){e.stopPropagation();panel.style.display=panel.style.display==='none'?'block':'none';if(panel.style.display==='block')search.focus();};
  panel.onclick=function(e){e.stopPropagation();};
  search.oninput=render;
  document.addEventListener('click',function(){panel.style.display='none';});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')panel.style.display='none';});
  render();
  return{
    setList:function(list2,suggested2,value2){currencies=(list2||[]).slice();if(suggested2!==undefined)suggested=suggested2;if(value2)value=value2;render();},
    setValue:function(v){value=v;render();}
  };
}};
})();
