const WHATSAPP_NUMBER = "923062365713";
const SERVICE_FEE = "500";
const AI_DAILY_LIMIT = 10;

const $ = id => document.getElementById(id);
let entries = JSON.parse(localStorage.getItem('digiHelpEntries') || '[]');
const money = n => 'Rs ' + Number(n).toLocaleString('en-PK');

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function render() {
  const income = entries.filter(x => x.kind === 'income').reduce((s, x) => s + x.amount, 0);
  const expense = entries.filter(x => x.kind === 'expense').reduce((s, x) => s + x.amount, 0);
  $('incomeTotal').textContent = money(income);
  $('expenseTotal').textContent = money(expense);
  $('balanceTotal').textContent = money(income - expense);
  $('entries').innerHTML = entries.length
    ? entries.slice().reverse().map(x => `<div class="entry"><div>${escapeHtml(x.note)}<small>${new Date(x.date).toLocaleDateString('ur-PK')}</small></div><b class="${x.kind === 'income' ? 'plus' : 'minus'}">${x.kind === 'income' ? '+' : '−'} ${money(x.amount)}</b></div>`).join('')
    : '<p class="empty">ابھی کوئی اندراج موجود نہیں۔</p>';
}

$('entryForm').addEventListener('submit', e => {
  e.preventDefault();
  const amount = Number($('amount').value);
  if (!amount || amount < 1) return;
  entries.push({ kind: $('kind').value, note: $('note').value.trim(), amount, date: new Date().toISOString() });
  localStorage.setItem('digiHelpEntries', JSON.stringify(entries));
  $('entryForm').reset();
  render();
});

$('clearBtn').addEventListener('click', () => {
  if (confirm('کیا آپ واقعی تمام اندراجات مٹانا چاہتے ہیں؟')) {
    entries = [];
    localStorage.removeItem('digiHelpEntries');
    render();
  }
});

