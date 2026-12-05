// 第四章：互動功率實驗室。
import { base, cpu, link, ref, head, tag, bottom, waveSvg } from '../lib/ui.js?v=c50f442100';
import * as pcurve from '../viz/power-curve.js?v=c50f442100';
import { practice } from '../lib/practice.js?v=c50f442100';
import { sineMetrics, mergedRms } from '../math.js?v=c50f442100';

export function render(){return head('04','拖動波形，讓公式變直覺。','先用理想正弦波理解 RMS、功率與相位。這是一個教學實驗室，所有數字都由你的設定計算，不會讀取或控制任何設備。',tag('整週期理想正弦波','demo')+tag('非板上實測','demo'))+`
<div class="sim-layout">
<div class="wave-panel">
<div class="scope-head"><span class="scope-label">POWER LAB</span><span>ILLUSTRATIVE MODEL</span></div>
<div id="lab-wave">${waveSvg(0)}</div>
<div class="scope-legend"><span><i class="legend-line"></i>電壓</span><span><i class="legend-line orange"></i>電流</span></div>
<div class="presets"><button class="preset" data-phase="0">同相 0°</button><button class="preset" data-phase="60">落後 60°</button><button class="preset" data-phase="90">落後 90°</button><button class="preset" data-phase="180">反相 180°</button></div>
<p class="scope-note">波形各自正規化以比較相位；兩種單位的振幅不可直接比較。</p></div>
<div class="controls-panel">
<div class="control"><label for="vpeak">電壓峰值 <output id="vpeak-out">100 V</output></label><input id="vpeak" type="range" min="0" max="200" step="10" value="100">
<div class="range-ends"><span>0 V</span><span>200 V</span></div></div>
<div class="control"><label for="ipeak">電流峰值 <output id="ipeak-out">2.0 A</output></label><input id="ipeak" type="range" min="0" max="5" step="0.1" value="2">
<div class="range-ends"><span>0 A</span><span>5 A</span></div></div>
<div class="control"><label for="phase">電流落後角度 <output id="phase-out">0°</output></label><input id="phase" type="range" min="0" max="180" step="5" value="0">
<div class="range-ends"><span>0°</span><span>180°</span></div></div></div></div>
<div class="metrics-grid" aria-live="polite">
<div class="metric"><label>電壓有效值 · Vrms</label><strong><span id="m-vrms">70.71</span><small>V</small></strong></div>
<div class="metric"><label>電流有效值 · Irms</label><strong><span id="m-irms">1.414</span><small>A</small></strong></div>
<div class="metric"><label>有功功率 · P</label><strong><span id="m-p">100.00</span><small>W</small></strong></div>
<div class="metric"><label>功率因數 · PF</label><strong><span id="m-pf">1.000</span></strong></div></div>
<div class="lab-explanation" id="lab-explanation" role="status"></div>
${pcurve.render()}
<div class="section-heading">
<h2>先記住這些指標</h2></div>
<div class="table-wrap">
<table>
<thead>
<tr><th>指標</th><th>白話意思</th><th>如何計算</th></tr></thead>
<tbody>
<tr><td>AVG · 平均值</td><td>正負帶符號平均。對完整週期、無 DC 的正弦波為 0。</td><td>Σv / N</td></tr>
<tr><td>RMS · 有效值</td><td>描述等效發熱能力；交流正負抵消時，RMS 仍可非零。</td><td>√(Σv² / N)</td></tr>
<tr><td>P · 有功功率</td><td>同時刻電壓乘電流，再求平均；保留能量方向的符號。</td><td>Σ(v·i) / N</td></tr>
<tr><td>S · 視在功率</td><td>電壓、電流有效值的乘積，單位 VA。</td><td>Vrms × Irms</td></tr>
<tr><td>PF · 功率因數</td><td>有功功率與視在功率的比值；不是設備效率。</td><td>P / S，分母太小則無效</td></tr>
<tr><td>CF · 峰值因數</td><td>電流最大絕對峰值相對於有效值的比例。</td><td>|Ipeak| / Irms，理想正弦約 1.414</td></tr></tbody></table></div>
<div class="split">
<div class="panel">
<h3>跟著做：三個觀察</h3>
<ol>
<li>設定 100 V、2 A、0°：P 應為 100 W，PF 為 1。</li>
<li>只把角度改為 60°：RMS 不變，P 變成 50 W，PF 為 0.5。</li>
<li>把電流設為 0：P 為 0；PF 沒有可解釋的分母，顯示「—」。</li></ol>
<p>這裡用整週期解析公式做示範。實際 2048 筆窗若不是整週期，應用同一有限樣本序列當參考。</p></div>
<div class="panel">
<h3>為什麼兩個 RMS 不可直接平均？</h3>
<p>兩個等長窗口，一窗 RMS = 1，另一窗 RMS = 3。直接平均是 2，但合併全部資料後：</p>
<div class="formula">√((1² + 3²) / 2)<br>= ${mergedRms([{rms:1,n:1},{rms:3,n:1}]).toFixed(3)}</div>
<p>交接提案要改為合併基礎統計再求 RMS；現有四窗顯示仍是逐指標平均。這是行為變更，不能當作完全相容。</p></div></div>
<div class="panel">
<details>
<summary>進階：PF = cos φ 一定成立嗎？</summary>
<p>本互動限定理想正弦、整週期、沒有 DC 偏置，因此 PF = cos φ。若有失真、諧波或有限窗誤差，就必須依 P / (Vrms·Irms) 定義計算，不能只看相位角。</p></details>
<details>
<summary>進階：Q = √(S² − P²) 告訴我們什麼？</summary>
<p>這只能給出非有功部分的幅值；它不自帶感性／容性符號。有諧波時，也不能直接把它稱為基波無功功率。若根號內出現明顯負值，應檢查數值與資料一致性，不能一律強制歸零。</p></details>
<details>
<summary>進階：180° 出現負功率，是程式壞了嗎？</summary>
<p>不一定。正負號依電壓與電流的方向定義；負功率可以表示能量方向相反。384 基準版本的核心<b>已保留 signed P / PF</b>：P 依帶符號乘積計算，PF = P/S 並限制在 −1 到 +1。既有反向電流測試也明訂 P = −1、PF = −1。這是現有核心能力；三點 ADC 校正與 G/C 支路補償仍是提案，板上方向與精度仍需驗證。舊 377 的 PF 規則不同，不能混用。這裡核對了程式與測試內容，並未執行韌體測試。</p>
<p>對照來源：${link(cpu+'Measurement_module/measurement_core.c#L255-L269','帶符號的 P 與 PF 計算')}、${link(base+'tests/measurement_core_test.py#L141-L145','反向電流案例')}。</p></details></div>${ref('§3.4、§6.5、§8',cpu+'Measurement_module/measurement_core.c','現有統計核心')}${practice('power')}${bottom('power','verify')}`;}

