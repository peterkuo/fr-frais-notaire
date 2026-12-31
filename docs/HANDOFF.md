# fr-frais-notaire 專案交接

## 狀態總覽（待 GH 發布員統一建倉發布）

- **專案名稱／Slug**：`fr-frais-notaire`（`C:\projects\webApp\fr-frais-notaire`）
- **版本與標記**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）
- **地區分類**：**(A) 類硬地區限定**，`data-region="FR"`（法國不動產公證人費用）
- **介面語系**：依 `webapp-kit/languages.md` (A) 類硬地區限定條款，產品內文 UI 僅實作 `fr`（目標國母語）與 `en`（英文），其餘語系安全回退至 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短名稱。
- **目標遠端與 Pages**：**待 GH 發布員統一建倉發布**
  - 目標 GitHub Repo：`peterkuo/fr-frais-notaire`（尚未建立遠端，禁止本對話自行 `gh repo create` / `git push`）
  - 預期 Pages 網址：`https://peterkuo.github.io/fr-frais-notaire/`
  - 公開清單 `webApps` 需標記：`data-region="FR"` 與低調 `Beta` 標籤

## 目標與使用情境

- 拆解法國購屋「公證人費用（Frais de notaire）」為三大結構：過戶稅費（DMTO / TPF + CSI）、法定累進公證人酬金（含 20% TVA）與行政規費墊付款（Débours）。
- 支援 **Ancien（中古屋 ~7–8%）** 與 **Neuf / VEFA（預售／新成屋 ~2–3%）** 即時切換與差額對照，並納入 2025 年財務法 DMTO 稅率選項（`5.00%` 多數省分調漲、`4.50%` 標準／首購族 Primo-accédant、`3.80%` Indre 36 / Mayotte 976）。

## 檔案分工、資料保存與離線版

- `index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`version.js`、`manifest.webmanifest`
- 本機儲存：`localStorage` 鍵 `fr-frais-notaire.state`（含 `schemaVersion: 1`）與 `fr-frais-notaire.language`，全程包在 `try/catch` 中，損毀 JSON 自動降級回復預設。
- 離線單檔：`offline.html` 由 `node tools/offline.mjs` / `node tools/prepare-preview.mjs` 產生，內嵌完整 MIT 授權與離線程式碼，保留 `#feedback` 與 `#otherApps` 連結。
- 結果區與「？」說明頁均附清晰免責聲明與法規依據（Code de commerce art. A444-91、Loi de finances 2025）。

## 本機測試清單與驗收紀錄

- `node tools/icons.mjs`：產生原創房屋山形線條圖示（180 / 192 / 512 px）。
- `node tools/prepare-preview.mjs`：產出 `v001` 與 `offline.html`。
- `node --test tools/verify.mjs`：含計算公式單元測試、語系回退、離線單檔與控制項接線檢查（待執行確認）。
- `node tools/stability-lint.mjs fr-frais-notaire`（於 `webapp-kit`）：靜態檢查與 SW 預快取一致性（待執行確認）。
- `node tools/stability-smoke.mjs fr-frais-notaire`（於 `webapp-kit`）：無頭瀏覽器 5 關混沌煙霧測試（待執行確認）。
- `node tools/catalog.mjs --add fr-frais-notaire`（於 `webapp-kit`）：登記本機測試清單（待執行確認）。

## 下一步（交由 GH 發布員接手）

1. 由 **GH 發布員** 依序建立 `peterkuo/fr-frais-notaire`、推送 `main`、啟用 GitHub Pages、驗證 `https://peterkuo.github.io/fr-frais-notaire/`，並投遞 `directory-queue`（帶 `data-region="FR"` 與 `Beta` 標記）。
2. 未來轉正式版（移除 `Beta`）前，須依 `languages.md` 補齊 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:55:45.749Z
- **GitHub 儲存庫**：https://github.com/peterkuo/fr-frais-notaire（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/fr-frais-notaire/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs fr-frais-notaire --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## 本機交接

phase9 T4 v004 本機靜態增量。0 錯誤、12 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/fr-frais-notaire.json。未提交、發布或獨立驗收。


## 本機封存相容補驗 v004（未提交、未發布）
只在檢查 v003 時辨認原目錄連結，封存內容保留舊標記。現版需唯一 moreApps。證據見工作區 _codex-review/lifecycle-20261229/phase9/cross-archive/fr-frais-notaire/evidence.json。

## A 軌 `calculator-kit` 同位取代紀錄（v004，2027-01-01）

