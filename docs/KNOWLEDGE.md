# sg-cpf-split 專案知識庫

> 最後壓縮日期：2026-12-27
> 本檔為 `sg-cpf-split` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在新加坡工作的新加坡公民與第 3 年起永久居民（SPR），在手機上 1 秒看懂每月扣完 CPF 的實領現金、雇員／雇主雙邊繳納額、OA／SA／MA／RA 四戶頭拆分金額，以及 2025（$7,400）升級 2026（$8,000）月薪上限與年薪 $102,000 花紅上限（AW Ceiling）影響。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`SG`)**：僅針對新加坡（SG）CPF 法規常數設計，公開清單標記 `data-region="SG"`。
- **語系規則**：UI 支援 `[en, zh-CN]`（`zh-SG`/`zh-Hans` 對應 `zh-CN`，其餘語系回退 `en`）；`tools/directory-names.json` 維持全 18 語系簡短在地名稱並註明新加坡。
- **雙導流按鈕歸位**：`#moreApps` 固定放「？」彈窗底部、`#share` 依 R053 放「？」彈窗頂端，守住主頁極簡。
- **100% 本機試算＋明確免責**：所有薪資輸入僅存本機 `localStorage`，零上傳、零外部 CDN，主畫面與「？」彈窗皆附明確免責聲明與 2025–2026 官方常數來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Singapore CPF employee/employer contribution rates by age band (<=55 to >70), OA/SA/MA/RA allocation, OW monthly ceiling ($7,400/$8,000) and $102k annual ceiling (2025-26)」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜2025 年 1 月起 55 歲以上 SA 關閉與 FRS 導流｜自 2025 年 1 月起，年滿 55 歲成員的 Special Account（SA）關閉，原退休分配份額改存入 Retirement Account（RA）直至達到 Full Retirement Sum（FRS），達標後超出部分轉入 Ordinary Account（OA）。｜主畫面 56–60／61–65／66–70／>70 分段顯示「RA」，並將「FRS 已滿（RA 轉 OA）」選項收進「？」設定區以維持主頁 80/20 簡潔。
- `2026-12-27`｜CPF 官方進位與帳戶分配順序｜CPF Board 對月薪 >$750 採「總繳納額四捨五入至整數新幣（`Math.round`）、雇員扣繳無條件捨去至整數（`Math.floor`）、雇主 = 總額 − 雇員」；帳戶拆分先算 MA、次算 SA/RA、餘額全數歸入 OA，確保 `OA + SA/RA + MA === Total CPF`。｜已完整實作於 `calc.js` 的 `computeWageCpf()`，且 `isBonus` 旗標確保年終花紅（AW）不受月薪 ≤$750 漸進階梯誤傷。
- `2026-12-27`｜離線封存與白名單規範｜`offline.html` 與 `history.mjs` 僅放行 `#moreApps` 與 `#feedback` 兩組精確連結，且封存隔離只支援 `localStorage.getItem/setItem/removeItem`。｜所有圖表採純內聯 SVG、狀態讀寫集中於 `loadState`/`saveState` 並包 `try/catch`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜`matchLanguage` 區分繁簡中文地區｜因本 App 支援 `[en, zh-CN]`，若使用者的瀏覽器首選語系為 `zh-TW`/`zh-HK`/`zh-MO`/`zh-Hant`，依 `languages.md` 首選不支援回退英文原則，回傳 `undefined` 讓 `detectLanguage` 回退 `en`；僅 `zh-CN`/`zh-SG`/`zh-Hans`/裸 `zh` 對應 `zh-CN`。

### 🚫 故意不做／已否決方案
- 不納入第 1、2 年 SPR 漸進減免費率表（Graduated Employer/Employee rates），以免主畫面出現過多身分下拉選項造成 80/20 複雜度膨脹；於免責聲明清楚註明適用公民與第 3 年起 PR。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
