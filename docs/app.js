// 路由、導覽與全域互動。各章內容與章內互動在 chapters/*.js。
import { chapters, lessonIds, chapterTitle } from './lib/chapters.js';
import { completed, checklistState, persistProgress, persistChecklist, resetAll } from './lib/state.js';
import { completeLabel, toast } from './lib/ui.js';
import * as overview from './chapters/overview.js';
import * as start from './chapters/start.js';
import * as signal from './chapters/signal.js';
import * as calibration from './chapters/calibration.js';
import * as power from './chapters/power.js';
import * as verify from './chapters/verify.js';
import * as roadmap from './chapters/roadmap.js';
import * as sources from './chapters/sources.js';

const pages = { overview, start, signal, calibration, power, verify, roadmap, sources };
const main = document.querySelector('#main');
const sidebar = document.querySelector('#sidebar');
const menuToggle = document.querySelector('#menu-toggle');

function closeMenu() {
  sidebar.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

function renderNav(id) {
  document.querySelector('#chapter-nav').innerHTML = chapters.map((c) =>
    `<a href="#${c.id}" class="nav-item ${c.id === id ? 'active' : ''}" ${c.id === id ? 'aria-current="page"' : ''}><span class="nav-num">${c.n}</span><span>${c.title}</span>${completed.has(c.id) ? '<span class="check" aria-label="已讀懂">✓</span>' : ''}</a>`
  ).join('');
  const total = lessonIds.length;
  document.querySelector('#progress-count').textContent = `${completed.size} / ${total}`;
  document.querySelector('#progress-bar').style.width = `${completed.size / total * 100}%`;
}

async function copyText(button) {
  const codeEl = button.parentElement.querySelector('code');
  try {
    await navigator.clipboard.writeText(codeEl.textContent);
    toast('已複製內容，請依區塊標示使用');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(codeEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    toast('已選取內容，請按 Ctrl+C 或長按複製');
  }
}

function bindCommon(id) {
  main.querySelectorAll('.copy-button').forEach((b) => b.addEventListener('click', () => copyText(b)));
  main.querySelectorAll('[data-complete]').forEach((b) => b.addEventListener('click', () => {
    const c = b.dataset.complete;
    if (completed.has(c)) completed.delete(c);
    else completed.add(c);
    const saved = persistProgress();
    renderNav(id);
    b.classList.toggle('done', completed.has(c));
    b.innerHTML = completeLabel(c);
    toast(saved ? '已更新你的學習進度' : '進度暫存於本次頁面，瀏覽器未允許儲存');
  }));
  main.querySelectorAll('[data-check]').forEach((b) => b.addEventListener('change', () => {
    checklistState[b.dataset.check] = b.checked;
    if (!persistChecklist()) toast('瀏覽器未允許儲存，這次閱讀仍可勾選');
  }));
}

function route(initial = false) {
  let id = location.hash.slice(1) || 'overview';
  if (!Object.hasOwn(pages, id)) {
    id = 'overview';
    history.replaceState(null, '', '#overview');
  }
  const page = pages[id];
  main.innerHTML = page.render();
  document.querySelector('#breadcrumb-title').textContent = chapterTitle(id);
  document.title = `${chapterTitle(id)}｜Measure System`;
  closeMenu();
  renderNav(id);
  bindCommon(id);
  page.bind?.(main);
  if (!initial) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.focus({ preventScroll: true });
  }
}

menuToggle.addEventListener('click', () => {
  const open = sidebar.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMenu();
    menuToggle.focus();
  }
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('#sidebar') && !e.target.closest('#menu-toggle')) closeMenu();
});
document.querySelector('#reset-progress').addEventListener('click', () => {
  resetAll();
  route(true);
  toast('已重設學習進度與勾選');
});
document.querySelector('.skip-link').addEventListener('click', (e) => {
  e.preventDefault();
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start' });
});
window.addEventListener('hashchange', () => route());
route(true);
