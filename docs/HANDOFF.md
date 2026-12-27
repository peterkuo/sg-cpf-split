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
