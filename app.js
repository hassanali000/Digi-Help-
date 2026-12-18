const WHATSAPP_NUMBER = "923062365713";
const SERVICE_FEE = "500";
const AI_DAILY_LIMIT = 10;

// Switch active box / panel
function openPanel(panelId, cardEl) {
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".service-box").forEach(c => c.classList.remove("active"));

  const target = document.getElementById(panelId);
  if (target) {
    target.classList.add("active");
    if (cardEl) cardEl.classList.add("active");
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function closePanels() {
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".service-box").forEach(c => c.classList.remove("active"));
}

// Direct WhatsApp helper
function sendToWhatsApp(message) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

// 1. EOBI Box -> Direct WhatsApp Message
function eobiWhatsApp() {
  const name = document.getElementById("eobiName").value.trim();
  const cnic = document.getElementById("eobiCnic").value.trim();
  const text =
    `السلام علیکم! مجھے Digi-Help سے EOBI اسٹیٹس اور کنٹری بیوشن چیک کروانا ہے۔\n` +
    (name ? `نام: ${name}\n` : "") +
    (cnic ? `CNIC / EOBI نمبر: ${cnic}\n` : "") +
    `سروس فیس: ${SERVICE_FEE} روپے`;
  sendToWhatsApp(text);
}

// 2. Benazir (BISP 8171) Box -> Copy CNIC & open official 8171 web portal or WhatsApp
function checkBenazir() {
  const cnic = document.getElementById("bispCnic").value.trim();
  const statusEl = document.getElementById("bispMsg");
  if (cnic && navigator.clipboard) {
    navigator.clipboard.writeText(cnic).catch(() => {});
    statusEl.innerHTML = `آپ کا CNIC (<strong>${cnic}</strong>) کاپی ہو گیا ہے۔ اب <strong>8171 پورٹل</strong> میں پیسٹ کر کے چیک کریں۔`;
  } else {
    statusEl.textContent = "8171 سرکاری پورٹل کھل رہا ہے، وہاں اپنا شناختی کارڈ نمبر درج کریں۔";
  }
  statusEl.style.display = "block";
  window.open("https://8171.bisp.gov.pk/", "_blank", "noopener,noreferrer");
}

function bispWhatsApp() {
  const cnic = document.getElementById("bispCnic").value.trim();
  const text =
    `السلام علیکم! مجھے بینظیر (BISP 8171) قسط کی معلومات درکار ہیں۔\n` +
    (cnic ? `CNIC نمبر: ${cnic}\n` : "") +
    `سروس فیس: ${SERVICE_FEE} روپے`;
  sendToWhatsApp(text);
}

// 3. Pakistan Income Tax Calculator (Salaried Annual / Monthly)
function calculateTax() {
  const incomeInput = parseFloat(document.getElementById("taxIncome").value);
  const period = document.getElementById("taxPeriod").value;
  const out = document.getElementById("taxResult");

  if (isNaN(incomeInput) || incomeInput <= 0) {
    out.style.display = "block";
    out.innerHTML = "براہ کرم اپنی درست تنخواہ / آمدنی درج کریں۔";
    return;
  }

  const annual = period === "monthly" ? incomeInput * 12 : incomeInput;
  let annualTax = 0;

  // Approximate Pakistan salaried tax slabs (Finance Act)
  if (annual <= 600000) {
    annualTax = 0;
  } else if (annual <= 1200000) {
    annualTax = (annual - 600000) * 0.01;
  } else if (annual <= 2200000) {
    annualTax = 6000 + (annual - 1200000) * 0.11;
  } else if (annual <= 3200000) {
    annualTax = 116000 + (annual - 2200000) * 0.23;
  } else if (annual <= 4100000) {
    annualTax = 346000 + (annual - 3200000) * 0.30;
  } else {
    annualTax = 616000 + (annual - 4100000) * 0.35;
  }

  const monthlyTax = Math.round(annualTax / 12);
  const netMonthly = Math.round((annual - annualTax) / 12);

  out.style.display = "block";
  out.innerHTML = `
    <strong>ٹیکس حساب کا نتیجہ (اندازاً):</strong><br>
    سالانہ آمدنی: <strong>Rs. ${Math.round(annual).toLocaleString()}</strong><br>
    سالانہ ٹیکس: <strong>Rs. ${Math.round(annualTax).toLocaleString()}</strong><br>
    ماہانہ ٹیکس: <strong>Rs. ${monthlyTax.toLocaleString()}</strong><br>
    ٹیکس کے بعد ماہانہ تنخواہ: <strong>Rs. ${netMonthly.toLocaleString()}</strong>
    <div style="margin-top:8px;font-size:12px;color:#475569;">نوٹ: یہ اندازہ تنخواہ دار طبقے کے مطابق ہے۔ درست ریٹرن/ٹیکس رہنمائی کے لیے واٹس ایپ پر رابطہ کریں۔</div>
  `;
}