let deferredPrompt;
$('installBtn').hidden = true;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  $('installBtn').hidden = false;
});
$('installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('installBtn').hidden = true;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

const billLinks = {
  LESCO: 'https://bill.pitc.com.pk/lescobill', MEPCO: 'https://bill.pitc.com.pk/mepcobill',
  IESCO: 'https://bill.pitc.com.pk/iescobill', FESCO: 'https://bill.pitc.com.pk/fescobill',
  GEPCO: 'https://bill.pitc.com.pk/gepcobill', PESCO: 'https://bill.pitc.com.pk/pescobill',
  HESCO: 'https://bill.pitc.com.pk/hescobill', SEPCO: 'https://bill.pitc.com.pk/sepcobill',
  QESCO: 'https://bill.pitc.com.pk/qescobill', TESCO: 'https://bill.pitc.com.pk/tescobill',
  HAZECO: 'https://bill.pitc.com.pk/hazecobill', KE: 'https://www.ke.com.pk/customer-services/bill-payment/',
  SNGPL: 'https://www.sngpl.com.pk/', SSGC: 'https://viewbill.ssgc.com.pk/'
};

$('billType').addEventListener('change', () => {
  const gas = $('billType').value === 'gas';
  $('billCompany').value = gas ? 'SNGPL' : 'LESCO';
  [...$('billCompany').options].forEach(o => {
    o.hidden = gas ? !['SNGPL', 'SSGC'].includes(o.value) : ['SNGPL', 'SSGC'].includes(o.value);
  });
});

$('billBtn').addEventListener('click', () => {
  const url = billLinks[$('billCompany').value];
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
});

// VIP separate boxes logic
function openPanel(panelId, cardEl) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.service-box').forEach(c => c.classList.remove('active'));
  const target = $(panelId);
  if (target) {
    target.classList.add('active');
    if (cardEl) cardEl.classList.add('active');
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function closePanels() {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.service-box').forEach(c => c.classList.remove('active'));
}

function sendWa(msg) {
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
}

function eobiWhatsApp() {
  const name = $('eobiName').value.trim();
  const cnic = $('eobiCnic').value.trim();
  const msg =
    `السلام علیکم! مجھے Digi-Help سے EOBI اسٹیٹس اور کنٹری بیوشن چیک کروانا ہے۔\n` +
    (name ? `نام: ${name}\n` : '') +
    (cnic ? `CNIC / EOBI نمبر: ${cnic}\n` : '') +
    `سروس فیس: ${SERVICE_FEE} روپے`;
  sendWa(msg);
}

function checkBenazir() {
  const cnic = $('bispCnic').value.trim();
  const el = $('bispMsg');
  if (cnic && navigator.clipboard) navigator.clipboard.writeText(cnic).catch(() => {});
  el.style.display = 'block';
  el.innerHTML = cnic
    ? `CNIC (<strong>${escapeHtml(cnic)}</strong>) کاپی ہو گیا ہے۔ اب <strong>8171 پورٹل</strong> میں پیسٹ کریں۔`
    : '8171 پورٹل کھل رہا ہے، وہاں اپنا شناختی کارڈ نمبر درج کریں۔';
  window.open('https://8171.bisp.gov.pk/', '_blank', 'noopener,noreferrer');
}

function bispWhatsApp() {
  const cnic = $('bispCnic').value.trim();
  const msg =
    `السلام علیکم! مجھے بینظیر (BISP 8171) قسط کی معلومات درکار ہیں۔\n` +
    (cnic ? `CNIC نمبر: ${cnic}\n` : '') +
    `سروس فیس: ${SERVICE_FEE} روپے`;
  sendWa(msg);
}

function calculateTax() {
  const val = parseFloat($('taxIncome').value);
  const period = $('taxPeriod').value;
  const out = $('taxResult');
  out.style.display = 'block';
  if (isNaN(val) || val <= 0) {
    out.textContent = 'براہ کرم درست تنخواہ / آمدنی درج کریں۔';
    return;
  }
  const annual = period === 'monthly' ? val * 12 : val;
  let tax = 0;
  if (annual <= 600000) tax = 0;
  else if (annual <= 1200000) tax = (annual - 600000) * 0.01;
  else if (annual <= 2200000) tax = 6000 + (annual - 1200000) * 0.11;
  else if (annual <= 3200000) tax = 116000 + (annual - 2200000) * 0.23;
  else if (annual <= 4100000) tax = 346000 + (annual - 3200000) * 0.30;
  else tax = 616000 + (annual - 4100000) * 0.35;

  const monthlyTax = Math.round(tax / 12);
  const netMonthly = Math.round((annual - tax) / 12);
  out.innerHTML = `
    <strong>ٹیکس حساب (اندازاً):</strong><br>
    سالانہ آمدنی: <strong>Rs. ${Math.round(annual).toLocaleString()}</strong><br>
    سالانہ ٹیکس: <strong>Rs. ${Math.round(tax).toLocaleString()}</strong><br>
    ماہانہ ٹیکس: <strong>Rs. ${monthlyTax.toLocaleString()}</strong><br>
    ٹیکس کے بعد ماہانہ تنخواہ: <strong>Rs. ${netMonthly.toLocaleString()}</strong>
  `;
}

function getAiUsage() {
  const today = new Date().toISOString().slice(0, 10);
  const saved = JSON.parse(localStorage.getItem('digi_ai_usage') || '{}');
  return saved.date === today ? saved : { date: today, count: 0 };
}

function updateAiLimit() {
  const usage = getAiUsage();
  const rem = Math.max(0, AI_DAILY_LIMIT - usage.count);
  if ($('aiLimitText')) $('aiLimitText').textContent = `آج کے مفت AI سوالات باقی ہیں: ${rem} / ${AI_DAILY_LIMIT}`;
}

function appendAi(text, who) {
  const div = document.createElement('div');
  div.className = `msg ${who}`;
  div.textContent = text;
  $('aiChat').appendChild(div);
  $('aiChat').scrollTop = $('aiChat').scrollHeight;
}

function replyAi(q) {
  const l = q.toLowerCase();
  if (l.includes('eobi') || q.includes('ای او بی آئی')) return 'EOBI باکس کھولیں اور سیدھا واٹس ایپ (+923062365713) پر CNIC بھیجیں۔ فیس 500 روپے ہے۔';
  if (l.includes('8171') || l.includes('bisp') || q.includes('بینظیر') || q.includes('قسط')) return 'بینظیر قسط باکس میں CNIC لکھیں اور 8171 پورٹل کھولیں۔';
  if (l.includes('tax') || q.includes('ٹیکس')) return 'ٹیکس کیلکولیٹر باکس میں ماہانہ یا سالانہ تنخواہ درج کریں۔';
  if (q.includes('بل') || l.includes('bill')) return 'بل چیک باکس میں بجلی یا گیس کی کمپنی منتخب کر کے آفیشل پورٹل کھولیں۔';
  return 'میں EOBI، بینظیر 8171، ٹیکس کیلکولیٹر، بل چیک اور گھریلو کھاتہ میں مدد کر سکتا ہوں۔';
}

function askAi() {
  const q = $('aiInput').value.trim();
  if (!q) return;
  const usage = getAiUsage();
  if (usage.count >= AI_DAILY_LIMIT) {
    appendAi('آج کے 10 مفت AI سوالات پورے ہو گئے ہیں۔ کل دوبارہ کوشش کریں یا واٹس ایپ پر رابطہ کریں۔', 'bot');
    return;
  }
  appendAi(q, 'user');
  $('aiInput').value = '';
  usage.count += 1;
  localStorage.setItem('digi_ai_usage', JSON.stringify(usage));
  updateAiLimit();
  setTimeout(() => appendAi(replyAi(q), 'bot'), 250);
}

document.addEventListener('DOMContentLoaded', () => {
  updateAiLimit();
  $('aiInput').addEventListener('keydown', e => { if (e.key === 'Enter') askAi(); });
});

render();
