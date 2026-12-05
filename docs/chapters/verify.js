// 第五章：驗證層次、測試命令與故障排查。
import { base, ref, code, head, tag, bottom } from '../lib/ui.js?v=8acf5f05df';
import * as evidence from '../viz/evidence.js?v=8acf5f05df';
import { practice } from '../lib/practice.js?v=8acf5f05df';

const diagnostics={
 environment:{title:'先排除工具與路徑問題',body:'先依 <a href="#setup">附錄：準備工具</a> 檢查測試與 C 原始碼路徑。這支 core 測試依 CC → gcc → clang → cc 搜尋，需要支援 GCC 風格 C99 旗標的編譯器；只有 Python 或 CCS 還不夠。CalledProcessError 是子程式失敗的摘要，往上找第一個編譯錯誤或斷言訊息，保存完整命令與輸出。',evidence:'環境版本、工作目錄、原始錯誤、exit code。'},
 math:{title:'固定輸入，先比單一公式',body:'找出失敗的測試名稱與輸入。用獨立手算值比較單位、符號、N 和 V/I 時間對齊。確認測試編譯的是正式 production C，而不是另一份 Python 重寫算法。',evidence:'測試案例、輸入資料、預期／實際差異、實際編譯來源。'},
 units:{title:'查係數與有效性，不只看欄位名稱',body:'在基準版本，gain=1、offset=0 且 unqualified 的值仍是 count 域。確認 applied range、ADC span、校正 generation 與參考量測後，才判定 V/A/W。不要只靠讓畫面歸零來修正波形。',evidence:'係數來源、validity/reason、對應檔位與模型身份。'},
 timing:{title:'將速度問題和數學問題分開',body:'檢查 DMA 連續性、pending high-water、最長 service gap，以及結算／cache 時是否仍能收新資料。100 kHz 是設定；平均速度夠也可能因一次長停頓而遺失資料。',evidence:'目標板上的 slice 成本、最大服務間隔、通訊負載與丟樣紀錄。'},
 mixed:{title:'確認你讀的是同一代、同一窗',body:'單個 float 的 MSB/LSB latch 只保護那一個數值。跨多個寄存器讀 P、S、PF 仍可能跨窗；result generation 或整批 snapshot 是待審核提案，不能假設已有新地址可讀。',evidence:'讀取順序、generation / validity、切換時間與封包原始內容。'}
};
export function render(){return head('05','讓每一個 PASS，都有清楚範圍。','先測數學，再測資料狀態，接著確認晶片能建置、跑得動，最後用獨立儀器比對真實世界。每一層只回答自己的問題。',tag('操作與判讀')+tag('韌體測試尚未於本次執行','verify'))+`
<div class="table-wrap">
<table>
<thead>
<tr><th>驗證層</th><th>它可以證明</th><th>還不能證明</th></tr></thead>
<tbody>
<tr><td><b>1 · Host 測試</b><br>在電腦上測正式 C</td><td>指定測資下的公式與狀態轉移</td><td>板上時序、ADC 真實精度</td></tr>
<tr><td><b>2 · C28 建置</b><br>產生目標晶片程式</td><td>指定工具鏈下編譯與連結完成</td><td>100 kHz 下不漏樣</td></tr>
<tr><td><b>3 · 板上 timing</b><br>量執行時間與服務間隔</td><td>實測負載下跟得上取樣</td><td>V / A / W 達到精度要求</td></tr>
<tr><td><b>4 · 校正與精度</b><br>和獨立參考比較</td><td>指定檔位、頻率、負載的誤差</td><td>未測條件下也必然成立</td></tr></tbody></table></div>
${evidence.render()}
<div class="panel">
<h2>第一輪：交接列出的既有 host tests</h2>
<p>先逐支閱讀腳本，確認依賴，再執行。這個小迴圈會在第一個啟動失敗或非零結束碼停止，避免前面失敗卻被後面成功掩蓋。</p>${code(`$measurementTests = @(
  'tests/measurement_core_test.py'
  'tests/measurement_dma_cursor_test.py'
  'tests/measurement_runtime_test.py'
  'tests/calibration_runtime_host_test.py'
  'tests/calibration_lifecycle_host_test.py'
  'tests/calibration_startup_host_test.py'
)
foreach ($measurementTest in $measurementTests) {
  Write-Host "Running $measurementTest"
  python $measurementTest
  if (-not $? -or $LASTEXITCODE -ne 0) {
    throw "Test failed: $measurementTest"
  }
}`)}<div class="result-note"><b>成功觀察：</b>各腳本的預期案例實際執行、結果通過、exit code = 0。保存 SHA 與輸出。現有 runtime test 有硬體與時鐘 stub、8 筆測試窗，不能直接推論真實 100 kHz 全負載可持續。</div></div>
<div class="panel">
<h2>第二輪：新增功能需要新增驗證</h2>
<p>下列檔名是交接的 <b>新增提案</b>，先確認是否已實作，不能假設教學網站專案內已存在。</p>
<div class="table-wrap">
<table>
<thead>
<tr><th>提案測試檔</th><th>最低要涵蓋的情境</th></tr></thead>
<tbody>
<tr><td>measurement_sample_adapter_test.py</td><td>三點、正負段、G/C、n−1 對齊、缺樣、warmup、係數換代</td></tr>
<tr><td>measurement_stream_timing_test.py</td><td>producer 持續加入、finalize/cache 交錯、積壓與超載</td></tr>
<tr><td>measurement_calibration_fit_test.py</td><td>正式離線擬合工具、可辨識條件、不良資料拒絕、獨立 oracle</td></tr></tbody></table></div>
<div class="callout"><b>Oracle 是什麼？</b>就是「可信的標準答案」。例如用手算 DC 10 V × 2 A = 20 W，來核對程式，而不是再抄一次相同錯誤公式當預期值。</div></div>
<div class="panel">
<h2>第三輪：確認晶片建置與板上證據</h2>
<p>先閱讀 build 腳本，確認 TI 工具鏈、CCS 與專案路徑。交接提供的 CPU1 建置入口是：</p>${code('powershell -NoProfile -ExecutionPolicy Bypass -File tools/build_cpu1_headless.ps1\n$LASTEXITCODE')}<p>保存確切產物、編譯選項、連結結果與生成碼。即使寫了 <code>double</code>，也要核對 ABI 與目標產物中的實際型別與運算。</p>
<div class="result-note"><b>之後才進入板上驗證：</b>由熟悉設備的人員依正式台架程序處理接線與上電；測 CPU slice、最大 service gap、SPIB 負載，並以獨立儀器掃描檔位、頻率、幅度及負載。本教材沒有設備燒錄或啟用輸出的操作。</div></div>
<div class="panel">
<h2>遇到問題，第一步查哪裡？</h2><label for="diagnostic" class="tiny">選一個你遇到的情境</label><select class="diagnostic-select" id="diagnostic"><option value="environment">找不到 Python、編譯器或測試檔</option><option value="math">測試執行了，但算出的值不對</option><option value="units">畫面有 V/A/W，卻不知道準不準</option><option value="timing">單元測試通過，連續運轉卻漏資料</option><option value="mixed">P、S、PF 看起來彼此對不上</option></select>
<div class="diagnostic-result" id="diagnostic-result" aria-live="polite"></div></div>
<div class="panel">
<h3>每次驗證，保留這張紀錄</h3>${code('日期／操作者：\n專案、分支、SHA：\n未提交修改：\n工具鏈與版本：\n執行命令／測試案例：\n原始輸出與 exit code：\n比對的獨立標準答案：\n結論與仍未涵蓋的條件：','可複製的驗證紀錄範本')}<p class="tiny">保存完整原始紀錄，避免只留下「PASS」截圖而失去版本與條件。</p></div>${ref('§10、§11',base+'tests/measurement_core_test.py','既有 core host test')}${practice('verify')}${bottom('verify','roadmap')}`;}

function updateDiagnostic(main) {
  const d = diagnostics[main.querySelector('#diagnostic').value];
  main.querySelector('#diagnostic-result').innerHTML = `<h3>${d.title}</h3><p>${d.body}</p><p style="margin-top:12px"><b>應保留：</b>${d.evidence}</p>`;
}

export function bind(main) {
  evidence.bind(main.querySelector('[data-viz="evidence"]'));
  updateDiagnostic(main);
  main.querySelector('#diagnostic').addEventListener('change', () => updateDiagnostic(main));
}