// 4. Free Ask AI (built-in instant smart assistant with daily free limit)
function getAiUsage() {
  const today = new Date().toISOString().slice(0, 10);
  const saved = JSON.parse(localStorage.getItem("digi_ai_usage") || "{}");
  if (saved.date !== today) {
    return { date: today, count: 0 };
  }
  return saved;
}

function updateAiLimitLabel() {
  const usage = getAiUsage();
  const rem = Math.max(0, AI_DAILY_LIMIT - usage.count);
  const el = document.getElementById("aiLimitText");
  if (el) {
    el.textContent = `آج کے مفت AI سوالات باقی ہیں: ${rem} / ${AI_DAILY_LIMIT}`;
  }
}

function appendAiMsg(text, sender) {
  const chat = document.getElementById("aiChat");
  const div = document.createElement("div");
  div.className = `msg ${sender}`;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

function getSmartReply(q) {
  const lower = q.toLowerCase();
  if (lower.includes("eobi") || q.includes("ای او بی آئی") || q.includes("پنشن")) {
    return "EOBI اسٹیٹس اور کنٹری بیوشن چیک کروانے کے لیے اوپر 'EOBI' باکس کھولیں اور سیدھا واٹس ایپ پر اپنا CNIC بھیجیں۔ مکمل مدد کی سروس فیس 500 روپے ہے۔";
  }
  if (lower.includes("bisp") || lower.includes("benazir") || lower.includes("8171") || q.includes("بینظیر") || q.includes("قسط")) {
    return "بینظیر انکم سپورٹ (8171) قسط چیک کرنے کے لیے 'بینظیر قسط' باکس کھولیں، اپنا شناختی کارڈ نمبر لکھیں اور سرکاری 8171 پورٹل پر چیک کریں۔";
  }
  if (lower.includes("tax") || q.includes("ٹیکس") || q.includes("تنخواہ")) {
    return "ٹیکس معلوم کرنے کے لیے 'ٹیکس کیلکولیٹر' باکس کھولیں اور اپنی ماہانہ یا سالانہ تنخواہ درج کریں۔ یہ خودکار طور پر ٹیکس نکال کر دکھا دے گا۔";
  }
  if (lower.includes("fee") || lower.includes("fees") || q.includes("فیس") || q.includes("پیسے")) {
    return "Digi-Help پر ذاتی آن لائن رہنمائی اور سروس چیک کروانے کی فیس 500 روپے ہے۔";
  }
  if (lower.includes("whatsapp") || lower.includes("number") || q.includes("واٹس ایپ") || q.includes("نمبر") || q.includes("رابطہ")) {
    return "ہمارا واٹس ایپ نمبر +923062365713 ہے۔ آپ نیچے دیے گئے ہرے واٹس ایپ بٹن سے بھی سیدھا میسج کر سکتے ہیں۔";
  }
  return "میں آپ کی EOBI، بینظیر قسط (8171)، اور ٹیکس کیلکولیٹر کے بارے میں رہنمائی کر سکتا ہوں۔ اگر آپ کو مزید تفصیل چاہیے تو اپنا سوال واضح لکھیں یا واٹس ایپ (+923062365713) پر رابطہ کریں۔";
}

function askAi() {
  const input = document.getElementById("aiInput");
  const q = input.value.trim();
  if (!q) return;

  const usage = getAiUsage();
  if (usage.count >= AI_DAILY_LIMIT) {
    appendAiMsg("آج کی مفت AI حد (10 سوالات) پوری ہو گئی ہے۔ مزید مدد کے لیے کل دوبارہ کوشش کریں یا واٹس ایپ پر رابطہ کریں۔", "bot");
    return;
  }

  appendAiMsg(q, "user");
  input.value = "";

  usage.count += 1;
  localStorage.setItem("digi_ai_usage", JSON.stringify(usage));
  updateAiLimitLabel();

  setTimeout(() => {
    appendAiMsg(getSmartReply(q), "bot");
  }, 300);
}

document.addEventListener("DOMContentLoaded", () => {
  updateAiLimitLabel();
  const aiInput = document.getElementById("aiInput");
  if (aiInput) {
    aiInput.addEventListener("keydown", e => {
      if (e.key === "Enter") askAi();
    });
  }
});
