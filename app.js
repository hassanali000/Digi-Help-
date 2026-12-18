const $=id=>document.getElementById(id);
let entries=JSON.parse(localStorage.getItem('digiHelpEntries')||'[]');
const money=n=>'Rs '+Number(n).toLocaleString('en-PK');
function render(){
 const income=entries.filter(x=>x.kind==='income').reduce((s,x)=>s+x.amount,0);
 const expense=entries.filter(x=>x.kind==='expense').reduce((s,x)=>s+x.amount,0);
 $('incomeTotal').textContent=money(income);$('expenseTotal').textContent=money(expense);$('balanceTotal').textContent=money(income-expense);
 $('entries').innerHTML=entries.length?entries.slice().reverse().map(x=>`<div class="entry"><div>${escapeHtml(x.note)}<small>${new Date(x.date).toLocaleDateString('ur-PK')}</small></div><b class="${x.kind==='income'?'plus':'minus'}">${x.kind==='income'?'+':'−'} ${money(x.amount)}</b></div>`).join(''):'<p class="empty">ابھی کوئی اندراج موجود نہیں۔</p>';
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('entryForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('amount').value);if(!amount||amount<1)return;entries.push({kind:$('kind').value,note:$('note').value.trim(),amount,date:new Date().toISOString()});localStorage.setItem('digiHelpEntries',JSON.stringify(entries));$('entryForm').reset();render();});
$('clearBtn').addEventListener('click',()=>{if(confirm('کیا آپ واقعی تمام اندراجات مٹانا چاہتے ہیں؟')){entries=[];localStorage.removeItem('digiHelpEntries');render();}});
let deferredPrompt;$('installBtn').hidden=true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false;});
$('installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').hidden=true;});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();

const billLinks={
  LESCO:'https://bill.pitc.com.pk/lescobill',MEPCO:'https://bill.pitc.com.pk/mepcobill',
  IESCO:'https://bill.pitc.com.pk/iescobill',FESCO:'https://bill.pitc.com.pk/fescobill',
  GEPCO:'https://bill.pitc.com.pk/gepcobill',PESCO:'https://bill.pitc.com.pk/pescobill',
  HESCO:'https://bill.pitc.com.pk/hescobill',SEPCO:'https://bill.pitc.com.pk/sepcobill',
  QESCO:'https://bill.pitc.com.pk/qescobill',TESCO:'https://bill.pitc.com.pk/tescobill',
  HAZECO:'https://bill.pitc.com.pk/hazecobill',KE:'https://www.ke.com.pk/customer-services/bill-payment/',
  SNGPL:'https://www.sngpl.com.pk/',SSGC:'https://viewbill.ssgc.com.pk/'
};
$('billType').addEventListener('change',()=>{
 const gas=$('billType').value==='gas';
 $('billCompany').value=gas?'SNGPL':'LESCO';
 [...$('billCompany').options].forEach(o=>o.hidden=gas?!['SNGPL','SSGC'].includes(o.value):['SNGPL','SSGC'].includes(o.value));
});
$('billBtn').addEventListener('click',()=>{
 const company=$('billCompany').value;
 const url=billLinks[company];
 if(url)window.open(url,'_blank','noopener,noreferrer');
});
