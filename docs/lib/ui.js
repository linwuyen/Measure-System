// 各章共用的 HTML 片段。內容是靜態教材；使用者輸入一律經過 esc()。
import { chapters } from './chapters.js?v=da6e48fa80';
import { completed, checklistState } from './state.js?v=da6e48fa80';

export { chapters };

// 固定 SHA 的韌體來源；這些 repository 需要對應的 GitHub 存取權限。
export const base = 'https://github.com/linwuyen/ASR5K_v2_28384/blob/f0d6a6205482384a06d4371b5a5a4e230a8e83e8/';
export const cpu = base + 'ASR5K_F28384D_CPU1/';
export const old = 'https://github.com/linwuyen/ASR5K_Old/blob/5262007b56d420c74ac892692ea4d3969a3e3992/ASR5K_28377/TRACE_ASR5000_F28377S/';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const link = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;

export const ref = (section, href, label) =>
  `<p class="source-ref">依據：交接文件 ${section}${href ? ' · ' + link(href, label) : ''}。文件基準日 2026-11-12；不代表目前分支已通過驗證。</p>`;

export const code = (body, label = 'PowerShell · 韌體專案根目錄', copyable = true) =>
  `<div class="codeblock"><div class="code-label">${label}</div>${copyable ? '<button class="copy-button" aria-label="複製內容">複製</button>' : ''}<pre><code>${esc(body)}</code></pre></div>`;

export const head = (n, title, desc, tags = '') =>
  `<div class="chapter-head"><div class="eyebrow">FIELD GUIDE / CHAPTER ${n}</div><h1>${title}</h1><p>${desc}</p>${tags ? `<div class="chapter-tags">${tags}</div>` : ''}</div>`;

export const tag = (s, type = 'source') => `<span class="tag ${type}">${s}</span>`;

export const completeLabel = (id) =>
  `<span>${completed.has(id) ? '✓' : '○'}</span> ${completed.has(id) ? '已讀懂這一章' : '標記這章已讀懂'}`;

export const bottom = (id, next) =>
  `<div class="chapter-bottom"><button class="complete-button ${completed.has(id) ? 'done' : ''}" data-complete="${id}">${completeLabel(id)}</button><a href="#${next}" class="button">${next === 'sources' ? '查看名詞與來源' : '下一章：' + chapters.find((x) => x.id === next).title} <span>→</span></a></div>`;

export const check = (id, label) =>
  `<li><input id="${id}" type="checkbox" data-check="${id}" ${checklistState[id] ? 'checked' : ''}><label for="${id}">${label}</label></li>`;

/** 正規化的電壓／電流正弦波示意圖；兩條線振幅不代表實際單位比例。 */
export function waveSvg(phase = 35, hero = false) {
  const w = 600, h = 230, pad = 25, mid = h / 2, amp = 73;
  const make = (shift, a) => Array.from({ length: 241 }, (_, i) => {
    const x = pad + i * (w - 2 * pad) / 240;
    const y = mid - Math.sin(i / 240 * Math.PI * 4 - shift * Math.PI / 180) * a;
    return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
  let grid = '';
  for (let x = pad; x < w; x += 55) grid += `<line x1="${x}" y1="15" x2="${x}" y2="215"/>`;
  for (let y = 25; y < h; y += 45) grid += `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="電壓與電流的正弦波示意，電流相位落後電壓 ${phase} 度。兩條線分別正規化，振幅不能直接比較單位。"><g stroke="#476357" stroke-width=".6" opacity=".55">${grid}</g><line x1="${pad}" y1="${mid}" x2="${w - pad}" y2="${mid}" stroke="#708676" stroke-width=".7" stroke-dasharray="4 6"/><path id="voltage-path" d="${make(0, amp)}" stroke="#4a9fe0" stroke-width="3" fill="none"/><path id="current-path" d="${make(phase, hero ? amp * .65 : amp * .7)}" stroke="#dd8536" stroke-width="2.5" fill="none"/>${hero ? '<circle cx="300" cy="115" r="4" fill="#4a9fe0"/>' : ''}<text x="26" y="226" fill="#8ba891" font-size="9">0</text><text x="290" y="226" fill="#8ba891" font-size="9">T</text><text x="565" y="226" fill="#8ba891" font-size="9">2T</text></svg>`;
}

let toastTimer;
export function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
