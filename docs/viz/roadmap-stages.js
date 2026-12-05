// 第六章圖解：A–G 開發階段。點一個階段，看它的交付物、過關條件與前置階段。
// 文字取自第六章階段表；「相關章節」連回本網站對應內容。
export const STAGES = [
  { id: 'A', short: '係數身份', name: '校正資料', deliver: '單位、三點資料、係數驗證、獨立 generation', gate: '三點重建、無效輸入拒絕、fit 可辨識、失敗回退與完整安裝；fit / runtime / lifecycle / startup 測試通過', learn: [['calibration', '第 3 章：三點校正']] },
  { id: 'B', short: '逐筆校正', name: 'sample adapter', deliver: '逐點正負段校正、中心差分、支路補償與失效', gate: '三點、n−1 配對、缺樣、換代、飽和情境有獨立參考', learn: [['calibration', '第 3 章：三筆視窗與補償']] },
  { id: 'C', short: '功率統計', name: 'physical core', deliver: '物理 V/I 的 moments、RMS、P、S、PF、peak', gate: 'DC、AC、負 P、大 DC 小 AC、非整週期、不同幅度窗', learn: [['start', '第 1 章：逐筆累加'], ['power', '第 4 章：功率']] },
  { id: 'D', short: '連續吞吐', name: '排程', deliver: 'active 持續接收、closed 有限步驟結算、超載失效', gate: 'producer 不停的模型；測 backlog、最大 gap 和 cache 交錯', learn: [['signal', '第 2 章：環形暫存區']] },
  { id: 'E', short: '一致發布', name: '發布', deliver: '數值、有效性與結果身份的一致交接', gate: 'MSB/LSB、換代、跨窗讀取測試；新協定先明訂', learn: [['signal', '第 2 章：發布與判讀']] },
  { id: 'F', short: '目標建置', name: '目標成本', deliver: 'C28 build、生成碼、記憶體與 timing 記錄', gate: '有指定產物與實測成本；含通訊負載的最壞服務間隔', learn: [['verify', '第 5 章：第三輪驗證']] },
  { id: 'G', short: '板上精度', name: '真實精度', deliver: '獨立參考校正、檔位／頻率／負載掃描', gate: '對照產品精度規格與原始量測記錄，不用猜測係數', learn: [['verify', '第 5 章：驗證層次']] },
];

/** 某階段之前的都是前置；順序即表格順序。 */
export const prerequisites = (id) => STAGES.slice(0, STAGES.findIndex((s) => s.id === id)).map((s) => s.id);

export function milestones() {
  return `<div class="milestones" role="group" aria-label="開發階段，點選查看細節">${STAGES.map((s) => `<button type="button" class="milestone" data-ms="${s.id}" aria-pressed="false"><b>${s.id}</b><span>${s.short}</span></button>`).join('')}</div>
<div class="ms-detail" data-ms-detail aria-live="polite"></div>`;
}

export function bind(root) {
  const detail = root.querySelector('[data-ms-detail]');
  function select(id) {
    const before = new Set(prerequisites(id));
    root.querySelectorAll('[data-ms]').forEach((b) => {
      const sid = b.dataset.ms;
      b.setAttribute('aria-pressed', String(sid === id));
      b.classList.toggle('before', before.has(sid));
      b.classList.toggle('current', sid === id);
    });
    const s = STAGES.find((x) => x.id === id);
    detail.innerHTML = `<div class="ms-detail-head"><b>${s.id} · ${s.name}</b><span>${before.size ? `建議先完成：${[...before].join(' → ')}` : '第一步，沒有前置階段'}</span></div>
<div class="ms-detail-grid"><div><small>你要交付什麼</small><p>${s.deliver}</p></div><div><small>怎樣才可進下一關</small><p>${s.gate}</p></div></div>
<p class="ms-learn">回去複習：${s.learn.map(([href, text]) => `<a href="#${href}">${text}</a>`).join('、')}</p>`;
  }
  root.querySelectorAll('[data-ms]').forEach((b) => b.addEventListener('click', () => select(b.dataset.ms)));
  select('A');
}
