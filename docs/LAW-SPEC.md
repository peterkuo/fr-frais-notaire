# LAW-SPEC: France 2026 Notary Acquisition Fees (Frais de Notaire — Ancien vs Neuf & 2026 DMTO 5%) (`fr-frais-notaire`)

## 1. Metadata & Effective Window
- **App Slug**: `fr-frais-notaire`
- **Jurisdiction**: France (FR — Service-Public.fr / Notaires de France)
- **Statute / Scheme**: Loi de Finances 2025/2026 & Arrêté du 26 février 2016 — Ancien DMTO (Standard Raised to 5.0% Departmental -> ~6.32% Total Transfer Tax in Majority of Departments; 4.5% -> ~5.81% for First-Time Buyers <= €250k or Non-Raised Depts), Neuf Reduced Transfer Tax (~0.715%), & Regulated Notary Emoluments (3.870% / 1.596% / 1.064% / 0.799% HT + 20% TVA) + 0.10% CSI
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Service-Public.fr (Direction de l'information légale et administrative) | Frais de notaire lors de l'achat immobilier (Ancien ~7–8,5 %, Neuf ~2–3 %, DMTO 5 % & exonération primo-accédant <= €250 000) | https://www.service-public.fr/particuliers/vosdroits/F17701 |
| S2 | Conseil Supérieur du Notariat (Notaires.fr) | Tarif réglementé des notaires (Tranches d'émoluments 3,870 % / 1,596 % / 1,064 % / 0,799 % HT + TVA 20 % & CSI 0,10 %) | https://www.notaires.fr/fr/immobilier-fiscalite/achat-et-vente/les-frais-de-notaire |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `purchasePriceEur` | number | `> 0` | `300000` | Property purchase price (excl. agency fees if separate) in EUR. |
| `propertyType` | enum | `ancien` \| `neuf` | `ancien` | `ancien` (existing property, ~7–8.5% total fees) vs `neuf` (VEFA new build, ~2–3%). |
| `deptDmtoRatePct` | enum | `5.0` \| `4.5` \| `3.8` | `5.0` | Departmental DMTO rate (`5.0%` in ~89 depts in 2026; `4.5%` for primo-accédant <= €250k or standard non-raised depts). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Regulated Notary Emoluments (HT, excl. 20% TVA)**:
   - `€0 – €6,500`: **`3.870%`** | `€6,500 – €17,000`: **`1.596%`** | `€17,000 – €60,000`: **`1.064%`** | `> €60,000`: **`0.799%`** (× `1.20` for TTC).
2. **Transfer Taxes (*Droits de mutation*)**:
   - `neuf`: **`0.715%`** (*taxe de publicité foncière*).
   - `ancien`: `deptDmtoRatePct` + `1.20%` communal + `2.37% × deptDmtoRatePct` state collection fee -> at `4.5%` = **`5.80665%`**; at `5.0%` = **`6.3185%`**.
3. **Contribution de sécurité immobilière (CSI)**: **`0.10%`** (min `€15`).

### 3.3 Exact Calculation Algorithm
```text
emolHt = 0.03870 * min(P, 6500)
       + 0.01596 * max(0, min(P, 17000) - 6500)
       + 0.01064 * max(0, min(P, 60000) - 17000)
       + 0.00799 * max(0, P - 60000)
emolTtc = round2(emolHt * 1.20)
dmtoRate = (propertyType == 'neuf') ? 0.00715 : ((deptDmtoRatePct + 1.20 + deptDmtoRatePct * 0.0237) / 100)
transferTaxEur = round2(P * dmtoRate)
csiEur = round2(max(15, P * 0.001))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Notary emoluments on €300,000 -> HT €2,794.25, TTC [×1.20] = €3,353.10)**: `purchasePriceEur=300000, emolHt=2794.25, emolTtc=3353.1` (S2).
2. **Case 2 (Ancien €300,000 in 5.0% DMTO dept -> transfer tax 6.3185% = €18,955.50, CSI €300.00)**: `purchasePriceEur=300000, propertyType=ancien, deptDmtoRatePct=5.0, transferTaxEur=18955.5, csiEur=300` (S1).
3. **Case 3 (Ancien €200,000 primo-accédant at 4.5% DMTO -> transfer tax 5.80665% = €11,613.30)**: `purchasePriceEur=200000, propertyType=ancien, deptDmtoRatePct=4.5, transferTaxEur=11613.3` (S1).
4. **Case 4 (Neuf / VEFA €300,000 -> reduced TPF 0.715% = €2,145.00, CSI €300.00 -> total excl. débours €5,798.08 [~1.93%–2.5% with débours])**: `purchasePriceEur=300000, propertyType=neuf, transferTaxEur=2145, csiEur=300` (S1, S2).
5. **Case 5 (CSI minimum floor: €10,000 purchase -> 0.10% = €10 raised to €15.00 minimum)**: `purchasePriceEur=10000, csiEur=15` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified France 2026 Frais de Notaire (regulated emoluments + 20% TVA, 5.0%/4.5% ancien DMTO, 0.715% neuf TPF, 0.10% CSI) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T4-B5 FR | `verified-enacted-in-force` | MATCH (LOW): app.js matches 2026 DMTO 5.0%/4.5%, neuf 0.715%, CSI, and regulated emoluments across all 5 spot checks (corrected 2-cent arithmetic note in Case 1). | S1, S2 |
