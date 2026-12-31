# fr-frais-notaire 專案知識庫

> 最後壓縮日期：2026-12-26

## 🎯 第一層：願景、憲法與真人原話

- **專案願景**：讓法國購屋者（Ancien vs Neuf / VEFA）在 1 秒內看懂「公證人費用」的真實去向——約 80% 是給政府與地方的過戶稅（DMTO），並非公證人本身收走——同時兼顧無印良品式極簡工具質感與 100% 本機隱私。
- **🏛️ 不可動憲法原則**：
  1. **(A) 類硬地區限定 (`FR`)**：嚴格遵守法國法規（Code de commerce art. A444-91 累進費率與 Loi de finances 2025 DMTO），UI 與結果區必附免責聲明與法規年度依據。
  2. **100% 本機計算零上傳**：所有房價、試算與偏好設定僅留本機，零外部執行期 CDN，離線單檔完整可用。
  3. **80/20 主頁克制**：主畫面只留「屋齡類型（Ancien / Neuf）、房價（含快選）、DMTO 稅率」三項核心控件；語系切換、`Débours` 調整與 20% 減免開關收進「？」設定區。
  4. **Beta 語系範圍**：Beta 期 UI 僅提供 `fr` + `en`，其餘語系回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。

## 💡 第二層：給人看的技術真相與決策依據

- **為什麼用 DMTO 三段稅率選單而非 101 省分代碼表？**：法國 2025 年財務法允許各省議會於 2025–2028 年間自行表決將省級 DMTO 從 4.50% 調高至 5.00%（且首購族 Primo-accédant 仍維持 4.50%、Indre/Mayotte 維持 3.80%）。提供這三組官方稅率比硬編可能隨時因省議會表決過時的 101 省對照表更準確且免維護陷阱。
- **為什麼 Neuf 不能調 DMTO？**：購買預售／新成屋（VEFA / < 5 年未曾入住）適用減免後的土地登記稅（TPF 固定 0.715%），介面以停用 `#dmtoRate` 並顯示固定說明提示來避免版面跳動。

## ⭐ 第三層：核心決策與踩坑解法

- **離線單檔外連白名單同步**：`index.html` 在「？」底部同時包含 `#otherApps`（`webApps/`）與 `#feedback`（`webApps/feedback/`），因此 `tools/verify.mjs` 的 `offline.html` 外連檢查只放行這兩個精確連結，其餘外部 `href`/`src` 仍一律禁止。
- **Beta 標記與 `version.js` 格式相容**：`sw.js`、`prepare-preview.mjs`、`catalog.mjs` 等共用工具強制要求 `version.js` 為 `const RELEASE = 'v001';` 純三位數字格式，故 `Beta` 標記僅於 `app.js` 渲染頁首時組合為 `v001 · Beta`。
- **`calculator-kit` 單一引擎與 `1e-8 EUR` 精確計算（v004）**：以 `calc-kit.js` + `calc-descriptor.js` 全面取代舊浮點引擎，所有稅費與累進酬金先在 `1e-8 EUR` BigInt 精確計算再 `HALF_UP` 捨入至分，修正舊版 4 例 IEEE-754 半分位漂移（`650795`、`160385645`、`17435`、`8375`）。舊版函式僅封存於 `tools/legacy-calc-baseline.cjs` 供三方對拍。
- **踩坑：`format.group: " "` 與 `allowSpaceGrouping: true` 衝突**：`calculator-kit` 的 `numeric.mjs` 在空白千分位分支誤把空白 `effGroup` 視為混用分隔符，故 `descriptor.json` 暫依 `fr-quotient-familial` 慣例設 `format.group: "."`，並已透過 `audit.mjs submit` 投遞共用庫修復提案。
- **手機頂列單行收斂（v004）**：將 `region-tag` 拆為 `FR` 短碼與可於 `≤ 600px` 隱藏的 `.region-detail`，並讓 `.title-group` 縱向排列標題與版號，使 `390×844` 頂列穩定為單行且零截字。
- **既有儲存鍵非破壞性保護（v004）**：沿用 `fr-frais-notaire.state`（`schemaVersion: 1`）與 `fr-frais-notaire.language`；遇損毀 JSON 或未來 `schemaVersion > 1` 時僅降級顯示預設值，不自動覆寫原儲存字串。

### 🚫 故意不做／已否決方案（Anti-Patterns）

- **不做 101 省分資料庫自動查表**：省議會可跨年度調升/調降 DMTO，無後端同步容易造成誤導，改由三段標準法定稅率讓使用者直選。
- **不把語系下拉選單放主頁頂列**：依 R100 與 TASTE.md，主頁頂列維持極簡（標題、`v001 · Beta by TaiOne`、`FR` 徽章、`?`），語系切換置於「？」頂端。

## 📥 第四層：近期討論收件區

（目前無）
