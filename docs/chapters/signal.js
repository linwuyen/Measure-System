// 第二章：從 ADC 到發布的資料流。
import { cpu, esc, link, ref, head, tag, bottom } from '../lib/ui.js?v=c50f442100';
import * as ring from '../viz/ring-buffer.js?v=c50f442100';
import { practice } from '../lib/practice.js?v=c50f442100';

const stages=[
 {name:'ADC 取樣',en:'01 / ACQUISITION',short:'把電壓變數字',body:'ADC 像一台定時拍照的相機，把類比電壓變成整數。384 的來源是 LTC2353。這時的 raw count 只是數位刻度，還沒有保證是我們想要的伏特或安培。',read:'SPIC_module/meas_dds_module.c',note:'先確認通道、極性、ADC 格式和取樣設定；不能直接把 count 當 V。'},
 {name:'DMA 搬運',en:'02 / TRANSPORT',short:'按順序放進暫存區',body:'SPIC 接收資料，CH2 DMA 像搬運工，將 frame 放入 GS1 ring（環形暫存區）。CPU 要在資料被下一輪覆寫前讀走，且辨識錯誤、斷號與超時。',read:'Measurement_module/measurement_dma_cursor.h',note:'暫存區有 256 frames，guard 預留 8 frames；2.48 ms 是設定下的保護邊界推算，不是每筆運算的時間預算。'},
 {name:'解碼與校正',en:'03 / CONVERSION',short:'確認身份與單位',body:'CPU1 foreground 的 MeasMvp_Poll 讀取資料並解碼。電流需要從 b/c 兩個 word 的部分位元組拼接，通道與 SoftSpan metadata 不符時應拒絕。分段校正與支路補償是後續提案。',read:'Measurement_module/measurement_mvp_runtime.c',note:'現況 getter 仍提供 gain=1、offset=0；有數字和欄位名稱，不代表已經得到 V / A。'},
 {name:'累加與結算',en:'04 / STATISTICS',short:'把一段資料變成指標',body:'把同一時刻的 V、I 配成一組，累積平均、平方與乘積，再求 RMS 和功率。基準版本用固定 2048 筆關窗；100 kHz 設定下約 20.48 ms。',read:'Measurement_module/measurement_core.c',note:'目前是 raw 統計後做單組線性換算；新提案才是在逐點物理校正之後累積。'},
 {name:'發布與判讀',en:'05 / PUBLICATION',short:'連同狀態一起交出去',body:'結果透過 SPIB command service 提供給 AM3352 端讀取。除了數值，也要讀 validity（有效性）、reason（失效原因）與校正 generation（係數版本代號）。校正版本相同，不能證明多個數值來自同一個統計窗。',read:'SPIB_module/spib_command_service.c',note:'單個 float 的 MSB / LSB 配對，不保證整批 P、S、PF 同窗；辨識整批結果的 result generation 或快照讀取規則仍是提案。SPIB 量測 mapping 也不等於已實作 Modbus mapping。'}
];
export function render(){return head('02','跟著一筆資料，走完整條路。','把它想成一條生產線：取樣、搬運、轉換、統計、發布。每一站都要交付完整而且身份清楚的資料。',tag('384 基準版本現況')+tag('點選各站探索','demo'))+`
<div class="pipeline" role="group" aria-label="資料流程站點">${stages.map((s,i)=>`<button class="pipeline-button ${i===0?'active':''}" data-stage="${i}" aria-pressed="${i===0}"><small>0${i+1}</small><strong>${s.name}</strong><small>${s.short}</small></button>`).join('')}</div>
<div class="pipeline-detail" id="pipeline-detail" aria-live="polite"></div>
${ring.render()}
<div class="section-heading">
<h2>讀碼時，照這個順序走</h2>
<p>先追資料，再追公式。</p></div>
<div class="table-wrap">
<table>
<thead>
<tr><th>檔案</th><th>這次只回答一個問題</th></tr></thead>
<tbody>${[
['SPIC_module/meas_dds_module.c','資料如何進入 SPIC / DMA？誰負責啟停？'],['Measurement_module/measurement_dma_cursor.h','暫存區多大？多久未服務可能失效？'],['Measurement_module/measurement_mvp_runtime.c','raw 如何解碼？哪些情況會拒絕？'],['Calibration_module/calibration_runtime.c','getter 真正回傳什麼係數與 generation？'],['Measurement_module/measurement_core.c','一窗如何累加、結算、更新結果？'],['SPIB_module/spib_command_service.c','對外讀的是哪一份值和有效性？']].map(([f,q])=>`<tr><td>${link(cpu+f,esc(f))}</td><td>${q}</td></tr>`).join('')}</tbody></table></div>
<div class="split">
<div class="panel">
<h3>100 kHz 是什麼意思？</h3>
<p>設定上每秒取 100,000 筆，相鄰取樣間隔是 10 µs。2048 筆組成一窗，所以：</p>
<div class="formula">2048 ÷ 100000<br>= 0.02048 s</div>
<p>這是 <b>20.48 ms 的設定推算</b>。仍需實測，才能說硬體每筆都準時而且沒有遺失。</p></div>
<div class="panel">
<h3>「取樣時間」不等於「算完時間」</h3>
<p>照片拍攝的時間、搬進電腦的時間、報表出爐的時間，是三件事。功率計算需要同時刻的 V 與 I；CPU 稍晚處理，不能把處理時間當成取樣時間。</p>
<div class="callout">序號用來追蹤資料順序；換檔、缺樣或校正版本改變後，需要清楚定義失效與重新暖機的規則。</div></div></div>
<div class="panel">
<h3>377 舊系統與 384，別混在一起</h3>
<div class="table-wrap">
<table>
<thead>
<tr><th>比較</th><th>377 舊版參考</th><th>384 基準版本</th></tr></thead>
<tbody>
<tr><td>主要 ADC / 通路</td><td>ADS8353 / SPIA / CLA</td><td>LTC2353 / SPIC / CH2 DMA / CPU1</td></tr>
<tr><td>時間設定</td><td>120 kHz Timer；CLA 兩組工作交替</td><td>100 kHz 取樣設定</td></tr>
<tr><td>校正</td><td>正負段增益；既有支路扣除</td><td>getter 單位增益；物理校正未接妥</td></tr>
<tr><td>窗口</td><td>DDS wrap 驅動的狀態機，含等待空檔</td><td>固定 2048 筆，非 DDS 整週期窗</td></tr></tbody></table></div>
<p>舊版可以幫你理解需求，但係數、通道格式、量程與排程，都需要重新核對。</p></div>${ref('§3、§4、§7',cpu+'Measurement_module/measurement_mvp_runtime.c','runtime 原始碼')}${practice('signal')}${bottom('signal','calibration')}`;}

function updateStage(main, i) {
  const s = stages[i];
  main.querySelector('#pipeline-detail').innerHTML = `<div class="eyebrow">${s.en}</div><h3>${s.name}</h3><p>${s.body}</p><div class="result-note">${s.note}</div><p class="source-ref">追程式：${link(cpu + s.read, esc(s.read))}</p>`;
  main.querySelectorAll('[data-stage]').forEach((b) => {
    const active = Number(b.dataset.stage) === i;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}

export function bind(main) {
  ring.bind(main.querySelector('[data-viz="ring"]'));
  updateStage(main, 0);
  main.querySelectorAll('[data-stage]').forEach((b) => b.addEventListener('click', () => updateStage(main, Number(b.dataset.stage))));
}
