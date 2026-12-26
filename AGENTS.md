# fr-frais-notaire 專案規則

此為獨立的純靜態 GitHub Pages Web App「Frais de Notaire France」。先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案具體例外優先，協作用繁體中文（台灣）。

## (A) 類硬地區限定設定

- **分類**：**(A) 硬法規／硬格式地區限定 App**
- **地區代碼（ISO 3166-1 alpha-2）**：`FR`（公開清單 `webApps` 需標記 `data-region="FR"`）
- **介面語系例外（Beta 豁免條款）**：依 `webapp-kit/languages.md`，產品內文 UI **僅提供目標國母語（`fr`）與英文（`en`）**，其餘語系安全回退至 `en`；`tools/directory-names.json` 仍維持完整 18 語系簡短名稱供公開清單收錄。
- **目前標記**：`v001 · Beta`（未發布上線，待 GH 發布員統一建倉與推送）。

## 共用協作與收尾規則

- 開工依序讀取：`AGENTS.md` → `docs/HANDOFF.md` → `docs/KNOWLEDGE.md`（必先完整讀完第一、二層，絕不擅改真人原話與憲法），預設嚴格隔離不讀其他專案。
- 修改交付內容後先執行 `node tools/prepare-preview.mjs` 準備版號與 `offline.html`，再跑 `node --test tools/verify.mjs` 以及 `webapp-kit` 的 `stability-lint.mjs fr-frais-notaire` 與 `stability-smoke.mjs fr-frais-notaire`。
- 使用者說「`收尾`」時依 `webapp-kit/docs/KNOWLEDGE.md` 標準收尾 SOP 更新交接、壓縮知識、盤點工作區並釋放專案鎖。
