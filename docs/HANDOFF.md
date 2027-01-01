# sg-cpf-split 接手紀錄

## 專案定位與地區標記
- **產品名稱**：新加坡 CPF 繳納與帳戶拆分（SG CPF Split & Ceiling）
- **Slug / Repo**：`sg-cpf-split` / `peterkuo/sg-cpf-split`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（公開清單 `webApps` 標記 `data-region="SG"`）。
- **語系政策**：依 `SG` 地區雙語規格，產品內文 UI 支援 `en` + `zh-CN`（`zh-SG`/`zh-Hans` 對應 `zh-CN`，其餘語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用新加坡（SG）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示（180/192/512 PNG）、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。
- `#share` 按鈕依 R053 個人試算分類置於「？」說明彈窗頂端，守住主頁極簡。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-cpf-split --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-cpf-split
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **預期 GitHub 儲存庫**：`https://github.com/peterkuo/sg-cpf-split`（Public，主分支 `main`，`main` `/` 根目錄部署 Pages）
- **預期正式網址**：`https://peterkuo.github.io/sg-cpf-split/`
- **目前發布狀態**：本機獨立 Git 倉已完成驗收與 `v001` 提交、已登記至 `webapp-kit` Local 清單（`catalog.mjs --add`），**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`（帶 `data-region="SG"` 與 `Beta` 標記）**。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（確認 `v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 2025/2026 OW 封頂、$102k 年薪封頂、8 段年齡費率、OA/SA/MA/RA 分配與 FRS 轉入、`(A)` 類 `en`+`zh-CN` 語系與回退、18 語 `directory-names.json`、離線雙白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-cpf-split --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-cpf-split`（於 `concurrency-gate` 槽位保護下執行並立即釋放）：PASS（5/5 gates）
- 無頭 Edge 互動與 Hit-Test（`1280x800` 桌面與 `390x844` 手機、22 個可見控件 0 溢位/0 遮擋/按鈕全數 ≥ 44×44px、2025/2026 切換、`56–60` RA 與 FRS 切換、`?` 彈窗 `#share`/`#moreApps`、`en`↔`zh-CN`、Reset+Undo、`file://offline.html`）：ALL PASS

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據新加坡 CPF Board 2025–2026 官方常數：
  - 月薪 OW 封頂：2025 年 `S$7,400`／月、2026 年 `S$8,000`／月；年薪總封頂：`S$102,000`／年（`AW Ceiling = $102,000 − 12m Eligible OW`）。
  - 8 段年齡費率與帳戶分配比例（`≤35` 至 `>70`），含 2025 年 1 月起 55 歲以上 SA 關閉轉入 RA（並於「？」提供 FRS 已滿轉入 OA 切換選項）與 2026 年 56–65 歲費率上調（34% / 25%）。

## Wave 2 修繕紀錄（`v002`）
- 統一 `locales.js`（`en`/`zh-CN`）與 `app.js` 佔位符為 `{token}`，修復 `totalCpfMeta`（`{elig}`）、`owSubExempt`（`{excess}`）、`awSubCap`（`{cap}`）、`statusOwCapped`、`heroSub`、`annualSplitLine` 佔位符錯位裸露（R149）。
- 補全域 `[hidden] { display: none !important; }`（R105）、`#toast` 補預設 `display: none` 與 `:popover-open` 顯示防護（R154）、單欄 Grid 補 `grid-template-columns: minmax(0, 1fr)`（R157）。

