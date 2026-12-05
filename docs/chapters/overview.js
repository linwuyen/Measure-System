// 首頁：學習路線與專案一句話介紹。
import { tracks } from '../lib/chapters.js?v=8acf5f05df';
import { link, head, waveSvg, chapters } from '../lib/ui.js?v=8acf5f05df';

const byId = (id) => chapters.find((c) => c.id === id);

function trackCard(track) {
  const steps = track.steps.map(byId);
  const minutes = steps.reduce((sum, c) => sum + (Number(/\d+/.exec(c.time ?? '')?.[0]) || 0), 0);
  return `<section class="track-card track-${track.id}">
<div class="card-top"><span class="track-badge">${track.badge}</span>${minutes ? `<span>閱讀約 ${minutes} 分鐘${track.timeNote ?? ''}</span>` : ''}</div>
<h3>${track.title}</h3>
<p>${track.desc}</p>
<ol class="track-steps">${steps.map((c) => `<li><a href="#${c.id}"><span class="card-no">${c.n}</span>${c.title}</a></li>`).join('')}</ol>
<a class="inline-link" href="#${steps[0].id}">從「${steps[0].title}」開始 →</a></section>`;
}

export function render(){return `
<section class="hero">
<div>
<div class="eyebrow">A PRACTICAL GUIDE TO MEASUREMENT</div>
<h1>從看不懂，<br>到<span style="color:#3d806c">知道怎麼驗證。</span></h1>
<p>一套量測系統，就是把電路裡的訊號，<br>一步步變成可信的數字。從第一筆資料開始，<br>一起讀懂 ASR5K 的電壓、電流與功率。</p>
<div class="hero-actions"><a class="button" href="#signal">從概念線開始 <span>→</span></a><a class="inline-link" href="#start">直接動手：第一章 <span>↗</span></a></div>
<div class="hero-meta"><span>零基礎也能跟上</span><span>6 個實作導向章節</span><span>繁體中文</span></div></div>
<div class="scope-art">
<div class="scope-head"><span class="scope-label">SIGNAL → INSIGHT</span><span>01 / WAVEFORM</span></div>${waveSvg(35,true)}<div class="scope-legend"><span><i class="legend-line"></i>電壓 v(t)</span><span><i class="legend-line orange"></i>電流 i(t)</span><span>時間 →</span></div>
<div class="scope-stats">
<div><small>ACQUIRE</small><strong>取樣</strong></div>
<div><small>CALIBRATE</small><strong>校正</strong></div>
<div><small>VERIFY</small><strong>驗證</strong></div></div>
<div class="scope-note">教學波形 · 各自正規化 · 非設備即時數據</div></div></section>
<div class="status-banner"><span class="status-symbol">i</span>
<div><strong>先知道我們站在哪裡。</strong> Measure-System 收錄這份教學網站；內容根據 ASR5K 交接資料編寫。現有程式、設計提案與待驗證項目會分開標示。<a href="#sources">查看來源</a></div></div>
<div class="section-heading">
<h2>選一條學習路線</h2>
<p>先建立直覺，再動手驗證。每次只弄懂一件事。</p></div>
<div class="track-grid">${tracks.map(trackCard).join('')}</div>
<div class="section-heading">
<h2>全部章節</h2>
<p>也可以依編號從第一章讀到第六章。</p></div>
<div class="learning-grid">${chapters.slice(1,7).map(x=>`<a href="#${x.id}" class="lesson-card">
<div class="card-top"><span class="card-no">${x.n}</span><span>${x.time}</span></div>
<h3>${x.title}</h3>
<p>${x.desc}</p><span class="card-arrow" aria-hidden="true">↗</span></a>`).join('')}</div>
<div class="roadmap-strip"><span class="mini-symbol" aria-hidden="true">⌁</span>
<div>
<h3>先把資料算對，再證明硬體量得準。</h3>
<p>電腦上的測試、晶片編譯、板上速度與實際精度，是四種不同的證據。</p></div><a href="#verify" class="inline-link">了解驗證層次 →</a></div>
<div class="section-heading">
<h2>用一句話認識這個專案</h2></div>
<p class="muted">ASR5K 的量測部分，像一位做事很仔細的翻譯：先接收電路傳來的 ADC 數字，確認沒有缺漏，再用校正係數換成 V 和 A，最後計算有效值與功率。這份教材帶你學會閱讀與驗證這條路徑。</p>`;}
