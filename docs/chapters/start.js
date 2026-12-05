// 第一章：找到正確的起點，跑第一個測試。
import { base, link, ref, code, head, tag, bottom, check } from '../lib/ui.js?v=94b4922148';
import { firstTestPreparation, dcWalkthrough } from '../first-test-guide.js?v=94b4922148';
import { windowsCompilerSetup } from '../measurement-examples.js?v=94b4922148';

export function render(){return head('01','先找到正確的起點。','這一章的目標不是立即改程式，而是確認：你看的是哪份專案、哪個版本，以及第一個測試應該在哪裡執行。',tag('操作入門')+tag('不需要連接設備','demo'))+`
<div class="callout"><strong>先分清兩個資料夾。</strong><br><b>Measure-System</b> 是這份教學網站的專案；交接文件描述的韌體在 <b>ASR5K_v2_28384</b>。下方測試命令要在韌體專案根目錄執行，不能直接貼到教學網站專案裡。</div>
<div class="step-list">
<section class="work-step">
<h3>準備閱讀與測試工具</h3>
<p>「終端機」是輸入文字命令的視窗。Windows 可使用 PowerShell；Git 用來辨識版本；Python 負責執行專案提供的測試腳本。第一個量測核心測試還會編譯 C 程式；取得韌體後，下方會帶你檢查編譯器與路徑。</p>
<p><b>先開啟命令視窗：</b>按 Windows 鍵，搜尋「PowerShell」並開啟。下方標示 PowerShell 的命令才貼到這個視窗；先逐行輸入，按 Enter 後看結果。標示「預期畫面」或「C 原始碼節錄」的區塊是閱讀資料。</p>${code('git --version\npython --version','PowerShell · 任意資料夾')}<div class="result-note"><b>你要看到：</b>兩個工具各自回覆版本號。若顯示「找不到命令」，先處理下方的工具準備；這是環境問題，還不是量測公式錯誤。</div>
<details>
<summary>還沒安裝 Git／Python，或 python 命令不能用？</summary>
<p>Git 請從 ${link('https://git-scm.com/install/windows','Git for Windows 官方安裝頁')} 取得；Python 請依 ${link('https://docs.python.org/3/using/windows.html','Python 官方 Windows 安裝指南')} 設定。若專案已有指定版本，依專案要求安裝。安裝完成後重開 PowerShell，再查一次版本。</p>
<p>若 <code>python --version</code> 失敗，但 <code>py -3 --version</code> 能顯示 Python 3 版本，後文每一條 <code>python …</code> 都可一致改成 <code>py -3 …</code>。兩者都不能用時，先依官方疑難排解修正，暫時不要繼續跑測試。</p>
<p>PATH 是搜尋工具的資料夾清單。CCS 是之後產生設備晶片程式的開發工具，不能取代這裡的 Python 與 Host C 編譯器。</p></details>
<p class="tiny" style="margin-top:12px">C28 / CCS 工具鏈留到目標晶片建置階段；純閱讀不需要先裝齊全部工具。</p></section>
<section class="work-step">
<h3>取得韌體，先留住版本身份</h3>
<p>先用檔案總管開啟你要放專案的工作資料夾，點上方位址列，輸入 <code>powershell</code> 後按 Enter，就會在該位置開啟命令視窗。若已有韌體副本，直接對它的根目錄這樣做並略過下載；若尚未取得，且 GitHub 帳號有存取權，再下載指定分支：</p>${code('git clone --branch eval/powermeter-20261112 https://github.com/linwuyen/ASR5K_v2_28384.git\ncd ASR5K_v2_28384','PowerShell · 尚無本機副本時才使用')}<p>第一行下載完成且沒有錯誤後，才執行第二行 <code>cd</code>（切換資料夾）。「韌體根目錄」就是同時看得到 <code>tests</code>、<code>tools</code> 和 <code>ASR5K_F28384D_CPU1</code> 的那一層。若下載顯示找不到專案或無權限，先確認 GitHub 帳號的存取權，不要繼續執行後面的測試。</p>
<p>接著記錄分支、SHA（這一版程式的指紋）以及未提交修改：</p>${code('git status --short --branch\ngit branch --show-current\ngit rev-parse HEAD')}<div class="result-note"><b>交接基準：</b><span class="inline-mono">f0d6a6205482384a06d4371b5a5a4e230a8e83e8</span><br>SHA 不同不表示錯誤；先查相關檔案的差異。<code>git status</code> 中的 M 或 ?? 表示有修改或新檔，先保留並理解它們。</div>
<p class="tiny" style="margin-top:12px">若分支已移動或不存在，向專案維護者確認目前使用的分支。不要用 reset 清掉既有工作來湊成相同版本。</p></section>
<section class="work-step">
<h3>先讀規則，再沿資料流找程式</h3>
<p>在真正修改韌體之前，閱讀那份韌體專案自己的 <code>AGENTS.md</code> 和架構契約。你收到的交接包是說明與提案，不能取代目前專案規則。</p>
<div class="file-tree">ASR5K_v2_28384/                 ← 測試從這裡執行
├─ AGENTS.md                    ← 專案規則
├─ ASR5K_F28384D_CPU1/
│  ├─ SPIC_module/              ← 接收 ADC 資料
│  ├─ Measurement_module/       ← 解碼、統計與結果
│  ├─ Calibration_module/       ← 校正與狀態
│  └─ SPIB_module/              ← 對外讀取結果
├─ tests/                       ← 電腦端測試
├─ tools/                       ← 建置與輔助工具
└─ eval/powermeter/             ← 研究實驗，非產品主路徑</div>${ref('§2、§4',base+'AGENTS.md','開啟基準版本的專案規則')}</section>
${firstTestPreparation({code,link,base,compilerSetup:windowsCompilerSetup({code,link})})}
<section class="work-step">
<h3>跑第一個最小測試</h3>
<p>先開啟並閱讀 <code>tests/measurement_core_test.py</code>，確認它需要的編譯器與路徑。然後在韌體根目錄執行：</p>${code('python tests/measurement_core_test.py\n$LASTEXITCODE')}<div class="result-note"><b>判讀方式：</b>先等 Python 命令結束、游標回到提示字元，再立即輸入第二行 <code>$LASTEXITCODE</code>：它顯示上一個外部程式的結束碼。這支腳本應印出 <code>MEASUREMENT_CORE_EXECUTABLE=PASS</code> 且結束碼為 0，才算這次腳本通過；不一定會有「失敗數量」報表。若 Python 根本沒啟動，這個變數可能仍是舊值，不能用舊的 0 判成功。缺編譯器與斷言失敗是不同問題。</div>
<div class="callout amber"><b>本教材未執行這個韌體測試。</b> 這是交接列出的既有命令與操作說明，不是已取得的 PASS 報告。本網站自己的互動公式測試也不能代替韌體測試。</div></section></div>
${dcWalkthrough({code,link,base})}
<div class="panel">
<h3>本章完成標準</h3>
<ul class="checklist">${check('start-repo','我知道 Measure-System 和 ASR5K_v2_28384 的角色不同。')}${check('start-sha','我能記錄分支、SHA，並辨認未提交的修改。')}${check('start-test','我知道第一個測試在哪裡執行，以及環境錯誤要怎麼分辨。')}${check('start-dc','我能用 8 筆 raw=4 的測資，算出 Vrms=2 V、Irms=1 A、P=2 W。')}</ul>
<p class="tiny">勾選代表你的學習紀錄；不代表系統已自動執行或驗證。</p></div>${bottom('start','signal')}`;}