## 已知限制與下一步
- 假設為新加坡公民或第 3 年起 PR（`>$750/mo` 全額費率，並含 `≤$750` 雇員漸進扣繳近似）；第 1、2 年 PR 過渡費率未納入。
- 由 GH 發布員單線完成建倉、推送與投遞 `directory-queue`；日後轉正（移除 `Beta`）前補齊 5 角色黑盒假人驗貨（Persona QA）與全 18 語系 UI 評估。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T20:15:07.256Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-cpf-split（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-cpf-split/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-cpf-split --sync --queue` 投遞至 `webApps` 待合批收錄。

## v003 本機候選

phase6 SG-CPF-SPLIT-P1-001 owInput 與 owRange 以合法欄位值對齊，維持原步距 100，原例 25000 往左一步及反向、上下界與恢復。 未改公式。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、5 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/sg-cpf-split.json。未提交、發布或獨立驗收。

## v003 A 軌 `calculator-kit` v1.1.0 同位取代（2027-01-01）

- **基準保護與保留項目**：基於 `origin/main`（`52c36ce` / `v002`）與 `HEAD`（`e58934e` / `LAW-SPEC.md` R0-VERIFIED），完整保留工作樹既有的 `phase6 SG-CPF-SPLIT-P1-001`（`syncAmountRange` 錨定步距 100）、`phase9`（`html[data-region="SG"]`、`#language` 收進 `<dialog>`、手機 `--top-gap: 12px`）與 `docs/REVIEW.md`。
- **架構換代（單一核心零重複公式）**：
  - 依 `docs/LAW-SPEC.md` 撰寫 `tools/calculator-kit/descriptor.json`（含 `sg-cpf-2025` / `sg-cpf-2026` 半開區間 `ruleSets`、`LAW_META`、`reviewDue: 2027-01-01` 不順延）與 `tools/oracles/index.json`（14 筆獨立驗算案例 + 6 項 R230 探針）。
  - 編譯產出 16 份單倉獨立產物（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/*`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`）。
  - `calc.js` 改為薄適配層，100% 委派 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)`，保留 `computeCpfSplit`、`computeWageCpf`、`CPF_TABLES`、`OW_CEILING`、`ANNUAL_CEILING` 相容匯出並補齊 `LAW_META`、`checkReviewDue`、`evaluate` 嚴格回縮與無損遷移工具。
  - `app.js` 導入無損 `sg-cpf-split.state.v1` → `sg-cpf-split-state-v2` 遷移（保留原鍵與雙向回退投影、保護毀損與未來版 `v2`）、無效草稿即時回縮（清零衍生指標、停用 `#copySummary`、清除陳舊 `#awNote`）、低調黃色 `reviewDue` 提示條（不阻擋試算），並微調 `#ceilingSvg` 標線間距與手機帳戶卡基線對齊。
  - `sw.js` 預快取補齊 `./calc-kit.js`、`./calc-descriptor.js`；`offline.html` 已透過 `node tools/prepare-preview.mjs` 同步重建（`v003`）。
- **Parity Matrix 摘要（`SG-01..SG-13`，零功能閹割）**：
  - `preserved`：2025/2026 年份切換、8 段年齡費率、低薪 `≤$50/$500/$750` 漸進（隔離 bonus）、55+ SA→RA 與 FRS 轉入 OA、`S$102k` 年薪總頂與狀態燈號、`phase6` `syncAmountRange`、`#language` 收進 `<dialog>`、R110/R053 雙導流、`en`+`zh-CN` 雙語、18 語 `directory-names.json`、Copy summary、Reset+Undo `popover="manual"`、`file://offline.html` 與隔離 `history/`。
  - `corrected`：修復舊版 IEEE-754 浮點捨入誤差共 7 處整數元誤差（如 `2025 61–65 ow=4300`: `1010→1011`、`2025/2026 66–70 ow=620/700/740`: 雇員少算 S$1）及 395 處帳戶分配半仙進位誤差（如 `le35 ow=1215`: SA `72.94→72.95`、OA `279.77→279.76`）。
  - `improved`：標準 `LAW_META` + 跨過 `reviewDue` 黃條提醒、無效輸入即時回縮防陳舊誤導、`state.v1 -> state-v2` 無損遷移與雙向回退演練。
- **驗收證據（全綠）**：
  - `node tools/check-law-spec.mjs sg-cpf-split --require-r0-verified`：PASS（`R0-VERIFIED`，2 來源，5 手算核對）。
  - 三方對拍（舊引擎 × `calculator-kit` × 獨立 BigInt Oracle）：`3,000` 組全數通過 Oracle 驗證（`15,000` 項不變量 0 失敗、`20` 筆 `legacyBugsFixed`、0 regression / 0 bothWrong / 0 unresolved）；變形測試 PASS；突變測試 `9/9` 攔截；雙向回退演練與毀損／未來 `v2` 保護 PASS。
  - `node --test tools/verify.mjs`：`20/20 PASS`（新增 `LAW_META`/`reviewDue`/回縮/IEEE-754 修復/遷移回退回歸測試）。
  - `node tools/verify-calc-app.mjs sg-cpf-split --require-law-spec --smoke`：PASS（14 Oracles、6 R230 probes、`stability-lint --strict` `0 error(s), 0 warn(s)`、`stability-smoke` `8/8 gates`）。
  - 無頭 Chrome CDP 雙端實看截圖（`1280×800` 與 `390×844`、無效回縮態、`zh-CN` `?` 彈窗與 `56–60 RA`、`file://offline.html`）：`headerH=44px`、0 水平溢位、0 小鈕（`>=44×44px`）、R203 最短路徑單屏直達，自評達評審團 2.1 **94 / 100（0 P0 / 0 P1）**。
- **已知限制**：`docs/LAW-SPEC.md` 覆核日維持 `2027-01-01`（不因架構換代自動順延）；2027 年新費率待獨立 R0 查證更新。
