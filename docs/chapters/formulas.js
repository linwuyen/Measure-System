// 公式速查：把各章的公式、單位與一個算例集中在一頁，可列印。
// 算例數字由 math.js 計算，避免和章節內容不一致；tests/formulas.test.mjs 另用手算值核對。
import { head, tag } from '../lib/ui.js?v=da6e48fa80';
import { sineMetrics, threePoint, mergedRms, windowMetrics, centeredLoadCurrent } from '../math.js?v=da6e48fa80';
import { fmt } from '../lib/viz.js?v=da6e48fa80';

const cal = { rNeg: -10000, r0: 0, rPos: 10000, yNeg: -100, y0: 0, yPos: 102 };
const sine = sineMetrics(100, 2, 60);
const dc = windowMetrics(Array(8).fill(2), Array(8).fill(1));
const cd = centeredLoadCurrent({ vPrev2: 9.99, vPrev1: 10, vNow: 10.01, fs: 100000, g: 0.001, c: 1e-6, iShunt: 0.111 });

/** 每組：標題、對應章節連結、公式卡片 [名稱, 公式, 單位／說明, 算例] */
export const groups = [
  {
    title: '取樣與時間',
    link: ['signal/100-khz-是什麼意思', '第 2 章'],
    cards: [
      ['取樣間隔', 'Ts = 1 ÷ Fs', 'Fs 單位 Hz（每秒筆數）', `100 kHz → ${fmt(1 / 100000 * 1e6, 0)} µs`],
      ['一窗時間', 't = N ÷ Fs', 'N 是一窗筆數；這是設定推算，不是實測', `2048 ÷ 100 kHz = ${fmt(2048 / 100000 * 1000, 2)} ms`],
      ['環形暫存區安全間隔', 't = (ring − guard) ÷ Fs', '看的是 CPU「最長」服務間隔', `(256 − 8) ÷ 100 kHz = ${fmt(248 / 100000 * 1000, 2)} ms`],
    ],
  },
  {
    title: '平均值與有效值',
    link: ['power/先記住這些指標', '第 4 章'],
    cards: [
      ['平均值 AVG', 'Vavg = Σv ÷ N', '帶正負號；整週期、無 DC 的正弦為 0', `8 筆都是 2 V → ${fmt(dc.vavg, 0)} V`],
      ['有效值 RMS', 'Vrms = √(Σv² ÷ N)', '先平方、再平均、再開根號', `8 筆都是 2 V → ${fmt(dc.vrms, 0)} V（直流的 RMS 不是 0）`],
      ['交流成分', 'AC Vrms = √(Vrms² − Vavg²)', '扣掉平均值後剩下的變動部分', '純直流 → 0 V'],
      ['合併多窗 RMS', 'RMS = √(Σ RMSₖ² · nₖ ÷ Σ nₖ)', '用樣本數加權均方值；不可直接平均 RMS', `2 V×100 筆、4 V×300 筆 → ${fmt(mergedRms([{ rms: 2, n: 100 }, { rms: 4, n: 300 }]), 2)} V（不是 3 V）`],
    ],
  },
  {
    title: '功率',
    link: ['power/先記住這些指標', '第 4 章'],
    cards: [
      ['有功功率 P', 'P = Σ(v · i) ÷ N', '單位 W；同一時刻配對，保留正負號', `8 筆 2 V × 1 A → ${fmt(dc.p, 0)} W`],
      ['視在功率 S', 'S = Vrms × Irms', '單位 VA（不是 W）', '100 V、2 A 峰值正弦 → 100 VA'],
      ['功率因數 PF', 'PF = P ÷ S', '無單位；S 太小時不計算，顯示「—」；不是設備效率', `相位 60° → ${fmt(sine.pf, 1)}；120° → ${fmt(sineMetrics(100, 2, 120).pf, 1)}`],
      ['峰值因數 CF', 'CF = |Ipeak| ÷ Irms', '無單位', `理想正弦 → ${fmt(sine.cf, 3)}`],
      ['理想正弦', 'Vrms = Vpk ÷ √2，P = S · cos φ', '只限整週期、無 DC、無諧波', `100 V、2 A、60° → P = ${fmt(sine.p, 0)} W`],
      ['非有功幅值 Q', 'Q = √(S² − P²)', '只有大小，不帶感性／容性符號；有諧波時不等於基波無功', `100 VA、50 W → ${fmt(Math.sqrt(100 ** 2 - 50 ** 2), 1)}`],
    ],
  },
  {
    title: '校正',
    link: ['calibration/拖動-raw看看它如何變成-v', '第 3 章'],
    cards: [
      ['三點分段校正', 'y = y₀ + k± × (r − r₀)', 'r 是 raw（count），y 是物理量；r 小於 r₀ 用 k−，其餘用 k+', `raw 5000 → ${fmt(threePoint(5000, cal).value, 0)} V；−4000 → ${fmt(threePoint(-4000, cal).value, 0)} V`],
      ['分段斜率', 'k− = (y₀ − y−) ÷ (r₀ − r−)\nk+ = (y+ − y₀) ÷ (r+ − r₀)', '單位 V/count 或 A/count', `本章示例：k− = ${fmt(threePoint(-1, cal).gain, 4)}、k+ = ${fmt(threePoint(1, cal).gain, 4)}`],
    ],
  },
  {
    title: '中心差分與支路補償（交接提案）',
    link: ['calibration/進階一點為什麼要等三筆', '第 3 章'],
    cards: [
      ['中心差分', 'd[n−1] = (v[n] − v[n−2]) × Fs ÷ 2', '收到 n 才算得出，結果屬於 n−1；要三筆連續有效資料', `(10.01 − 9.99) × 100000 ÷ 2 = ${fmt(cd.slope, 0)} V/s`],
      ['負載電流', 'i_load = i_shunt − G·v − C·dv/dt', '只在 shunt 量到「負載 + 內部支路」時適用；G 單位 S、C 單位 F', `0.111 − ${fmt(cd.iResistive, 3)} − ${fmt(cd.iCapacitive, 3)} = ${fmt(cd.iLoad, 3)} A`],
    ],
  },
];

