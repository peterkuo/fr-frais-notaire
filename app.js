'use strict';

// Single-engine runtime backed by calculator-kit (calc-kit.js + calc-descriptor.js).
// Statutory basis: Code de commerce art. A444-91, Arrêté du 26 février 2016, Loi de finances 2025/2026.
const _CK = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _DESC = (typeof module !== 'undefined' && module.exports)
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_CK || !_DESC) {
  throw new Error('fr-frais-notaire: calc-kit.js and calc-descriptor.js must load before app.js');
}

const _engine = _CK.createCalculatorEngine(_DESC);

const LAW_META = Object.freeze({
  region: _DESC.LAW_META.region,
  jurisdiction: _DESC.LAW_META.jurisdiction,
  taxYear: _DESC.LAW_META.taxYear,
  effectiveFrom: _DESC.LAW_META.effectiveFrom,
  effectiveTo: _DESC.LAW_META.effectiveTo,
  reviewDue: _DESC.LAW_META.reviewDue,
  authority: _DESC.LAW_META.authority,
  officialUrl: _DESC.LAW_META.officialUrl,
  checkedAt: _DESC.LAW_META.checkedAt,
  timeZone: _DESC.LAW_META.timeZone
});

const SCALE_META = [
  { key: 'bracket1', rate: 0.03870 },
  { key: 'bracket2', rate: 0.01596 },
  { key: 'bracket3', rate: 0.01064 },
  { key: 'bracket4', rate: 0.00799 }
];
const MIN_EMOLUMENT_HT = 90;
const STATE_ASSIETTE_RATE = 0.0237;
const VALID_DMTO = ['5.00', '4.50', '3.80'];
const CANONICAL_URL = 'https://peterkuo.github.io/fr-frais-notaire/';
const STORAGE_KEY = 'fr-frais-notaire.state';
const LANG_STORAGE_KEY = 'fr-frais-notaire.language';
const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  price: 250000,
  type: 'ancien',
  dmto: '5.00',
  disbursements: 1200,
  discount: false
});

function checkReviewDue(now = new Date()) {
  return _CK.checkLawReviewDue(LAW_META, now);
}

function exact1e8ToNumber(bigVal) {
  return Number(bigVal) / 1e8;
}

function calculateFromKit(rawInputs, options = {}) {
  return _engine.evaluate(rawInputs, options);
}

