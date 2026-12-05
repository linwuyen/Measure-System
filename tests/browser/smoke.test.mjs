// 瀏覽器冒煙測試：逐章開啟網站、操作每個互動元件，並確認沒有 JavaScript 錯誤。
// 執行：npm ci && npx playwright install chromium && npm run test:browser
// 已有 Chrome 時可設定 CHROME_PATH 直接使用，例如 CHROME_PATH=/usr/bin/google-chrome。
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const docs = fileURLToPath(new URL('../../docs/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const pages = ['overview', 'start', 'signal', 'calibration', 'power', 'verify', 'roadmap', 'setup', 'sources'];

let server, browser, baseUrl;

before(async () => {
  server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    if (path.startsWith('..')) return res.writeHead(403).end();
    try {
      const body = await readFile(join(docs, path || 'index.html'));
      res.writeHead(200, { 'content-type': types[extname(path || 'index.html')] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/`;
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
});

after(async () => {
  await browser?.close();
  server?.close();
});

async function open(hash, { width = 1280, errors = [] } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  // 外部字型不影響功能；擋掉以免網路狀況造成不穩定。
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.|ERR_FAILED/.test(m.text())) errors.push(m.text());
  });
  await page.goto(baseUrl + hash);
  await page.locator('main h1, main h2').first().waitFor();
  return page;
}

test('every page renders on desktop and mobile without errors', async () => {
  for (const width of [1280, 390]) {
    const errors = [];
    const page = await open('#overview', { width, errors });
    for (const id of pages) {
      await page.goto(`${baseUrl}#${id}`);
      await page.locator('main h1, main h2').first().waitFor();
      assert.equal(await page.locator('.nav-item.active').getAttribute('href'), `#${id}`, `${id} @${width}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 1, `${id} @${width} has horizontal overflow of ${overflow}px`);
    }
    assert.deepEqual(errors, [], `errors @${width}`);
    await page.context().close();
  }
});

test('unknown hashes fall back to the overview', async () => {
  const page = await open('#does-not-exist');
  assert.equal(new URL(page.url()).hash, '#overview');
  await page.context().close();
});

test('signal pipeline buttons switch the detail panel', async () => {
  const page = await open('#signal');
  await page.locator('[data-stage="3"]').click();
  assert.equal(await page.locator('[data-stage="3"]').getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('#pipeline-detail h3').innerText(), /累加與結算/);
  await page.context().close();
});

test('calibration slider uses the correct slope on each side', async () => {
  const page = await open('#calibration');
  for (const [raw, expected] of [['6000', '61.20 V'], ['-4000', '-40.00 V']]) {
    await page.locator('#raw-slider').fill(raw);
    assert.equal(await page.locator('#cal-result').innerText(), expected);
  }
  await page.locator('[data-quiz="cal"][data-correct="true"]').click();
  assert.match(await page.locator('#quiz-cal').innerText(), /答對了/);
  await page.context().close();
});

test('power lab updates P and PF and shows — for a zero denominator', async () => {
  const page = await open('#power');
  await page.locator('[data-phase="60"]').click();
  assert.equal(await page.locator('#m-p').innerText(), '50.00');
  assert.equal(await page.locator('#m-pf').innerText(), '0.500');
  await page.locator('#ipeak').fill('0');
  assert.equal(await page.locator('#m-pf').innerText(), '—');
  await page.context().close();
});

test('diagnostic selector and glossary search respond', async () => {
  const page = await open('#verify');
  await page.locator('#diagnostic').selectOption('units');
  assert.match(await page.locator('#diagnostic-result h3').innerText(), /係數/);
  await page.goto(`${baseUrl}#sources`);
  await page.locator('#glossary-search').fill('RMS');
  assert.match(await page.locator('#glossary-count').innerText(), /找到 \d+ 個相關名詞/);
  await page.locator('#glossary-search').fill('zzzz-not-a-term');
  assert.equal(await page.locator('.empty-search').count(), 1);
  await page.context().close();
});

test('practice grades answers, keeps score across reloads and resets', async () => {
  const page = await open('#power');
  const ex = page.locator('[data-exercise="power-merge-rms"]');
  await ex.locator('input').fill('3');
  await ex.locator('input').press('Enter');
  assert.match(await ex.locator('.exercise-feedback').innerText(), /還不對/);
  await ex.locator('input').fill('3.61');
  await ex.locator('input').press('Enter');
  assert.match(await ex.locator('.exercise-feedback').innerText(), /答對了/);
  assert.equal(await page.locator('.practice-score').innerText(), '已答對 1 / 3');
  await page.reload();
  assert.equal(await page.locator('.practice-score').innerText(), '已答對 1 / 3');
  await page.locator('#reset-progress').click();
  assert.equal(await page.locator('.practice-score').innerText(), '已答對 0 / 3');
  await page.context().close();
});

test('reading progress persists and appears in the sidebar', async () => {
  const page = await open('#signal');
  await page.locator('[data-complete="signal"]').click();
  assert.equal(await page.locator('#progress-count').innerText(), '1 / 6');
  await page.reload();
  assert.equal(await page.locator('#progress-count').innerText(), '1 / 6');
  assert.equal(await page.locator('.nav-item[href="#signal"] .check').count(), 1);
  await page.context().close();
});

test('section deep links scroll to the heading and keep page state', async () => {
  const page = await open('#power');
  const section = await page.locator('[data-section]').nth(2).getAttribute('data-section');
  await page.goto(`${baseUrl}#power/${encodeURIComponent(section)}`);
  await page.reload();
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.section), section);
  await page.waitForFunction(() => window.scrollY > 200); // 網站使用平滑捲動
  await page.locator('#vpeak').fill('200');
  const first = await page.locator('[data-section]').first().getAttribute('data-section');
  await page.evaluate((s) => { location.hash = `#power/${encodeURIComponent(s)}`; }, first);
  await page.waitForFunction((s) => document.activeElement?.dataset.section === s, first);
  assert.equal(await page.locator('#vpeak').inputValue(), '200', 'same-chapter jump must not re-render');
  await page.context().close();
});

test('every in-page link points to an existing chapter and section', async () => {
  const page = await open('#overview');
  const hrefs = new Set();
  for (const id of pages) {
    await page.goto(`${baseUrl}#${id}`);
    await page.locator('main h1, main h2').first().waitFor();
    for (const h of await page.$$eval('main a[href^="#"]:not(.heading-anchor)', (as) => as.map((a) => a.getAttribute('href')))) hrefs.add(h);
  }
  for (const href of hrefs) {
    await page.goto(baseUrl + href);
    await page.reload();
    const [chapter, section] = href.slice(1).split('/');
    assert.equal(await page.locator('.nav-item.active').getAttribute('href'), `#${chapter}`, href);
    if (section) {
      assert.equal(await page.evaluate(() => document.activeElement?.dataset.section), decodeURIComponent(section), href);
    }
  }
  await page.context().close();
});

test('mobile menu opens and closes with Escape', async () => {
  const page = await open('#overview', { width: 390 });
  await page.locator('#menu-toggle').click();
  assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#menu-toggle').getAttribute('aria-expanded'), 'false');
  await page.context().close();
});
