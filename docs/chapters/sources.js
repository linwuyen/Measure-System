// 參考：名詞表、來源與適用範圍。
import { base, old, link, ref, head, tag } from '../lib/ui.js?v=8acf5f05df';
import { glossary } from '../lib/glossary.js?v=8acf5f05df';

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