function computeNotaryFees({ price, type = 'ancien', dmto = '5.00', disbursements = 1200, discount = false }) {
  const safeType = type === 'neuf' ? 'neuf' : 'ancien';
  const safeDmtoStr = VALID_DMTO.includes(String(dmto)) ? String(dmto) : '5.00';
  const deptRate = Number(safeDmtoStr) / 100;
  const safePrice = Number.isFinite(price) && price > 0 ? Math.min(Math.round(price), 1e9) : 0;

  if (safePrice === 0) {
    return {
      price: 0,
      type: safeType,
      dmto: safeDmtoStr,
      deptRate,
      taxes: { deptTax: 0, municipalTax: 0, stateAssiette: 0, neufTpf: 0, csi: 0, total: 0 },
      emoluments: {
        brackets: SCALE_META.map(m => ({ key: m.key, base: 0, rate: m.rate, amount: 0 })),
        rawHt: 0,
        discountAmount: 0,
        floorApplied: false,
        ht: 0,
        tva: 0,
        ttc: 0
      },
      disbursements: 0,
      total: 0,
      totalBudget: 0,
      rate: 0,
      cents: {
        transferTax: 0,
        csi: 0,
        taxesTotal: 0,
        emolRawHt: 0,
        emolDiscount: 0,
        emolHt: 0,
        emolTva: 0,
        emolTtc: 0,
        total: 0,
        totalBudget: 0,
        effectiveRateBps: 0
      }
    };
  }

  const safeDisb = Math.max(0, Math.min(15000, Number.isFinite(disbursements) ? Math.round(disbursements) : 1200));
  const kitRes = _engine.evaluate({
    price: String(safePrice),
    type: safeType,
    dmto: safeDmtoStr,
    disbursements: String(safeDisb),
    discount: Boolean(discount)
  });

  if (!kitRes.actionsAllowed || !kitRes.snapshot) {
    throw new Error('calculator-kit evaluation failed: ' + (kitRes.reason || 'unknown'));
  }

  const out = kitRes.snapshot.outputs;
  const brackets = out.emolBrackets.map((b, i) => ({
    key: SCALE_META[i].key,
    base: Number(b.taxable) / 1e5,
    rate: SCALE_META[i].rate,
    amount: Number(b.unroundedNum / 100000n) / 1e5
  }));

  const total = exact1e8ToNumber(out.total1e8);
  const totalBudget = exact1e8ToNumber(out.totalBudget1e8);

  return {
    price: safePrice,
    type: safeType,
    dmto: safeDmtoStr,
    deptRate,
    taxes: {
      deptTax: exact1e8ToNumber(out.deptTax1e8),
      municipalTax: exact1e8ToNumber(out.municipalTax1e8),
      stateAssiette: exact1e8ToNumber(out.stateAssiette1e8),
      neufTpf: exact1e8ToNumber(out.neufTpf1e8),
      csi: exact1e8ToNumber(out.csi1e8),
      total: exact1e8ToNumber(out.taxesTotal1e8)
    },
    emoluments: {
      brackets,
      rawHt: exact1e8ToNumber(out.emolRawHt1e8),
      discountAmount: exact1e8ToNumber(out.emolDiscount1e8),
      floorApplied: Boolean(out.floorApplied),
      ht: exact1e8ToNumber(out.emolHt1e8),
      tva: exact1e8ToNumber(out.emolTva1e8),
      ttc: exact1e8ToNumber(out.emolTtc1e8)
    },
    disbursements: safeDisb,
    total,
    totalBudget,
    rate: Number(out.effectiveRateBps) / 100,
    cents: {
      transferTax: Number(out.transferTaxCents),
      csi: Number(out.csiCents),
      taxesTotal: Number(out.taxesTotalCents),
      emolRawHt: Number(out.emolRawHtCents),
      emolDiscount: Number(out.emolDiscountCents),
      emolHt: Number(out.emolHtCents),
      emolTva: Number(out.emolTvaCents),
      emolTtc: Number(out.emolTtcCents),
      total: Number(out.totalFeesCents),
      totalBudget: Number(out.totalBudgetCents),
      effectiveRateBps: Number(out.effectiveRateBps)
    }
  };
}