- **前序 R0 閘門**：`check-law-spec.mjs fr-frais-notaire --require-r0-verified` → `R0-VERIFIED`（2 條官方來源 S1/S2、5 組獨立手算、2 筆核驗紀錄）。備註：`LAW-SPEC.md` Case 4 敘述文字中的 `€5,798.08` 為 Case 1 更正 2 分前的舊註解，精確值為 `€5,798.10`（不影響結構化欄位 `transferTaxEur=2145, csiEur=300`）。
- **Parity Matrix（零閹割、完整承接 phase9 T4 v004）**：
  - `preserved`：`Ancien / Neuf` 雙向切換與對照、`1`–`1,000,000,000` 整數歐元與 4 組快選鈕（150k/250k/350k/500k）、DMTO 三段法定稅率（5.00%/4.50%/3.80%，Neuf 鎖定 0.715%）、累進公證人酬金（A444-91）+ 20% TVA + 90 € HT 下限 + 20% 減免選項（>100k）、三色比例條與累進明細摺疊、「？」內 `#language`（R100）與 `#moreApps`（R110）及 `Débours`/減免/重置復原、`copyWithSelection` 複製備援、`#price=&type=&dmto=` 分享連結、`fr-frais-notaire.state` / `fr-frais-notaire.language` 儲存鍵、`data-region="FR"`、`tools/history.mjs` 之 `v003` 舊連結封存相容。
  - `improved`：單一確定性引擎（`calc-kit.js` + `calc-descriptor.js`，以 `1e-8 EUR` BigInt 精確運算後 `HALF_UP` 捨入至分）、補齊標準 `LAW_META` 與 `reviewDue`（`2027-01-15`，`Europe/Paris`）低調黃條 `#lawReviewNotice`（消除 `stability-lint` 2 警告）、手機 `≤ 600px` 頂列收斂為單行（`FR` 短徽章，`hdrH ≤ 52px`）、`#bracketDetails summary` 與 `#toastAction` 觸控高度補齊至 `44px`、損毀／高版本 `schemaVersion` 儲存資料採非破壞性保留。
  - `corrected`：三方對拍抓出並修正舊版浮點數 `Math.round` 半分位捨入漂移共 4 例：`price=650795`（CSI `65079→65080`）、`price=160385645`（CSI `16038564→16038565`）、`price=17435`（CSI `1743→1744`）、`price=8375`（`emolRawHt` `28147→28148`、`emolTva` `5629→5630`），已納入 `tools/verify.mjs` 永久回歸。
- **儲存遷移與回退演練**：維持既有 `fr-frais-notaire.state`（`schemaVersion: 1`）與 `fr-frais-notaire.language`（不重揹 `web*` 包袱），`normalizeStoredState` 通過 `v1 → 升級 → 編輯 → 回退 → 再升級`、損毀 JSON 保留與未來 `schemaVersion: 99` 保留測試。
- **驗收證據（v004）**：
  - 三方對拍（`tools/legacy-calc-baseline.cjs` × `calc-kit.js` × 獨立精確有理數 Oracle）：**2,500 組**、`kitMismatch: 0`、`invFail: 0`、`legacyDrift: 4`（皆已修正並入帳回歸庫）；6 組領域／架構突變測試（DMTO 誤改、90 € 下限移除、CSI 下限移除、跨年 2027、DAG 循環、負房價）**6/6 攔截**。
  - `node --test tools/verify.mjs`：**22/22 pass**。
  - `node tools/verify-calc-app.mjs fr-frais-notaire --require-law-spec --smoke`：**ok: true**（20 組獨立 Oracle、8 項 R230 探針、`stability-lint --strict`: **0 error / 0 warn**、`stability-smoke`: **8/8 gates**）。
  - **CDP 實機截圖與自評（沿用前次獨立評審團 2.0 `docs/REVIEW.md` 91/100 並修復全部 2 項建議）**：`cdp-capture.mjs` 5 張截圖（桌機 `1280×800`、手機 `390×844`、橫向 `844×390`、離線 `1280×800`、列印 `794×1123`）全部 `overflow: false`（`sw === iw`）；桌機一屏滿版零捲動、手機單行頂列與首屏主結果完整呈現、R203 最短路徑（開箱即見 €20,120 真實範例、切換 Ancien/Neuf 與改價 1 步直達）。評審團 2.1 自評 **94/100（0 P0 / 0 P1）**（註：屬本次遷移除錯自評，未另開外部子代理；待日後摘 `Beta` 轉正前再跑獨立 `PERSONA-QA` 與 18 語 UI）。
- **待共用庫同步**：`webapp-kit/tools/regional-inventory.json` 待由共用端重跑 `inventory.mjs` 更新 `engine: "calculator-kit"`；已另以 `audit.mjs submit` 投遞 `numeric.mjs` `allowSpaceGrouping` 修復提案（**`R310`**，事件 `#3471`）。