const checks = [
  'gain = 1、offset = 0、標示 unqualified 的值仍是 count，不是 V 或 A。',
  '欄位叫 Vrms 不代表已校正；要看係數來源、檔位與有效性。',
  '校正 generation 相同，不能證明多個寄存器的值來自同一個統計窗。',
  'P 與 PF 保留正負號；負值表示依定義方向的能量相反，不要截成 0。',
  'S 是視在功率（VA）；G 的單位 S 是西門子，兩者不同。',
  'Host PASS、C28 建置、板上 timing、實際精度是四種不同的證據。',
];

export function render() {
  return head('速查', '公式速查', '各章公式、單位與一個算例集中在這裡。忘了就回來看；要深入時，點各組右上角回到章節。', tag('可列印') + tag('算例為教學數值', 'demo')) + `
<div class="viz-controls formula-actions"><button type="button" data-print>列印這一頁</button></div>
${groups.map((g) => `
<section class="formula-group">
<div class="section-heading">
<h2>${g.title}</h2><a class="inline-link" href="#${g.link[0]}">回到${g.link[1]} →</a></div>
<div class="formula-grid">${g.cards.map(([name, f, note, ex]) => `<article class="formula-card"><small>${name}</small><div class="math">${f.replace(/\n/g, '<br>')}</div><p>${note}</p><p class="formula-ex"><b>例</b>${ex}</p></article>`).join('')}</div></section>`).join('')}
<section class="formula-group">
<div class="section-heading">
<h2>讀數之前，先檢查</h2></div>
<ul class="formula-checks">${checks.map((c) => `<li>${c}</li>`).join('')}</ul></section>`;
}

export function bind(main) {
  main.querySelector('[data-print]').addEventListener('click', () => window.print());
}
