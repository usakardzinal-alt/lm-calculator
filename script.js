const exchangeRate = 90;
const extraSkuPrice = 150;
const agencyMarkup = 1.35;

const basePrices = {
  "Главная карточка товара": 40,
  "Полный комплект карточек для 1 SKU": 180,
  "Упаковка 1 SKU": 500,
  "Адаптация SKU": 150,
  "Препресс": 120,
  "Marketplace Visual Audit": 150,
  "Launch Kit": 900
};

const complexityMultipliers = {
  Basic: 1,
  Standard: 1.4,
  Premium: 2
};

const urgencyMultipliers = {
  "Обычная": 0,
  "Срочная": 0.2,
  "Очень срочная": 0.35
};

const timelines = {
  "Главная карточка товара": "1–2 рабочих дня",
  "Полный комплект карточек для 1 SKU": "3–5 рабочих дней",
  "Упаковка 1 SKU": "7–10 рабочих дней",
  "Адаптация SKU": "2–3 рабочих дня",
  "Препресс": "2–4 рабочих дня",
  "Marketplace Visual Audit": "2–3 рабочих дня",
  "Launch Kit": "10–14 рабочих дней"
};

const includedItems = {
  "Главная карточка товара": ["дизайн главной карточки", "работа с композицией", "базовая типографика", "подготовка финального файла"],
  "Полный комплект карточек для 1 SKU": ["главная карточка", "дополнительные слайды", "структура преимуществ", "базовая инфографика", "подготовка финальных файлов"],
  "Упаковка 1 SKU": ["дизайн упаковки 1 SKU", "визуальная концепция", "работа с лицевой и базовыми сторонами", "подготовка макета к передаче"],
  "Адаптация SKU": ["адаптация утверждённой системы под дополнительный SKU", "цветовая / вкусовая / продуктовая дифференциация", "подготовка файлов по структуре линейки"],
  "Препресс": ["базовая подготовка макета к производству", "проверка технических параметров", "подготовка файлов для передачи"],
  "Marketplace Visual Audit": ["анализ главной карточки", "анализ визуальной структуры", "оценка читаемости", "оценка CTR-потенциала", "список ошибок и рекомендаций"],
  "Launch Kit": ["упаковочная / визуальная система запуска", "marketplace visuals", "базовые launch-материалы", "подготовка структуры для вывода продукта"]
};

const excludedItems = {
  "Главная карточка товара": ["фотосъёмка", "3D", "ретушь сложных исходников", "разработка всей визуальной системы"],
  "Полный комплект карточек для 1 SKU": ["фотосъёмка", "3D", "сложный копирайтинг", "A/B-тестирование"],
  "Упаковка 1 SKU": ["нейминг", "регистрация товарного знака", "юридическая проверка claims", "печатные пробы", "сложный препресс"],
  "Адаптация SKU": ["новая концепция с нуля", "изменение всей системы бренда", "дополнительная фотосъёмка"],
  "Препресс": ["ответственность за печать на стороне типографии", "печатные пробы", "сложные технические консультации с производством"],
  "Marketplace Visual Audit": ["редизайн карточек", "запуск рекламы", "аналитика рекламного кабинета"],
  "Launch Kit": ["стратегия бренда с нуля", "рекламные кампании", "производство упаковки", "фотосъёмка", "юридическая проверка"]
};

const form = document.querySelector("#calculatorForm");
const result = document.querySelector("#result");
const resetButton = document.querySelector("#resetButton");
const copyButton = document.querySelector("#copyButton");
const copyMessage = document.querySelector("#copyMessage");
let currentProposalText = "";

function getFormData() {
  const formData = new FormData(form);
  const skuCount = Math.max(1, Number(formData.get("skuCount")) || 1);
  const extraSkuCount = Math.max(0, Number(formData.get("extraSkuCount")) || 0);

  form.skuCount.value = skuCount;
  form.extraSkuCount.value = extraSkuCount;

  return {
    projectName: formData.get("projectName").trim() || "Без названия",
    serviceType: formData.get("serviceType"),
    skuCount,
    extraSkuCount,
    complexity: formData.get("complexity"),
    urgency: formData.get("urgency"),
    clientFormat: formData.get("clientFormat"),
    currency: formData.get("currency"),
    comment: formData.get("comment").trim()
  };
}

// calculatePrice computes all commercial values in USD first and then converts the rounded result to the selected currency.
function calculatePrice(data) {
  const basePrice = basePrices[data.serviceType];
  const complexityPrice = basePrice * complexityMultipliers[data.complexity];
  const extraSkuTotal = data.extraSkuCount * extraSkuPrice;
  const subtotal = complexityPrice + extraSkuTotal;
  const urgencyPrice = subtotal * urgencyMultipliers[data.urgency];
  const agencyNet = subtotal + urgencyPrice;
  const recommendedClient = data.clientFormat === "Прямой клиент" ? agencyNet : agencyNet * agencyMarkup;
  const agencyMargin = data.clientFormat === "Прямой клиент" ? 0 : recommendedClient - agencyNet;

  return {
    internalCost: roundPrice(agencyNet),
    agencyNet: roundPrice(agencyNet),
    recommendedClient: roundPrice(recommendedClient),
    agencyMargin: roundPrice(agencyMargin)
  };
}

