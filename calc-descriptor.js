'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "fr-frais-notaire",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "FR",
    "jurisdiction": "FR-National",
    "taxYear": "2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Service-Public.fr / Conseil Supérieur du Notariat (Code de commerce art. A444-91, Arrêté du 26 février 2016, Loi de finances 2025/2026)",
    "officialUrl": "https://www.service-public.fr/particuliers/vosdroits/F17701",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Paris",
    "sources": [
      "S1 — Service-Public.fr (F17701): Frais de notaire lors de l'achat immobilier (Ancien DMTO 5,00 % / 4,50 % / 3,80 %, Neuf TPF 0,715 %)",
      "S2 — Conseil Supérieur du Notariat (notaires.fr): Tarif réglementé des notaires (3,870 % / 1,596 % / 1,064 % / 0,799 % HT + TVA 20 %, min 90 € HT, remise 20 % > 100 000 €, CSI 0,10 % min 15 €)"
    ],
    "exclusions": [
      "Excludes buyer-paid agency fees, movable furniture, mortgage guarantee fees, and bank arrangement fees"
    ],
    "assumptions": [
      "Whole-euro net seller purchase price between 1 and 1,000,000,000 EUR; disbursements entered as whole EUR (0 to 15,000)"
    ]
  },
  "ruleSets": [
    {
      "id": "fr-notaire-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "fr2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "price",
      "type": "integer",
      "min": "1",
      "max": "1000000000",
      "default": "250000",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "type",
      "type": "enum",
      "options": [
        "ancien",
        "neuf"
      ],
      "default": "ancien",
      "privacy": "public",
      "required": true
    },
    {
      "id": "dmto",
      "type": "enum",
      "options": [
        "5.00",
        "4.50",
        "3.80"
      ],
      "default": "5.00",
      "privacy": "public",
      "required": true
    },
    {
      "id": "disbursements",
      "type": "integer",
      "min": "0",
      "max": "15000",
      "default": "1200",
      "allowGrouping": false,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "discount",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "ancien-150k",
      "kind": "synthetic",
      "values": {
        "price": "150000",
        "type": "ancien",
        "dmto": "5.00",
        "disbursements": "1200",
        "discount": false
      }
    },
    {
      "id": "ancien-250k",
      "kind": "synthetic",
      "values": {
        "price": "250000",
        "type": "ancien",
        "dmto": "5.00",
        "disbursements": "1200",
        "discount": false
      }
    },
    {
      "id": "ancien-350k",
      "kind": "synthetic",
      "values": {
        "price": "350000",
        "type": "ancien",
        "dmto": "5.00",
        "disbursements": "1200",
        "discount": false
      }
    },
    {
      "id": "ancien-500k",
      "kind": "synthetic",
      "values": {
        "price": "500000",
        "type": "ancien",
        "dmto": "5.00",
        "disbursements": "1200",
        "discount": false
      }
    }
  ],
  "params": {
    "fr2026": {
      "maxPriceEur": "1000000000",
      "maxDisbursementsEur": "15000",
      "notaryScaleTiers": [
        {
          "upTo": "6500",
          "rateNum": "3870"
        },
        {
          "upTo": "17000",
          "rateNum": "1596"
        },
        {
          "upTo": "60000",
          "rateNum": "1064"
        },
        {
          "upTo": null,
          "rateNum": "799"
        }
      ],
      "emolFloor1e8": "9000000000",
      "discountThresholdEur": "100000",
      "discountCombined1e8": "159800",
      "tvaPctNum": "20",
      "tvaPctDen": "100",
      "dmtoRates1e8": {
        "5.00": {
          "dept": "5000000",
          "assiette": "118500",
          "total": "6318500"
        },
        "4.50": {
          "dept": "4500000",
          "assiette": "106650",
          "total": "5806650"
        },
        "3.80": {
          "dept": "3800000",
          "assiette": "90060",
          "total": "5090060"
        }
      },
      "municipalRate1e8": "1200000",
      "neufTpfRate1e8": "715000",
      "csiRate1e8": "100000",
      "csiMin1e8": "1500000000",
      "oneEurIn1e8": "100000000",
      "oneCentIn1e8": "1000000",
      "oneEurIn1e5": "100000",
      "oneRateScale": "1000"
    }
  },
  "nodes": [
    {
      "id": "checkedPrice",
      "op": "round.clamp",
      "args": [
        "$in.price"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxPriceEur"
    },
    {
      "id": "checkedDisbursements",
      "op": "round.clamp",
      "args": [
        "$in.disbursements"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDisbursementsEur"
    },
    {
      "id": "isNeuf",
      "op": "logic.eq",
      "args": [
        "$in.type",
        {
          "literal": "neuf"
        }
      ]
    },
    {
      "id": "price1e5",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.oneEurIn1e5"
      ]
    },
    {
      "id": "rawEmolTiers",
      "op": "tier.progressive",
      "args": [
        "$n.price1e5",
        "$p.notaryScaleTiers"
      ],
      "thresholdScale": "$p.oneEurIn1e5",
      "rateDenominator": 100000,
      "roundAt": "total"
    },
    {
      "id": "emolRawHt1e8",
      "op": "math.mul",
      "args": [
        "$n.rawEmolTiers",
        "$p.oneRateScale"
      ]
    },
    {
      "id": "priceAboveDiscount",
      "op": "math.sub",
      "args": [
        "$n.checkedPrice",
        "$p.discountThresholdEur"
      ]
    },
    {
      "id": "discountBaseEur",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.priceAboveDiscount"
      ]
    },
    {
      "id": "rawDiscount1e8",
      "op": "math.mul",
      "args": [
        "$n.discountBaseEur",
        "$p.discountCombined1e8"
      ]
    },
    {
      "id": "emolDiscount1e8",
      "op": "logic.if",
      "args": [
        "$in.discount",
        "$n.rawDiscount1e8",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "subEmol1e8",
      "op": "math.sub",
      "args": [
        "$n.emolRawHt1e8",
        "$n.emolDiscount1e8"
      ]
    },
    {
      "id": "emolAfterDiscount1e8",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.subEmol1e8"
      ]
    },
    {
      "id": "floorApplied",
      "op": "logic.lt",
      "args": [
        "$n.emolAfterDiscount1e8",
        "$p.emolFloor1e8"
      ]
    },
    {
      "id": "emolHt1e8",
      "op": "logic.if",
      "args": [
        "$n.floorApplied",
        "$p.emolFloor1e8",
        "$n.emolAfterDiscount1e8"
      ]
    },
    {
      "id": "emolTva1e8",
      "op": "math.mulDivRound",
      "args": [
        "$n.emolHt1e8",
        "$p.tvaPctNum",
        "$p.tvaPctDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "emolTtc1e8",
      "op": "math.add",
      "args": [
        "$n.emolHt1e8",
        "$n.emolTva1e8"
      ]
    },
    {
      "id": "deptRate1e8",
      "op": "lookup.exact",
      "args": [
        "$p.dmtoRates1e8",
        "$in.dmto"
      ],
      "field": "dept"
    },
    {
      "id": "assietteRate1e8",
      "op": "lookup.exact",
      "args": [
        "$p.dmtoRates1e8",
        "$in.dmto"
      ],
      "field": "assiette"
    },
    {
      "id": "ancienDeptTax1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$n.deptRate1e8"
      ]
    },
    {
      "id": "ancienMunicipalTax1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.municipalRate1e8"
      ]
    },
    {
      "id": "ancienAssiette1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$n.assietteRate1e8"
      ]
    },
    {
      "id": "ancienDeptPlusMun1e8",
      "op": "math.add",
      "args": [
        "$n.ancienDeptTax1e8",
        "$n.ancienMunicipalTax1e8"
      ]
    },
    {
      "id": "ancienTransferTax1e8",
      "op": "math.add",
      "args": [
        "$n.ancienDeptPlusMun1e8",
        "$n.ancienAssiette1e8"
      ]
    },
    {
      "id": "neufTpfRaw1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.neufTpfRate1e8"
      ]
    },
    {
      "id": "deptTax1e8",
      "op": "logic.if",
      "args": [
        "$n.isNeuf",
        {
          "int": "0"
        },
        "$n.ancienDeptTax1e8"
      ]
    },
    {
      "id": "municipalTax1e8",
      "op": "logic.if",
      "args": [
        "$n.isNeuf",
        {
          "int": "0"
        },
        "$n.ancienMunicipalTax1e8"
      ]
    },
    {
      "id": "stateAssiette1e8",
      "op": "logic.if",
      "args": [
        "$n.isNeuf",
        {
          "int": "0"
        },
        "$n.ancienAssiette1e8"
      ]
    },
    {
      "id": "neufTpf1e8",
      "op": "logic.if",
      "args": [
        "$n.isNeuf",
        "$n.neufTpfRaw1e8",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "transferTax1e8",
      "op": "logic.if",
      "args": [
        "$n.isNeuf",
        "$n.neufTpfRaw1e8",
        "$n.ancienTransferTax1e8"
      ]
    },
    {
      "id": "rawCsi1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.csiRate1e8"
      ]
    },
    {
      "id": "csi1e8",
      "op": "math.max",
      "args": [
        "$p.csiMin1e8",
        "$n.rawCsi1e8"
      ]
    },
    {
      "id": "taxesTotal1e8",
      "op": "math.add",
      "args": [
        "$n.transferTax1e8",
        "$n.csi1e8"
      ]
    },
    {
      "id": "disb1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedDisbursements",
        "$p.oneEurIn1e8"
      ]
    },
    {
      "id": "taxesPlusEmol1e8",
      "op": "math.add",
      "args": [
        "$n.taxesTotal1e8",
        "$n.emolTtc1e8"
      ]
    },
    {
      "id": "total1e8",
      "op": "math.add",
      "args": [
        "$n.taxesPlusEmol1e8",
        "$n.disb1e8"
      ]
    },
    {
      "id": "price1e8",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        "$p.oneEurIn1e8"
      ]
    },
    {
      "id": "totalBudget1e8",
      "op": "math.add",
      "args": [
        "$n.price1e8",
        "$n.total1e8"
      ]
    },
    {
      "id": "ancienTaxesTotal1e8",
      "op": "math.add",
      "args": [
        "$n.ancienTransferTax1e8",
        "$n.csi1e8"
      ]
    },
    {
      "id": "ancienBase1e8",
      "op": "math.add",
      "args": [
        "$n.ancienTaxesTotal1e8",
        "$n.emolTtc1e8"
      ]
    },
    {
      "id": "ancienTotal1e8",
      "op": "math.add",
      "args": [
        "$n.ancienBase1e8",
        "$n.disb1e8"
      ]
    },
    {
      "id": "neufTaxesTotal1e8",
      "op": "math.add",
      "args": [
        "$n.neufTpfRaw1e8",
        "$n.csi1e8"
      ]
    },
    {
      "id": "neufBase1e8",
      "op": "math.add",
      "args": [
        "$n.neufTaxesTotal1e8",
        "$n.emolTtc1e8"
      ]
    },
    {
      "id": "neufTotal1e8",
      "op": "math.add",
      "args": [
        "$n.neufBase1e8",
        "$n.disb1e8"
      ]
    },
    {
      "id": "emolRawHtCents",
      "op": "math.divRound",
      "args": [
        "$n.emolRawHt1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "emolDiscountCents",
      "op": "math.divRound",
      "args": [
        "$n.emolDiscount1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "emolHtCents",
      "op": "math.divRound",
      "args": [
        "$n.emolHt1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "emolTvaCents",
      "op": "math.divRound",
      "args": [
        "$n.emolTva1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "emolTtcCents",
      "op": "math.divRound",
      "args": [
        "$n.emolTtc1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "deptTaxCents",
      "op": "math.divRound",
      "args": [
        "$n.deptTax1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "municipalTaxCents",
      "op": "math.divRound",
      "args": [
        "$n.municipalTax1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "stateAssietteCents",
      "op": "math.divRound",
      "args": [
        "$n.stateAssiette1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "neufTpfCents",
      "op": "math.divRound",
      "args": [
        "$n.neufTpf1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "transferTaxCents",
      "op": "math.divRound",
      "args": [
        "$n.transferTax1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "csiCents",
      "op": "math.divRound",
      "args": [
        "$n.csi1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "taxesTotalCents",
      "op": "math.divRound",
      "args": [
        "$n.taxesTotal1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "disbursementsCents",
      "op": "math.divRound",
      "args": [
        "$n.disb1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalFeesCents",
      "op": "math.divRound",
      "args": [
        "$n.total1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalBudgetCents",
      "op": "math.divRound",
      "args": [
        "$n.totalBudget1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ancienTotalCents",
      "op": "math.divRound",
      "args": [
        "$n.ancienTotal1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "neufTotalCents",
      "op": "math.divRound",
      "args": [
        "$n.neufTotal1e8",
        "$p.oneCentIn1e8"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ancienVsNeufCompare",
      "op": "compare.cost",
      "args": [
        "$n.ancienTotalCents",
        "$n.neufTotalCents"
      ],
      "planIds": [
        "ancien",
        "neuf"
      ]
    },
    {
      "id": "rateDenom",
      "op": "math.mul",
      "args": [
        "$n.checkedPrice",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "effectiveRateBps",
      "op": "math.divRound",
      "args": [
        "$n.total1e8",
        "$n.rateDenom"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "checkedPrice",
      "ref": "$n.checkedPrice",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "checkedDisbursements",
      "ref": "$n.checkedDisbursements",
      "type": "integer",
      "unit": "EUR"
    },
    {
      "id": "deptTaxCents",
      "ref": "$n.deptTaxCents",
      "type": "money"
    },
    {
      "id": "municipalTaxCents",
      "ref": "$n.municipalTaxCents",
      "type": "money"
    },
    {
      "id": "stateAssietteCents",
      "ref": "$n.stateAssietteCents",
      "type": "money"
    },
    {
      "id": "neufTpfCents",
      "ref": "$n.neufTpfCents",
      "type": "money"
    },
    {
      "id": "transferTaxCents",
      "ref": "$n.transferTaxCents",
      "type": "money"
    },
    {
      "id": "csiCents",
      "ref": "$n.csiCents",
      "type": "money"
    },
    {
      "id": "taxesTotalCents",
      "ref": "$n.taxesTotalCents",
      "type": "money"
    },
    {
      "id": "emolRawHtCents",
      "ref": "$n.emolRawHtCents",
      "type": "money"
    },
    {
      "id": "emolDiscountCents",
      "ref": "$n.emolDiscountCents",
      "type": "money"
    },
    {
      "id": "floorApplied",
      "ref": "$n.floorApplied",
      "type": "boolean"
    },
    {
      "id": "emolHtCents",
      "ref": "$n.emolHtCents",
      "type": "money"
    },
    {
      "id": "emolTvaCents",
      "ref": "$n.emolTvaCents",
      "type": "money"
    },
    {
      "id": "emolTtcCents",
      "ref": "$n.emolTtcCents",
      "type": "money"
    },
    {
      "id": "disbursementsCents",
      "ref": "$n.disbursementsCents",
      "type": "money"
    },
    {
      "id": "totalFeesCents",
      "ref": "$n.totalFeesCents",
      "type": "money"
    },
    {
      "id": "totalBudgetCents",
      "ref": "$n.totalBudgetCents",
      "type": "money"
    },
    {
      "id": "effectiveRateBps",
      "ref": "$n.effectiveRateBps",
      "type": "decimal",
      "scale": 2,
      "unit": "%"
    },
    {
      "id": "ancienTotalCents",
      "ref": "$n.ancienTotalCents",
      "type": "money"
    },
    {
      "id": "neufTotalCents",
      "ref": "$n.neufTotalCents",
      "type": "money"
    },
    {
      "id": "ancienVsNeufCompare",
      "ref": "$n.ancienVsNeufCompare",
      "type": "comparison"
    },
    {
      "id": "emolBrackets",
      "ref": "$n.rawEmolTiers.breakdown",
      "type": "breakdown"
    },
    {
      "id": "deptTax1e8",
      "ref": "$n.deptTax1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "municipalTax1e8",
      "ref": "$n.municipalTax1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "stateAssiette1e8",
      "ref": "$n.stateAssiette1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "neufTpf1e8",
      "ref": "$n.neufTpf1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "csi1e8",
      "ref": "$n.csi1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "taxesTotal1e8",
      "ref": "$n.taxesTotal1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "emolRawHt1e8",
      "ref": "$n.emolRawHt1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "emolDiscount1e8",
      "ref": "$n.emolDiscount1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "emolHt1e8",
      "ref": "$n.emolHt1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "emolTva1e8",
      "ref": "$n.emolTva1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "emolTtc1e8",
      "ref": "$n.emolTtc1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "total1e8",
      "ref": "$n.total1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "totalBudget1e8",
      "ref": "$n.totalBudget1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "ancienTotal1e8",
      "ref": "$n.ancienTotal1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    },
    {
      "id": "neufTotal1e8",
      "ref": "$n.neufTotal1e8",
      "type": "integer",
      "unit": "1e-8 EUR"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalFeesCents",
          "effectiveRateBps",
          "totalBudgetCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "allowlist",
    "shareFields": [
      "price",
      "type",
      "dmto"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "FR-NOT-LAW1-EMOL-300K",
      "FR-NOT-LAW2-ANCIEN-300K-500",
      "FR-NOT-LAW3-ANCIEN-200K-450",
      "FR-NOT-LAW4-NEUF-300K",
      "FR-NOT-LAW5-CSI-MIN-10K",
      "FR-NOT-DEF-250K-ANCIEN-500",
      "FR-NOT-DEF-250K-ANCIEN-450",
      "FR-NOT-DEF-250K-ANCIEN-380",
      "FR-NOT-DEF-250K-NEUF",
      "FR-NOT-DISC-250K-ANCIEN-500",
      "FR-NOT-FLOOR-1500-PARKING",
      "FR-NOT-FLOOR-BOUNDARY-2325",
      "FR-NOT-FLOOR-BOUNDARY-2326",
      "FR-NOT-BRACKET1-6500",
      "FR-NOT-BRACKET1-6501",
      "FR-NOT-CSI-BOUNDARY-15000",
      "FR-NOT-CSI-BOUNDARY-15010",
      "FR-NOT-DISC-BOUNDARY-100000",
      "FR-NOT-DISC-BOUNDARY-100010",
      "FR-NOT-MAX-PRICE-1B"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
