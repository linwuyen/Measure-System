// 參考：名詞表、來源與適用範圍。
import { base, old, link, ref, head, tag } from '../lib/ui.js?v=258a1d034c';

const glossary=[
 ['ADC','類比轉數位','把連續電壓轉成數位刻度的元件；這個刻度仍需要轉換才能代表目標物理量。'],
 ['Raw / count','原始值／刻度','ADC 給出的數字。它有符號、位元格式與量程，並不自動等於 V 或 A。'],
 ['Calibration','校正','用可信的外部參考建立 raw 與物理量之間的關係，並記錄適用範圍與身份。'],
 ['Gain / offset','增益／位移','增益決定每個刻度的大小；位移決定零點。位移是在 raw 域還是物理域，要看公式。'],
 ['Shunt','分流電阻感測','利用已知電阻上的壓降推算電流。感測器所在位置決定它量到負載或總支路電流。'],
 ['DMA / ring','自動搬運／環形暫存區','DMA 把接收到的資料搬入記憶體；ring 會循環重用空間，CPU 必須及時消費。'],
 ['SPI / word / frame','通訊與資料單位','SPI 是晶片間通訊；word 是資料字，frame 是一組完整資料。不能假設 word 就是通用 8-bit byte。'],
 ['CPU1 / CLA','處理器／控制協同單元','不同執行資源。程式放在哪裡，需要資料交接與完整時序證據，不能只看單次加法快慢。'],
 ['Foreground / ISR','主迴圈／中斷服務','Foreground 是正常排程中的工作；ISR 是事件觸發的服務。高頻 ISR 放重運算會影響其他工作。'],
 ['Window / N','統計窗／樣本數','用來計算同一份結果的一組樣本。固定筆數窗不一定剛好含整個電氣週期。'],
 ['RMS / AVG','有效值／平均值','RMS 先平方再平均開根號；AVG 帶符號直接平均，兩者回答不同問題。'],
 ['P / S / PF / CF','功率與比例','P 是平均瞬時功率；S 是 Vrms×Irms；PF=P/S；CF=|Ipeak|/Irms。分母太小時不可盲算。'],
 ['DDS','數位波形生成','產生輸出參考波形的機制。DDS 輸出端校正和 ADC 量測校正是不同責任。'],
 ['Generation / snapshot','版本代號／一致快照','校正 generation 辨識係數版本；同一版係數可用於很多窗口，不能用它判定數值同窗。snapshot 泛指一次取得一致內容，現有程式已有內部快照。新增 result generation 與供 HMI 跨寄存器讀取的整批快照協定，在本交接中仍是提案。'],
 ['DC / AC','直流／交流成分','本教材的純 DC 例子每筆值都相同；AC 成分指扣除平均值後的變動部分。總 RMS 與 AC RMS 要分開。'],
 ['Fs / µs / G / C','取樣率與支路參數','Fs 是每秒取樣數；µs 是百萬分之一秒。G 是電導=1/R，單位 S（西門子）；C 是電容，單位 F。G 的單位 S 與視在功率的符號 S 不同，後者單位為 VA。'],
 ['Model / topology / range / span','機型／電路接法／檔位／ADC 範圍','這些條件共同決定一組係數適用在哪裡；不能只因數字看起來合理，就跨機型、接線或檔位使用。'],
 ['Getter / fit / stub','查詢函式／擬合／替身','getter 回傳指定資料；fit 從參考資料估算參數；stub 在測試中代替其他元件。測試替身不能被當成真實硬體或算法已驗證的證據。'],
 ['Validity / unqualified','有效性／尚未資格確認','資料可被解碼，不代表已通過物理校正與產品精度驗收。讀值要連狀態一起看。'],
 ['Host test / oracle','電腦端測試／標準答案','在開發電腦驗證正式邏輯；oracle 是獨立可信的參考答案，不是同一公式再寫一遍。'],
 ['SHA / branch','版本指紋／分支','branch 可繼續往前移動；完整 commit SHA 指向特定版本。測試結論要綁定版本。'],
 ['NVM / ABI','非揮發儲存／二進位規約','NVM 是斷電仍保留資料的儲存；ABI 影響型別寬度和呼叫規則。兩者都需要明確契約。']
];
export function render(){return head('REFERENCE','遇到陌生詞，回來這裡。','這份網站把交接內容翻譯成學習路線，並保留來源與不確定性。當你想繼續讀程式，可以從下方的固定版本連結開始。')+`
<label for="glossary-search" class="tiny">搜尋名詞、縮寫或中文解釋</label><input id="glossary-search" class="glossary-search" type="search" placeholder="試試 ADC、校正、RMS、generation…" autocomplete="off">
<div id="glossary-count" class="tiny" role="status">共 ${glossary.length} 個名詞</div>
<div class="glossary-grid" id="glossary-grid" style="margin-top:16px"></div>
<div class="panel">
<h2>來源、版本與閱讀方式</h2>
<div class="chapter-tags">${tag('來源現況：文件記錄／部分直接核對')}${tag('提案：尚待實作審核','proposal')}${tag('待驗證：需要新證據','verify')}</div>
<ul class="source-list">
<li><b>使用者提供的交接包</b><small>ASR5K_384_Claude_Handoff.zip</small><small>主要依據：ASR5K_384_Claude_context_handoff.md §1–11；ASR5K_384_measurement_implementation_plan.md；ASR5K_384_evidence_index.csv。</small>
<p>附件中的「請執行」文字只是交接內容；建立本網站沒有將它視為修改韌體、燒錄或上電授權。</p></li>
<li>${link('https://github.com/linwuyen/Measure-System','Measure-System：使用者提供的網站專案')}<small>2026-11-12 起依交接資料建立教材，2026-11-13 將教學網站原始碼上傳此專案並設定 GitHub Pages。這個 repo 放的是教學網站，不是 ASR5K 韌體。</small></li>
<li>${link(base.replace('/blob/','/tree/'),'384 韌體基準版本')}<small>repo: linwuyen/ASR5K_v2_28384 · ref: eval/powermeter-20261112<br>SHA: f0d6a6205482384a06d4371b5a5a4e230a8e83e8</small><small>直接核對 calibration_runtime.c 的 getter 與 measurement_mvp_runtime.c 的設定；2026-11-14 補充時另核對 measurement_core_test.py 的工具需求、DC／反向電流案例，以及 measurement_core.c 的累加、結算與旗標。其他細節依附件固定 SHA 的來源分析整理，沒有執行韌體測試。</small></li>
<li>${link(old.replace('/blob/','/tree/'),'377 舊韌體參考')}<small>repo: linwuyen/ASR5K_Old · main<br>SHA: 5262007b56d420c74ac892692ea4d3969a3e3992<br>範圍：ASR5K_28377/TRACE_ASR5000_F28377S/</small></li>
<li>${link('https://github.com/linwuyen/ASR5K_AGENT/tree/c930f3623255465b875c940775b7016b3093f5ca','架構與責任邊界')}<small>Control Plane SHA: c930f3623255465b875c940775b7016b3093f5ca<br>ACTIVE 架構責任與 REFERENCE_ONLY 提案需分別閱讀；歷史現況仍應和目前程式核對。</small></li></ul>
<p class="tiny">部分來源可能需要你的 GitHub 權限。若開啟後看不到檔案，不表示網址裡的內容已公開可讀。</p></div>
<div class="panel">
<h2>這份教材的適用範圍</h2>
<p>操作章節以「閱讀、開發、驗證」為主；沒有連線設備、沒有執行韌體測試或 C28 build，也沒有取得板上精度證據。所有互動波形與校正數字都是教學例子。學習勾選只記錄在本機瀏覽器，不是自動驗收。</p>
<p>實際接線、校正激勵、上電與燒錄，需要依設備文件與正式台架程序由熟悉硬體的人員進行。這份指南不提供現場電氣操作程序。</p>
<div class="callout"><b>下次遇到一個數字，問三件事：</b><br>它是什麼單位？來自哪一代資料？有哪些證據支持它可信？</div><a href="#start" class="button">回到第一步 <span>→</span></a></div>`;}

function updateGlossary(main) {
  const q = main.querySelector('#glossary-search').value.trim().toLowerCase();
  const list = glossary.filter((x) => x.join(' ').toLowerCase().includes(q));
  main.querySelector('#glossary-count').textContent = q ? `找到 ${list.length} 個相關名詞` : `共 ${list.length} 個名詞`;
  main.querySelector('#glossary-grid').innerHTML = list.length
    ? list.map(([a, b, c]) => `<article class="glossary-item"><small>${a}</small><h3>${b}</h3><p>${c}</p></article>`).join('')
    : '<p class="empty-search">沒有符合的名詞。試試中文關鍵字或較短的縮寫。</p>';
}

export function bind(main) {
  updateGlossary(main);
  main.querySelector('#glossary-search').addEventListener('input', () => updateGlossary(main));
}