// roundPrice applies LM pricing tiers: 10 USD under 300, 50 USD up to 1000, and 100 USD above 1000.
function roundPrice(value) {
  if (value <= 0) return 0;
  if (value < 300) return Math.round(value / 10) * 10;
  if (value <= 1000) return Math.round(value / 50) * 50;
  return Math.round(value / 100) * 100;
}

// formatCurrency converts USD values to the selected currency and formats them for display.
function formatCurrency(valueUsd, currency) {
  const value = currency === "RUB" ? valueUsd * exchangeRate : valueUsd;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(value);
}

function getTimeline(serviceType, extraSkuCount) {
  const extraText = extraSkuCount > 0 ? " + 2–3 рабочих дня за каждый дополнительный SKU" : "";
  return `${timelines[serviceType]}${extraText}`;
}

function renderList(items) {
  return items.map((item) => `<li>${item}</li>`).join("");
}

// generateProposalText builds the short commercial proposal copy from the selected inputs and calculated prices.
function generateProposalText(data, prices, timeline) {
  const included = includedItems[data.serviceType].join(", ");
  const excluded = excludedItems[data.serviceType].join(", ");

  if (data.clientFormat === "Прямой клиент") {
    return `Для проекта "${data.projectName}" рекомендуем формат: ${data.serviceType}.

В работу входит: ${included}.

Ориентировочный срок: ${timeline}.

Стоимость проекта: ${formatCurrency(prices.recommendedClient, data.currency)}.

Не входит в базовый объём: ${excluded}.`;
  }

  return `Для проекта "${data.projectName}" рекомендуем формат: ${data.serviceType}.

В работу входит: ${included}.

Ориентировочный срок: ${timeline}.

Agency net price: ${formatCurrency(prices.agencyNet, data.currency)}.
Recommended client price: ${formatCurrency(prices.recommendedClient, data.currency)}.
Ориентировочная маржа агентства: ${formatCurrency(prices.agencyMargin, data.currency)}.

Не входит в базовый объём: ${excluded}.`;
}

// renderResult draws the result card with project metadata, prices, scope lists, and proposal text.
function renderResult(data, prices) {
  const timeline = getTimeline(data.serviceType, data.extraSkuCount);
  currentProposalText = generateProposalText(data, prices, timeline);

  result.innerHTML = `
    <div class="section-heading">
      <h2>Итог расчёта</h2>
      <p>Расчёт выполнен в ${data.currency}. Базовые настройки можно изменить в script.js.</p>
    </div>

    <div class="result-grid">
      <div class="metric"><span class="label">Internal LM cost</span><strong>${formatCurrency(prices.internalCost, data.currency)}</strong></div>
      <div class="metric"><span class="label">Agency net price</span><strong>${formatCurrency(prices.agencyNet, data.currency)}</strong></div>
      <div class="metric"><span class="label">Recommended client price</span><strong>${formatCurrency(prices.recommendedClient, data.currency)}</strong></div>
      <div class="metric"><span class="label">Agency margin</span><strong>${formatCurrency(prices.agencyMargin, data.currency)}</strong></div>
    </div>

    <div class="meta-grid">
      <div class="meta-item"><span class="label">Название проекта</span>${data.projectName}</div>
      <div class="meta-item"><span class="label">Тип услуги</span>${data.serviceType}</div>
      <div class="meta-item"><span class="label">Количество SKU</span>${data.skuCount}</div>
      <div class="meta-item"><span class="label">Дополнительные SKU</span>${data.extraSkuCount}</div>
      <div class="meta-item"><span class="label">Сложность</span>${data.complexity}</div>
      <div class="meta-item"><span class="label">Срочность</span>${data.urgency}</div>
      <div class="meta-item"><span class="label">Формат клиента</span>${data.clientFormat}</div>
      <div class="meta-item"><span class="label">Валюта</span>${data.currency}</div>
      <div class="meta-item"><span class="label">Срок</span>${timeline}</div>
      ${data.comment ? `<div class="meta-item"><span class="label">Комментарий</span>${data.comment}</div>` : ""}
    </div>

    <div class="result-columns">
      <div class="info-block">
        <h3>Что входит</h3>
        <ul>${renderList(includedItems[data.serviceType])}</ul>
      </div>
      <div class="info-block">
        <h3>Что не входит</h3>
        <ul>${renderList(excludedItems[data.serviceType])}</ul>
      </div>
    </div>

    <div class="proposal-block">
      <h3>Текст для КП</h3>
      <pre>${currentProposalText}</pre>
    </div>
  `;

  result.hidden = false;
  copyButton.disabled = false;
  copyMessage.textContent = "";
}

// resetForm returns the calculator to its initial state and hides previous results.
function resetForm() {
  form.reset();
  form.skuCount.value = 1;
  form.extraSkuCount.value = 0;
  result.hidden = true;
  result.innerHTML = "";
  currentProposalText = "";
  copyButton.disabled = true;
  copyMessage.textContent = "";
}

// copyProposalText copies only the generated proposal copy to the clipboard and shows a confirmation message.
async function copyProposalText() {
  if (!currentProposalText) return;

  try {
    await navigator.clipboard.writeText(currentProposalText);
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = currentProposalText;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }

  copyMessage.textContent = "Текст для КП скопирован";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = getFormData();
  const prices = calculatePrice(data);
  renderResult(data, prices);
});

form.currency.addEventListener("change", () => {
  if (result.hidden) return;
  const data = getFormData();
  const prices = calculatePrice(data);
  renderResult(data, prices);
});

resetButton.addEventListener("click", resetForm);
copyButton.addEventListener("click", copyProposalText);
