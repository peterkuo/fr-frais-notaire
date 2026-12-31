'use strict';

// Frozen baseline snapshot of pre-migration computeNotaryFees() (from app.js HEAD 53f647f).
// Used solely for reproducible 3-way shadow differential testing against calculator-kit + independent Oracles.
const SCALE_BRACKETS = [
  { max: 6500, rate: 0.03870, key: 'bracket1' },
  { max: 17000, rate: 0.01596, key: 'bracket2' },
  { max: 60000, rate: 0.01064, key: 'bracket3' },
  { max: Infinity, rate: 0.00799, key: 'bracket4' }
];
const TVA_RATE = 0.20;
const MIN_EMOLUMENT_HT = 90;
const DISCOUNT_THRESHOLD = 100000;
const DISCOUNT_RATE = 0.20;
const MUNICIPAL_RATE = 0.012;
const STATE_ASSIETTE_RATE = 0.0237;
const CSI_RATE = 0.001;
const CSI_MIN = 15;
const NEUF_TPF_RATE = 0.00715;
const VALID_DMTO = ['5.00', '4.50', '3.80'];

function computeNotaryFeesLegacy({ price, type = 'ancien', dmto = '5.00', disbursements = 1200, discount = false }) {
  const safePrice = Number.isFinite(price) && price > 0 ? Math.min(price, 1e9) : 0;
  const safeType = type === 'neuf' ? 'neuf' : 'ancien';
  const safeDmtoStr = VALID_DMTO.includes(String(dmto)) ? String(dmto) : '5.00';
  const deptRate = Number(safeDmtoStr) / 100;
  const safeDisb = safePrice === 0 ? 0 : Math.max(0, Math.min(15000, Number.isFinite(disbursements) ? disbursements : 1200));

  let prev = 0;
  let rawEmolHt = 0;
  const brackets = SCALE_BRACKETS.map(b => {
    const slice = Math.max(0, Math.min(safePrice, b.max) - prev);
    const amount = slice * b.rate;
    rawEmolHt += amount;
    prev = b.max;
    return { key: b.key, base: slice, rate: b.rate, amount };
  });

  let discountAmount = 0;
  if (discount && safePrice > DISCOUNT_THRESHOLD) {
    discountAmount = (safePrice - DISCOUNT_THRESHOLD) * 0.00799 * DISCOUNT_RATE;
  }

  let emolHtAfterDiscount = Math.max(0, rawEmolHt - discountAmount);
  let floorApplied = false;
  if (safePrice > 0 && emolHtAfterDiscount < MIN_EMOLUMENT_HT) {
    emolHtAfterDiscount = MIN_EMOLUMENT_HT;
    floorApplied = true;
  }
  const tva = emolHtAfterDiscount * TVA_RATE;
  const emolumentsTtc = emolHtAfterDiscount + tva;

  let deptTax = 0;
  let municipalTax = 0;
  let stateAssiette = 0;
  let neufTpf = 0;
  const csi = safePrice > 0 ? Math.max(CSI_MIN, safePrice * CSI_RATE) : 0;

  if (safeType === 'ancien') {
    deptTax = safePrice * deptRate;
    municipalTax = safePrice * MUNICIPAL_RATE;
    stateAssiette = deptTax * STATE_ASSIETTE_RATE;
  } else {
    neufTpf = safePrice * NEUF_TPF_RATE;
  }

  const taxesTotal = deptTax + municipalTax + stateAssiette + neufTpf + csi;
  const total = taxesTotal + emolumentsTtc + safeDisb;
  const rate = safePrice > 0 ? (total / safePrice) * 100 : 0;

  return {
    price: safePrice,
    type: safeType,
    dmto: safeDmtoStr,
    deptRate,
    taxes: { deptTax, municipalTax, stateAssiette, neufTpf, csi, total: taxesTotal },
    emoluments: {
      brackets,
      rawHt: rawEmolHt,
      discountAmount,
      floorApplied,
      ht: emolHtAfterDiscount,
      tva,
      ttc: emolumentsTtc
    },
    disbursements: safeDisb,
    total,
    totalBudget: safePrice + total,
    rate
  };
}

module.exports = { computeNotaryFeesLegacy };
