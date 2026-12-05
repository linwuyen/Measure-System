// 正文名詞解釋：每頁每個名詞只標第一次出現，點一下（或按 Enter）跳出名詞表裡的解釋。
import { glossary } from './glossary.js?v=da6e48fa80';

// [正文裡的寫法, 名詞表第一欄, 是否區分大小寫]
// 只收縮寫與英文術語：中文常用詞（例如「校正」）出現太頻繁，標了反而干擾閱讀。
const ALIASES = [
  ['ADC', 'ADC', true], ['raw', 'Raw / count', false],
  ['gain', 'Gain / offset', false], ['offset', 'Gain / offset', false],
  ['shunt', 'Shunt', false],
  ['DMA', 'DMA / ring', true], ['ring', 'DMA / ring', false],
  ['SPI', 'SPI / word / frame', true], ['frame', 'SPI / word / frame', false], ['frames', 'SPI / word / frame', false],
  ['CPU1', 'CPU1 / CLA', true], ['CLA', 'CPU1 / CLA', true],
  ['ISR', 'Foreground / ISR', true], ['foreground', 'Foreground / ISR', false],
  ['RMS', 'RMS / AVG', true], ['AVG', 'RMS / AVG', true],
  ['PF', 'P / S / PF / CF', true], ['CF', 'P / S / PF / CF', true],
  ['DDS', 'DDS', true],
  ['generation', 'Generation / snapshot', false], ['snapshot', 'Generation / snapshot', false],
  ['Fs', 'Fs / µs / G / C', true],
  ['topology', 'Model / topology / range / span', false], ['span', 'Model / topology / range / span', false],
  ['getter', 'Getter / fit / stub', false], ['stub', 'Getter / fit / stub', false],
  ['validity', 'Validity / unqualified', false], ['unqualified', 'Validity / unqualified', false],
  ['host test', 'Host test / oracle', false], ['host tests', 'Host test / oracle', false], ['oracle', 'Host test / oracle', false],
  ['SHA', 'SHA / branch', true],
  ['NVM', 'NVM / ABI', true], ['ABI', 'NVM / ABI', true],
];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PATTERNS = ALIASES
  .sort((a, b) => b[0].length - a[0].length) // 先比對較長的寫法，例如 host tests
  .map(([text, key, cs]) => ({ key, re: new RegExp(`(?<![A-Za-z0-9_])${escapeRe(text)}(?![A-Za-z0-9_])`, cs ? 'g' : 'gi') }));

export const entryFor = (key) => glossary.find((g) => g[0] === key);

/** 在一段文字中找出尚未出現過的名詞（每個 key 只取第一次），回傳不重疊、依位置排序的區段。 */
export function findTerms(text, seen = new Set()) {
  const hits = [];
  for (const { key, re } of PATTERNS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) hits.push({ start: m.index, end: m.index + m[0].length, key });
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  let lastEnd = -1;
  for (const h of hits) {
    if (h.start < lastEnd || seen.has(h.key)) continue;
    seen.add(h.key);
    out.push(h);
    lastEnd = h.end;
  }
  return out;
}

const SKIP = '[aria-live], [role="status"], .lab-explanation, a, button, code, pre, kbd, h1, h2, h3, h4, th, label, select, option, textarea, input, output, svg, summary, .formula, .file-tree, .codeblock, .glossary-grid, .viz-controls, .viz-readout, .viz-status, .metric, .tag, .chapter-tags, .pipeline, .milestones, .exercise-options, .exercise-feedback, .source-ref, .acc-slots, .acc-rows, .term, .formula-card .math, .formula-card small';

/** 把 root 內正文的名詞包成可點按鈕。回傳標記數量。 */
export function markTerms(root) {
  const seen = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (!node.nodeValue.trim() || node.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let count = 0;
  for (const node of nodes) {
    const text = node.nodeValue;
    const hits = findTerms(text, seen);
    if (!hits.length) continue;
    const frag = document.createDocumentFragment();
    let pos = 0;
    for (const h of hits) {
      if (h.start > pos) frag.append(text.slice(pos, h.start));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'term';
      b.dataset.term = h.key;
      b.setAttribute('aria-expanded', 'false');
      b.textContent = text.slice(h.start, h.end);
      frag.append(b);
      pos = h.end;
      count++;
    }
    if (pos < text.length) frag.append(text.slice(pos));
    node.replaceWith(frag);
  }
  return count;
}

let pop = null;
let openBtn = null;

export function closeTerm() {
  if (!pop || !openBtn) return;
  pop.hidden = true;
  openBtn.setAttribute('aria-expanded', 'false');
  openBtn.removeAttribute('aria-describedby');
  openBtn = null;
}

function openTerm(btn) {
  const entry = entryFor(btn.dataset.term);
  if (!entry) return;
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'term-pop';
    pop.className = 'term-pop';
    pop.setAttribute('role', 'tooltip');
    pop.hidden = true;
    document.body.append(pop);
  }
  const [abbr, zh, desc] = entry;
  pop.innerHTML = `<small>${abbr}</small><b>${zh}</b><p>${desc}</p><a href="#sources">看全部名詞 →</a>`;
  pop.hidden = false;
  const r = btn.getBoundingClientRect();
  const width = Math.min(320, window.innerWidth - 24);
  pop.style.width = `${width}px`;
  const left = Math.max(12, Math.min(window.innerWidth - width - 12, r.left + r.width / 2 - width / 2));
  const below = r.bottom + 8 + pop.offsetHeight < window.innerHeight || r.top < pop.offsetHeight + 16;
  pop.style.left = `${left + window.scrollX}px`;
  pop.style.top = `${(below ? r.bottom + 8 : r.top - pop.offsetHeight - 8) + window.scrollY}px`;
  btn.setAttribute('aria-expanded', 'true');
  btn.setAttribute('aria-describedby', 'term-pop');
  openBtn = btn;
}

/** 全域只綁一次：點名詞開關、點別處或 Esc 關閉。 */
export function installTermPopover() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('button.term');
    if (btn) {
      const same = btn === openBtn;
      closeTerm();
      if (!same) openTerm(btn);
      return;
    }
    if (!e.target.closest?.('#term-pop')) closeTerm();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openBtn) {
      const btn = openBtn;
      closeTerm();
      btn.focus();
    }
  });
  window.addEventListener('resize', closeTerm);
}
