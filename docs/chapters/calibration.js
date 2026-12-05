// 第三章：三點校正、支路補償與時間對齊。
import { cpu, ref, head, tag, bottom } from '../lib/ui.js?v=8acf5f05df';
import * as centerDiff from '../viz/center-diff.js?v=8acf5f05df';
import * as calChart from '../viz/calibration-chart.js?v=8acf5f05df';
import { practice } from '../lib/practice.js?v=8acf5f05df';
import { threePoint } from '../math.js?v=8acf5f05df';
import { centeredTimingExample } from '../measurement-examples.js?v=8acf5f05df';

export function render(){return head('03','數字，要先對上真實世界。','ADC 的 1000 個刻度，不會自動等於 1000 V。校正就像替一把尺確認零點和刻度；補償則是扣掉感測器一起量到、但不屬於負載的部分。',tag('互動數值均為教學示例','demo')+tag('三點校正與 G/C 為提案','proposal'))+`
<div class="callout amber"><strong>現況要先記住：</strong>384 基準版本的量測 getter 有效時給 gain=1、offset=0，結果仍標示 unqualified。下方示範是理解提案，不是已完成的板上校正。</div>
<div class="panel">
<h2>拖動 raw，看看它如何變成 V</h2>
<p>示例三個已知點：<b>−10,000 count → −100 V</b>、<b>0 count → 0 V</b>、<b>10,000 count → 102 V</b>。正半段與負半段的尺刻度稍微不同。</p>
<div class="split" style="margin-top:22px">
<div>
<div class="control"><label for="raw-slider">ADC 原始刻度 <output id="raw-value">5000 count</output></label><input type="range" id="raw-slider" min="-10000" max="10000" step="100" value="5000">
<div class="range-ends"><span>−10,000</span><span>0</span><span>+10,000</span></div></div>
<div class="formula">y = y₀ + k± × (r − r₀)</div>
<p class="tiny">r 是 raw，r₀ 是中央 raw，y₀ 是中央參考值。k+、k− 是正負兩段斜率，單位為 V/count；電流通道則用 A/count。</p></div>
<div class="cal-output"><span>示例校正後的電壓</span><strong id="cal-result">51.00 V</strong><small id="cal-gain">使用正段增益 0.0102 V/count</small>
<p class="tiny" style="margin-top:15px">本示例為容易理解而設定 y₀=0。<br>真實設備的零輸出不代表外部表值恰好為零。</p></div></div></div>
${calChart.render()}
<div class="section-heading">
<h2>實際開發時，分成三件事</h2></div>
<div class="step-list">
<section class="work-step">
<h3>先把「單位與身份」寫清楚</h3>
<p>raw 是 count；電壓是 V；電流是 A；G 是 S（西門子）；C 是 F（法拉）。係數必須對應 model、topology、range、ADC span 和 calibration generation。不同檔位的係數不能拿來混用。</p>
<div class="result-note"><b>交付物：</b>明確的資料結構、係數有效性規則、單位與換代測試。這些資料型別與新 owner 在交接中是待審核提案。</div></section>
<section class="work-step">
<h3>讓每筆資料先完成校正</h3>
<p>正負分段增益需要知道每筆 raw 位於中央點 r₀ 的哪一側；電容補償需要前後樣本順序。若先把資料壓成一整窗的總和，這些資訊就回不來了。</p>
<div class="result-note"><b>提案路徑：</b>raw → sample adapter（逐筆轉換器）→ 同時刻 physical V / I → core 累加。避免 adapter 校正一次、finalize 又乘一次增益。</div></section>
<section class="work-step">
<h3>再判斷是否應扣除內部支路</h3>
<p>如果 shunt 看到的是「負載電流 + 內部電阻與電容支路電流」，才可依相同節點與方向使用下式：</p>
<div class="formula">i_load = i_shunt − G·v − C·dv/dt</div>
<p>可以把它想成水管總流量：要知道流向外部負載的水量，先扣掉中途分出去的水。但如果感測器本來就放在分流之後，再扣一次反而錯。</p>
<div class="result-note"><b>實作前需要的證據：</b>384 的感測位置、電壓節點、極性、實際 R/C 支路與獨立參考量測。缺少時可以做合成資料測試，不能宣稱板上量得準。</div></section></div>
<div class="panel">
<h3>進階一點：為什麼要等三筆？</h3>
<p>中心差分是交接提出的候選方法。收到第 n 筆電壓後，用左右兩點估計中間那一點的變化速度：</p>
<div class="formula">d[n−1] = (v[n] − v[n−2]) × Fs / 2</div>
<p>因此輸出的是 <b>n−1</b> 時刻的電壓、電流與功率。這帶來一筆演算法延遲，並需要三筆連續有效資料。遇到缺樣或係數換代，歷史資料要依規則重建。</p>
<details>
<summary>這樣做就能保證補償準確嗎？</summary>
<p>不能。中心差分是離散近似；高頻時可能偏離理想導數，還有類比相位差和噪聲。用相同離散公式產生的測資，可驗證程式做對；用獨立參考與實際電路，才可評估模型準不準。</p></details></div>
${centeredTimingExample()}
${centerDiff.render()}
<div class="quiz">
<h3>確認理解：畫面已經顯示「Vrms」，代表量測完成校正了嗎？</h3>
<div class="quiz-options"><button data-quiz="cal" data-correct="false">有這個欄位就代表完成了</button><button data-quiz="cal" data-correct="true">還要看係數、單位與有效性</button></div>
<div class="quiz-feedback" id="quiz-cal" role="status"></div></div>${ref('§4.2、§5、§6.1–6.4',cpu+'Calibration_module/calibration_runtime.c#L121','量測校正 getter')}${practice('calibration')}${bottom('calibration','power')}`;}

const demoPoints = { rNeg: -10000, r0: 0, rPos: 10000, yNeg: -100, y0: 0, yPos: 102 };

function updateCalibration(main, chart) {
  const raw = Number(main.querySelector('#raw-slider').value);
  chart?.update(raw);
  const result = threePoint(raw, demoPoints);
  main.querySelector('#raw-value').textContent = `${raw.toLocaleString('en-US')} count`;
  main.querySelector('#cal-result').textContent = `${result.value.toFixed(2)} V`;
  main.querySelector('#cal-gain').textContent = `使用${result.side === 'positive' ? '正' : '負'}段增益 ${result.gain.toFixed(4)} V/count`;
}

export function bind(main) {
  const slider = main.querySelector('#raw-slider');
  const chart = calChart.bind(main.querySelector('[data-viz="calchart"]'), (raw) => {
    slider.value = raw;
    updateCalibration(main, chart);
  });
  centerDiff.bind(main.querySelector('[data-viz="centerdiff"]'));
  updateCalibration(main, chart);
  slider.addEventListener('input', () => updateCalibration(main, chart));
  main.querySelectorAll('[data-quiz]').forEach((b) => b.addEventListener('click', () => {
    main.querySelector('#quiz-cal').textContent = b.dataset.correct === 'true'
      ? '答對了。要同時確認係數、物理單位、有效性與驗證證據。'
      : '再想一下：欄位名稱可以叫 Vrms，但資料仍可能是尚未校正的 count。';
  }));
}
