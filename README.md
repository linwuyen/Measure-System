# Measure System｜從零讀懂量測

**教學網站：[https://linwuyen.github.io/Measure-System/](https://linwuyen.github.io/Measure-System/)**

繁體中文入門教材，著重實際開發與驗證。分成兩條路線：**概念線**（第 2–4 章，不用安裝任何東西）讀懂 ADC 資料流、三點校正與功率；**動手線**（附錄、第 1、5、6 章）確認版本、跑測試、保存證據並排出開發順序。附公式速查頁、正文名詞點一下即看解釋，每章都有互動圖解（逐筆累加、環形暫存區、分段校正、中心差分、瞬時功率、證據範圍、開發階段），並附互動波形、校正滑桿、每章自動判分的練習、名詞搜尋、小節連結與本機學習進度。

本專案放的是教學網站，不是 ASR5K 韌體。網站不連接或控制設備；互動波形與校正係數均為示例。

## GitHub Pages 發布

- 發布來源：`main` 分支的 `/docs` 資料夾。
- GitHub 設定位置：**Settings → Pages → Deploy from a branch → main /docs**。
- 修改 `docs/` 中的檔案並推送到 `main`，GitHub Pages 會自動部署更新。
- `docs/.nojekyll` 讓 GitHub 直接發布靜態檔案，不經 Jekyll 轉換。
- 部署進度可在專案的 **Actions** 或 **Settings → Pages** 查看。
- 修改 `docs/` 後執行 `npm run stamp`，再一起提交。它依內容雜湊更新所有本地 import、`styles.css` 與入口的 `?v=`，避免瀏覽器混用新舊快取；CI 會擋下忘記更新的提交。

## 本機預覽

不需要 npm install 或前端建置。安裝 Python 後，在本專案根目錄執行：

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory docs
```

瀏覽 `http://127.0.0.1:4173`。網站使用 ES modules，請透過 HTTP 預覽，而非直接以檔案開啟 `docs/index.html`。字體來自 Google Fonts；無法載入時使用系統備用字體。

## 原始碼

| 路徑 | 用途 |
| --- | --- |
| `docs/index.html` | 頁面外框與導覽 |
| `docs/styles.css` | 桌面與手機版樣式 |
| `docs/app.js` | 路由、導覽、進度與全域互動 |
| `docs/chapters/*.js` | 每章一檔：`render()` 產生內容，`bind()` 綁定章內互動 |
| `docs/lib/chapters.js` | 章節目錄與兩條學習路線 |
| `docs/lib/ui.js` | 各章共用的 HTML 片段與固定 SHA 來源網址 |
| `docs/lib/state.js` | 閱讀進度、勾選與練習紀錄（localStorage） |
| `docs/lib/anchors.js` | 小節連結 `#章節/小節` |
| `docs/lib/glossary.js` | 名詞表資料（名詞頁與正文解釋共用） |
| `docs/lib/terms.js` | 正文名詞標記與解釋彈出框 |
| `docs/lib/practice.js` | 章末練習的畫面與判分互動 |
| `docs/viz/*.js` | 各章互動圖解；純計算函式可在 Node 測試，`bind()` 才碰 DOM |
| `docs/lib/viz.js` | 圖解共用：數字格式、比例尺、動畫控制 |
| `docs/exercises.js` | 練習題資料與判分函式（不碰 DOM） |
| `docs/math.js` | 教學用純數學函式 |
| `docs/first-test-guide.js` | 路徑與編譯器檢查、8 筆 DC 演算教學 |
| `docs/measurement-examples.js` | 編譯器安裝、三筆時間對齊與校正驗收單 |
| `scripts/stamp-version.mjs` | 依內容雜湊寫入 `?v=`；`--check` 只檢查 |
| `scripts/check-syntax.mjs` | 對所有 JS 執行 `node --check` |
| `tests/*.test.mjs` | 公式、練習題答案與圖解邏輯的獨立預期值測試 |
| `tests/browser/smoke.test.mjs` | 逐章操作網站的瀏覽器冒煙測試 |

### 新增或修改一章

1. 內容寫在 `docs/chapters/<id>.js` 的 `render()`；需要互動時再匯出 `bind(main)`。
2. 新章節加到 `docs/lib/chapters.js`，並在 `docs/app.js` 的 `pages` 註冊。
3. 練習題加到 `docs/exercises.js`；計算題用 `math.js` 算答案，並在 `tests/exercises.test.mjs` 補上手算預期值。
4. 執行 `npm run stamp` 與 `npm run verify`。

## 驗證網站

使用 Node.js 22 或相容版本：

```powershell
npm run verify          # 語法檢查 + 版本標記檢查 + 公式與練習題測試，不需安裝套件
npm ci                  # 只有瀏覽器測試需要
npx playwright install chromium
npm run test:browser
```

推送到 `main` 或開 PR 時，GitHub Actions（`.github/workflows/ci.yml`）會自動執行以上檢查。公式測試涵蓋零分母、signed P/PF、不同校正中央點、不等長窗口的 RMS 合併、DC 窗口統計與中心差分補償；練習題測試用獨立手算值核對答案，並確認常見錯誤（直接平均 RMS、用錯斜率段、PF 丟掉負號）會被判錯。這些測試驗證網站的教學計算，不是 ASR5K 韌體或硬體。

瀏覽器測試逐章開啟桌面與 390 px 手機版，確認沒有 JavaScript 錯誤與水平溢出，並操作每章圖解、資料流站點、校正滑桿、功率實驗室、故障引導、名詞搜尋、練習判分與保存、閱讀進度、小節連結、所有站內連結及手機選單。

## 資料依據與界線

內容依使用者提供的 ASR5K_384_Claude_Handoff.zip 中的 context handoff、implementation plan 與 evidence index 整理。原始附件不包含於本 repository。網站分別標示來源現況、提案和待驗證事項。

- ASR5K_v2_28384 baseline：`f0d6a6205482384a06d4371b5a5a4e230a8e83e8`
- ASR5K_Old baseline：`5262007b56d420c74ac892692ea4d3969a3e3992`
- ASR5K_AGENT baseline：`c930f3623255465b875c940775b7016b3093f5ca`

教材直接核對了固定 SHA 的 calibration_runtime.c getter 與 measurement_mvp_runtime.c 設定；2026-11-14 補充時另核對 measurement_core_test.py 的編譯方式、DC／反向電流案例及 measurement_core.c 的累加與結算。其他來源行為依交接整理。沒有執行韌體測試、C28 build、燒錄、上電或板上精度驗證。部分來源連結需要對應 GitHub 存取權限。

變更紀錄見 [CHANGELOG.md](CHANGELOG.md)。
