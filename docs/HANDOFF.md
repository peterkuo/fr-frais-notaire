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
