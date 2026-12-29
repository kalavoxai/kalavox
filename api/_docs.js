const esc=s=>String(s??'').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)').replace(/[^\x20-\x7E]/g,'');
export function makePdf(lines){
  let y=800,txt='BT /F1 11 Tf\n';
  for(const [t,size,bold] of lines){txt+=`/F${bold?2:1} ${size||11} Tf 50 ${y} Td (${esc(t)}) Tj -50 -${y} Td\n`;y-=(size||11)+7;}
  txt+='ET';
  const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  `<< /Length ${txt.length} >>\nstream\n${txt}\nendstream`];
  let pdf='%PDF-1.4\n',off=[];
  objs.forEach((o,i)=>{off.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});
  const xref=pdf.length;
  pdf+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  pdf+=`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf,'ascii').toString('base64');
}
  const money=(c,a)=>{const z=['IDR','JPY','KRW','VND','CLP','ISK','UGX','XAF','XOF','XPF'].includes(c);return `${c||'MYR'} ${Number(a||0).toLocaleString('en-US',{minimumFractionDigits:z?0:2,maximumFractionDigits:z?0:2})}`;};
function docLines(kind,p,u){
  const no=kind==='INVOICE'?p.invoice_no:kind==='RECEIPT'?p.receipt_no:p.proforma_no;
  const cur=p.display_currency||p.currency, amt=p.display_amount??p.gross_amount;
  const myrAmt=p.gross_myr??p.gross_amount;
  const L=[['KalaVox',22,1],['CAED Heritage Sdn. Bhd.',12,1]];
  if(process.env.COMPANY_SSM)L.push([`SSM: ${process.env.COMPANY_SSM}`,10]);
  if(process.env.COMPANY_ADDRESS)L.push([process.env.COMPANY_ADDRESS,10]);
  L.push(['admin@kalavox.app',10],['',10],[kind,18,1],[`No: ${no||'-'}`,11,1],
  [`Date: ${new Date(p.updated_at||p.created_at).toISOString().slice(0,10)}`,11],['',10],
  ['Billed To:',11,1],[u.full_name||u.username||'',11],[u.email||'',11],[p.phone_e164||u.phone||'',11],['',10],
  [`Item: ${p.pack_name||p.pack_code||'KalaVox Coins'}`,11],
  [`Paid Coins: ${p.coins_paid||0}`,11],[`Promo Coins: ${p.coins_promo||0}`,11],
  [`Payment Method: ${p.payment_method||'-'}`,11],['',10],
  [`Total: ${money('MYR',myrAmt)}`,13,1]);
  if(cur!=='MYR'&&amt)L.push([`Estimated: ${money(cur,amt)} (reference only)`,11]);
  if(kind==='RECEIPT')L.push(['Status: PAID',12,1]);
  if(kind==='PROFORMA INVOICE')L.push(['Status: AWAITING PAYMENT CONFIRMATION',11,1],['This is not a tax invoice or receipt.',10]);
  L.push(['',10],['Thank you for using KalaVox.',11]);
  return L;
}
export async function sendPaymentEmail(type,p,u,extra={}){
  if(!u?.email||!process.env.RESEND_API_KEY)return{ok:false,error:'no email/key'};
  let subject,text,attachments=[];
  if(type==='confirmed'){
    subject=`KalaVox Payment Confirmed - ${p.invoice_no}`;
    text=`Hi ${u.full_name||u.username||''},\n\nPayment confirmed.\nInvoice: ${p.invoice_no}\nReceipt: ${p.receipt_no}\nCoins added: ${(p.coins_paid||0)+(p.coins_promo||0)}\nNew balance: ${extra.coins_balance??''}\n\nInvoice and receipt attached.\nKalaVox`;
    attachments=[{filename:`${p.invoice_no}.pdf`,content:makePdf(docLines('INVOICE',p,u))},
                 {filename:`${p.receipt_no}.pdf`,content:makePdf(docLines('RECEIPT',p,u))}];
  }else if(type==='rejected'){
    subject=`KalaVox Payment Not Confirmed - ${p.proforma_no||''}`;
    text=`Hi ${u.full_name||u.username||''},\n\nWe could not confirm this payment.${extra.reason?'\nReason: '+extra.reason:''}\nPlease contact admin@kalavox.app with your payment proof.\n\nKalaVox`;
  }else{
    subject=`KalaVox Proforma Invoice - ${p.proforma_no}`;
    text=`Hi ${u.full_name||u.username||''},\n\nPayment submission received. We confirm within 24 hours.\nProforma: ${p.proforma_no}\n\nProforma invoice attached.\nKalaVox`;
    attachments=[{filename:`${p.proforma_no}.pdf`,content:makePdf(docLines('PROFORMA INVOICE',p,u))}];
  }
  const r=await fetch('https://api.resend.com/emails',{method:'POST',
    headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({from:process.env.EMAIL_FROM||'admin@kalavox.app',to:[u.email],subject,text,attachments})});
  return{ok:r.ok,error:r.ok?'':await r.text()};
}