const FLAT_LINE = 'M25,115 L575,115';

function explain(m, phase) {
  if (m.pf === null) return '電壓或電流為零，S = 0。P 為 0，但 PF 的分母為零，因此顯示「—」，不把它當成功率因數 0。';
  if (phase === 0) return '兩條波形同相，理想正弦的 P = S，PF = 1。此時每一筆 v × i 都不為負。';
  if (phase === 90) return '兩條波形相差四分之一週期；完整週期內，正負瞬時功率抵消，P 約為 0，但 S 仍不為零。';
  if (phase > 90) return '依此方向定義，平均功率為負，表示能量方向相反。教學模型保留負號，不把它截成零。';
  return '相位差讓有功功率下降。RMS 保持相同，但 P 與 PF 改變；PF 不是設備效率。';
}

function updatePower(main, curve) {
  const $ = (s) => main.querySelector(s);
  const v = Number($('#vpeak').value);
  const i = Number($('#ipeak').value);
  const phase = Number($('#phase').value);
  const m = sineMetrics(v, i, phase);
  curve?.update(v, i, phase);
  $('#vpeak-out').textContent = `${v} V`;
  $('#ipeak-out').textContent = `${i.toFixed(1)} A`;
  $('#phase-out').textContent = `${phase}°`;
  $('#m-vrms').textContent = m.vrms.toFixed(2);
  $('#m-irms').textContent = m.irms.toFixed(3);
  $('#m-p').textContent = (Math.abs(m.p) < 1e-9 ? 0 : m.p).toFixed(2);
  $('#m-pf').textContent = m.pf === null ? '—' : (Math.abs(m.pf) < 1e-9 ? 0 : m.pf).toFixed(3);
  $('#lab-wave').innerHTML = waveSvg(phase);
  if (v === 0) $('#voltage-path').setAttribute('d', FLAT_LINE);
  if (i === 0) $('#current-path').setAttribute('d', FLAT_LINE);
  $('#lab-explanation').textContent = `${explain(m, phase)}　S = ${m.s.toFixed(2)} VA；CF = ${m.cf === null ? '—' : m.cf.toFixed(3)}。`;
}

export function bind(main) {
  const curve = pcurve.bind(main.querySelector('[data-viz="pcurve"]'));
  updatePower(main, curve);
  ['#vpeak', '#ipeak', '#phase'].forEach((s) => main.querySelector(s).addEventListener('input', () => updatePower(main, curve)));
  main.querySelectorAll('[data-phase]').forEach((b) => b.addEventListener('click', () => {
    main.querySelector('#phase').value = b.dataset.phase;
    updatePower(main, curve);
  }));
}