function normalizeStoredState(parsed, parsePriceFn) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { status: 'invalid', state: { ...DEFAULT_STATE }, preserveRaw: true };
  }
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > 1) {
    return { status: 'future-schema', state: { ...DEFAULT_STATE }, preserveRaw: true };
  }
  const hasValidPrice = Object.hasOwn(parsed, 'price');
  const nextPrice = hasValidPrice ? parsePriceFn(parsed.price) : DEFAULT_STATE.price;
  const nextDisb = Number.isFinite(Number(parsed.disbursements)) && Number(parsed.disbursements) >= 0
    ? Math.min(15000, Math.round(Number(parsed.disbursements)))
    : DEFAULT_STATE.disbursements;
  return {
    status: 'ok',
    preserveRaw: false,
    state: {
      schemaVersion: 1,
      price: nextPrice,
      type: parsed.type === 'neuf' ? 'neuf' : 'ancien',
      dmto: VALID_DMTO.includes(String(parsed.dmto)) ? String(parsed.dmto) : DEFAULT_STATE.dmto,
      disbursements: nextDisb,
      discount: Boolean(parsed.discount)
    }
  };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const languageSelect = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastAction = el('toastAction');
  let toastTimer = 0;
  let undoSnapshot = null;
  let preserveExistingStorage = false;

  function hideToast() {
    clearTimeout(toastTimer);
    if (!toast) return;
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
    if (toastAction) toastAction.hidden = true;
  }

  function showToast(message, durationMs = 2000, actionLabel = '', onAction = null) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    if (toastAction) {
      if (actionLabel && typeof onAction === 'function') {
        toastAction.textContent = actionLabel;
        toastAction.hidden = false;
        toastAction.onclick = () => {
          hideToast();
          onAction();
        };
      } else {
        toastAction.hidden = true;
        toastAction.onclick = null;
      }
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, durationMs);
  }

  function showErrorFallback() {
    const banner = el('errorFallback');
    if (banner) banner.hidden = false;
  }

  window.addEventListener('error', showErrorFallback);
  window.addEventListener('unhandledrejection', showErrorFallback);

  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(LANG_STORAGE_KEY)); } catch {}

  el('version').textContent = RELEASE + ' · Beta';
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function parseNumericInput(str) {
    const text = String(str ?? '').trim();
    const grouped = /^[1-9]\d{0,2}(?:[ \u00a0\u202f]\d{3})+$/.test(text);
    const english = currentLang() === 'en' && /^[1-9]\d{0,2}(?:,\d{3})+$/.test(text);
    if (!/^\d+$/.test(text) && !grouped && !english) return null;
    const price = Number(text.replace(/[ ,\u00a0\u202f]/g, ''));
    return price > 0 && price <= 1e9 ? price : null;
  }

  function loadStoredState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      const parsed = JSON.parse(raw);
      const norm = normalizeStoredState(parsed, parseNumericInput);
      if (norm.preserveRaw) preserveExistingStorage = true;
      return norm.state;
    } catch {
      preserveExistingStorage = true;
      return { ...DEFAULT_STATE };
    }
  }

  function parseHashState(base) {
    const rawHash = location.hash.replace(/^#/, '');
    if (!rawHash) return base;
    const params = new URLSearchParams(rawHash);
    const next = { ...base };
    if (params.has('price')) {
      next.price = parseNumericInput(params.get('price'));
    }
    if (params.has('type')) {
      const t = params.get('type');
      if (t === 'ancien' || t === 'neuf') next.type = t;
    }
    if (params.has('dmto')) {
      const d = params.get('dmto');
      if (VALID_DMTO.includes(d)) next.dmto = d;
    }
    return next;
  }

  let state = parseHashState(loadStoredState());

  function saveState() {
    if (preserveExistingStorage) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function formatEuro(amount, lang, decimals = 0) {
    const locale = lang === 'fr' ? 'fr-FR' : 'en-GB';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(amount);
  }

  function formatPercent(pct, lang, decimals = 2) {
    const locale = lang === 'fr' ? 'fr-FR' : 'en-GB';
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(pct) + (lang === 'fr' ? ' %' : '%');
  }

  function formatPlainNumber(n, lang) {
    if (!n) return '';
    const locale = lang === 'fr' ? 'fr-FR' : 'en-US';
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n);
  }

  function fillTemplate(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  }

  function buildShareText(res, lang) {
    const t = messages[lang];
    const typeLabel = res.type === 'ancien' ? t.typeAncien : t.typeNeuf;
    const lines = [
      `${t.appTitle} (${typeLabel}) — ${formatEuro(res.price, lang)}`,
      `• ${t.totalLabel}: ${formatEuro(res.total, lang)} (${formatPercent(res.rate, lang)})`,
      `• ${t.taxesLabel}: ${formatEuro(res.taxes.total, lang)}`,
      `• ${t.emolumentsLabel}: ${formatEuro(res.emoluments.ttc, lang)}`,
      `• ${t.disbursementsLabel}: ${formatEuro(res.disbursements, lang)}`,
      `${t.totalBudgetLabel}: ${formatEuro(res.totalBudget, lang)}`
    ];
    return lines.join('\n');
  }

  function buildShareUrl() {
    const params = new URLSearchParams({
      price: String(state.price),
      type: state.type,
      dmto: state.dmto
    });
    const base = location.protocol === 'https:' && location.hostname === 'peterkuo.github.io'
      ? location.origin + location.pathname
      : CANONICAL_URL;
    return base + '#' + params.toString();
  }

  function render() {
    const lang = currentLang();
    const t = messages[lang];

    const reviewBanner = el('lawReviewNotice');
    if (reviewBanner) {
      reviewBanner.hidden = !checkReviewDue(new Date()).due;
    }

    el('typeAncien').setAttribute('aria-pressed', String(state.type === 'ancien'));
    el('typeNeuf').setAttribute('aria-pressed', String(state.type === 'neuf'));

    const dmtoSelect = el('dmtoRate');
    dmtoSelect.value = state.dmto;
    dmtoSelect.disabled = state.type === 'neuf';
    el('dmtoNeufHint').hidden = state.type !== 'neuf';

    for (const chip of document.querySelectorAll('.chip')) {
      const p = Number(chip.dataset.price);
      chip.setAttribute('aria-pressed', String(state.price === p));
    }

    el('disbursementsInput').value = String(state.disbursements);
    el('discountToggle').checked = Boolean(state.discount);

    const invalid = state.price === null;
    el('priceInput').setAttribute('aria-invalid', String(invalid));
    el('priceHint').textContent = invalid ? t.priceError : t.priceHint;
    for (const id of ['copyBtn', 'shareBtn', 'switchCompare']) el(id).disabled = invalid;
    if (invalid) {
      for (const id of ['totalFees', 'totalRate', 'totalBudget', 'taxTotal', 'emolTotal', 'disbTotal']) el(id).textContent = '—';
      for (const id of ['taxDetail', 'emolDetail', 'compareText']) el(id).textContent = '';
      for (const id of ['barTax', 'barEmol', 'barDisb']) el(id).style.width = '0%';
      el('bracketList').replaceChildren();
      return;
    }
    const res = computeNotaryFees(state);
    const otherRes = computeNotaryFees({ ...state, type: state.type === 'ancien' ? 'neuf' : 'ancien' });
    el('totalFees').textContent = formatEuro(res.total, lang);
    el('totalRate').textContent = formatPercent(res.rate, lang);
    el('totalBudget').textContent = formatEuro(res.totalBudget, lang);

    const sum = res.total > 0 ? res.total : 1;
    el('barTax').style.width = ((res.taxes.total / sum) * 100).toFixed(2) + '%';
    el('barEmol').style.width = ((res.emoluments.ttc / sum) * 100).toFixed(2) + '%';
    el('barDisb').style.width = ((res.disbursements / sum) * 100).toFixed(2) + '%';

    el('taxTotal').textContent = formatEuro(res.taxes.total, lang);
    if (res.type === 'ancien') {
      const assiettePct = (Number(res.dmto) * STATE_ASSIETTE_RATE);
      el('taxDetail').textContent = fillTemplate(t.taxDetailAncien, {
        dept: formatPercent(Number(res.dmto), lang),
        assiette: formatPercent(assiettePct, lang)
      });
    } else {
      el('taxDetail').textContent = t.taxDetailNeuf;
    }

    el('emolTotal').textContent = formatEuro(res.emoluments.ttc, lang);
    el('emolDetail').textContent = fillTemplate(t.emolDetail, {
      ht: formatEuro(res.emoluments.ht, lang),
      tva: formatEuro(res.emoluments.tva, lang)
    });

    const bList = el('bracketList');
    bList.replaceChildren();
    for (const b of res.emoluments.brackets) {
      const li = document.createElement('li');
      const lbl = document.createElement('span');
      lbl.textContent = t[b.key];
      const val = document.createElement('strong');
      val.textContent = formatEuro(b.amount, lang, 2);
      li.append(lbl, val);
      bList.append(li);
    }
    if (res.emoluments.discountAmount > 0) {
      const li = document.createElement('li');
      const lbl = document.createElement('span');
      lbl.textContent = t.bracketDiscount;
      const val = document.createElement('strong');
      val.textContent = '−' + formatEuro(res.emoluments.discountAmount, lang, 2);
      li.append(lbl, val);
      bList.append(li);
    }
    if (res.emoluments.floorApplied) {
      const li = document.createElement('li');
      const lbl = document.createElement('span');
      lbl.textContent = t.bracketFloor;
      const val = document.createElement('strong');
      val.textContent = formatEuro(MIN_EMOLUMENT_HT, lang, 2);
      li.append(lbl, val);
      bList.append(li);
    }
    const tvaLi = document.createElement('li');
    const tvaLbl = document.createElement('span');
    tvaLbl.textContent = t.tvaLine;
    const tvaVal = document.createElement('strong');
    tvaVal.textContent = formatEuro(res.emoluments.tva, lang, 2);
    tvaLi.append(tvaLbl, tvaVal);
    bList.append(tvaLi);

    el('disbTotal').textContent = formatEuro(res.disbursements, lang);

    const diff = Math.abs(res.total - otherRes.total);
    if (state.type === 'ancien') {
      el('compareText').textContent = fillTemplate(t.compareToNeuf, {
        amount: formatEuro(otherRes.total, lang),
        rate: formatPercent(otherRes.rate, lang),
        diff: formatEuro(diff, lang)
      });
      el('switchCompare').textContent = t.switchToNeuf;
    } else {
      el('compareText').textContent = fillTemplate(t.compareToAncien, {
        dept: formatPercent(Number(state.dmto), lang),
        amount: formatEuro(otherRes.total, lang),
        rate: formatPercent(otherRes.rate, lang),
        diff: formatEuro(diff, lang)
      });
      el('switchCompare').textContent = t.switchToAncien;
    }
  }

  function translate() {
    const code = currentLang();
    const t = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    document.title = t.appTitle + ' · FR';
    languageSelect.options[0].textContent = t.auto;
    languageSelect.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) {
      el(id).setAttribute('aria-label', t[id]);
    }
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key] !== undefined) node.textContent = t[key];
    }
    const priceInput = el('priceInput');
    if (state.price !== null && document.activeElement !== priceInput) {
      priceInput.value = state.price ? formatPlainNumber(state.price, code) : '';
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'fr-frais-notaire', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  languageSelect.onchange = () => {
    choice = matchLanguage(languageSelect.value);
    try {
      if (choice) localStorage.setItem(LANG_STORAGE_KEY, choice);
      else localStorage.removeItem(LANG_STORAGE_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };

  window.addEventListener('languagechange', () => {
    if (!choice) translate();
  });

  el('help').onclick = () => dialog.showModal();

  el('typeAncien').onclick = () => {
    state.type = 'ancien';
    saveState();
    render();
  };

  el('typeNeuf').onclick = () => {
    state.type = 'neuf';
    saveState();
    render();
  };

  el('switchCompare').onclick = () => {
    state.type = state.type === 'ancien' ? 'neuf' : 'ancien';
    saveState();
    render();
  };

  const priceInput = el('priceInput');
  if (state.price === null) priceInput.value = '';
  priceInput.addEventListener('input', () => {
    state.price = parseNumericInput(priceInput.value);
    saveState();
    render();
  });
  priceInput.addEventListener('blur', () => {
    if (state.price === null) return;
    priceInput.value = state.price ? formatPlainNumber(state.price, currentLang()) : '';
  });

  for (const id of ['preset150', 'preset250', 'preset350', 'preset500']) {
    el(id).onclick = () => {
      state.price = Number(el(id).dataset.price);
      priceInput.value = formatPlainNumber(state.price, currentLang());
      saveState();
      render();
    };
  }

  el('dmtoRate').onchange = () => {
    state.dmto = VALID_DMTO.includes(el('dmtoRate').value) ? el('dmtoRate').value : '5.00';
    saveState();
    render();
  };

  el('disbursementsInput').addEventListener('input', () => {
    const val = Number(el('disbursementsInput').value);
    state.disbursements = Number.isFinite(val) && val >= 0 ? Math.min(15000, Math.round(val)) : 0;
    saveState();
    render();
  });

  el('discountToggle').onchange = () => {
    state.discount = el('discountToggle').checked;
    saveState();
    render();
  };

  el('resetDefaults').onclick = () => {
    const lang = currentLang();
    const t = messages[lang];
    undoSnapshot = { ...state };
    state = { ...DEFAULT_STATE };
    preserveExistingStorage = false;
    priceInput.value = formatPlainNumber(state.price, lang);
    saveState();
    render();
    showToast(t.defaultsRestored, 4200, t.undo, () => {
      if (!undoSnapshot) return;
      state = { ...undoSnapshot };
      undoSnapshot = null;
      priceInput.value = state.price ? formatPlainNumber(state.price, currentLang()) : '';
      saveState();
      render();
    });
  };

  el('errorReset').onclick = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    preserveExistingStorage = false;
    state = { ...DEFAULT_STATE };
    const banner = el('errorFallback');
    if (banner) banner.hidden = true;
    translate();
  };

  async function copyText(text) {
    if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
      try {
        await copyWithSelection(text);
        return true;
      } catch {}
    }
    return false;
  }

  el('copyBtn').onclick = async () => {
    if (state.price === null) return;
    const lang = currentLang();
    const t = messages[lang];
    const res = computeNotaryFees(state);
    const ok = await copyText(buildShareText(res, lang));
    showToast(ok ? t.copied : t.shareFailed);
  };

  el('shareBtn').onclick = async () => {
    if (state.price === null) return;
    const lang = currentLang();
    const t = messages[lang];
    const res = computeNotaryFees(state);
    const url = buildShareUrl();
    const text = buildShareText(res, lang);
    if (navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, text, url });
        showToast(t.shared);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    const ok = await copyText(text + '\n' + url);
    showToast(ok ? t.copied : t.shareFailed);
  };

  document.addEventListener('keydown', event => {
    if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !dialog.open) {
        event.preventDefault();
        dialog.showModal();
      }
    }
  });

  translate();
}

if (typeof module !== 'undefined') {
  module.exports = { computeNotaryFees, LAW_META, checkReviewDue, calculateFromKit, normalizeStoredState };
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
