// 第六章：開發順序與驗收。
import { ref, code, head, tag, bottom, check } from '../lib/ui.js?v=3bbca0cd3c';
import { practice } from '../lib/practice.js?v=3bbca0cd3c';
import { phaseACriteria } from '../measurement-examples.js?v=3bbca0cd3c';

export function render(){return head('06','一次只完成一個可驗證的小步驟。','真正的開發順序，是先讓資料與公式站得住腳，再接排程、介面與硬體。這是根據交接整理的建議路線，並非完成進度表。',tag('建議開發順序','proposal')+tag('完成狀態須由新證據決定','verify'))+`
<div class="milestones">${[['A','係數身份'],['B','逐筆校正'],['C','功率統計'],['D','連續吞吐'],['E','一致發布'],['F','目標建置'],['G','板上精度']].map(([a,b])=>`<div class="milestone"><b>${a}</b><span>${b}</span></div>`).join('')}</div>
<div class="table-wrap">
<table>
<thead>
<tr><th>階段</th><th>你要交付什麼</th><th>怎樣才可進下一關</th></tr></thead>
<tbody>
<tr><td><b>A · 校正資料</b></td><td>單位、三點資料、係數驗證、獨立 generation</td><td>三點重建、無效輸入拒絕、fit 可辨識、失敗回退與完整安裝；fit / runtime / lifecycle / startup 測試通過</td></tr>
<tr><td><b>B · sample adapter</b></td><td>逐點正負段校正、中心差分、支路補償與失效</td><td>三點、n−1 配對、缺樣、換代、飽和情境有獨立參考</td></tr>
<tr><td><b>C · physical core</b></td><td>物理 V/I 的 moments、RMS、P、S、PF、peak</td><td>DC、AC、負 P、大 DC 小 AC、非整週期、不同幅度窗</td></tr>
<tr><td><b>D · 排程</b></td><td>active 持續接收、closed 有限步驟結算、超載失效</td><td>producer 不停的模型；測 backlog、最大 gap 和 cache 交錯</td></tr>
<tr><td><b>E · 發布</b></td><td>數值、有效性與結果身份的一致交接</td><td>MSB/LSB、換代、跨窗讀取測試；新協定先明訂</td></tr>
<tr><td><b>F · 目標成本</b></td><td>C28 build、生成碼、記憶體與 timing 記錄</td><td>有指定產物與實測成本；含通訊負載的最壞服務間隔</td></tr>
<tr><td><b>G · 真實精度</b></td><td>獨立參考校正、檔位／頻率／負載掃描</td><td>對照產品精度規格與原始量測記錄，不用猜測係數</td></tr></tbody></table></div>
<div class="split">
<div class="panel">
<h3>第一張開發工作卡</h3>
<p><b>任務：</b>把校正資料的單位、身份與有效性定義清楚。</p>
<ul>
<li>列出 raw count、V、A 與每段 gain 的單位。</li>
<li>列出 model / topology / range / span 對應。</li>
<li>定義係數不合法、缺失與換代的行為。</li>
<li>確認量測 generation 與 DDS / OutputAllowed 的界線。</li>
<li>先寫可核對的 host 案例，再接正式 C。</li></ul>
<div class="result-note">新檔名 <code>measurement_calibration.h/.c</code> 是提案；先檢查當前 repo 是否已有等效 owner。</div></div>
<div class="panel">
<h3>哪些資訊要向硬體／產品端確認？</h3>
<ul>
<li>電流感測器到底量到哪一段電流？</li>
<li>每個檔位的極性、span、感測節點相同嗎？</li>
<li>過量程、飽和與切檔穩定怎麼判定？</li>
<li>要求的頻帶、準確度與低訊號門檻是多少？</li>
<li>校正參考與治具的誤差如何界定？</li>
<li>NVM 實際裝置與儲存 owner 是誰？</li></ul>
<p>這些未知不妨礙先做純軟體模型，但會限制你可以對外宣稱的準確度。</p></div></div>
${phaseACriteria({code})}
<div class="panel">
<h3>先把「現況」和「下一步」寫在不同欄</h3>
<div class="table-wrap">
<table>
<thead>
<tr><th>項目</th><th>基準現況</th><th>交接建議</th></tr></thead>
<tbody>
<tr><td>逐點物理轉換</td><td>尚未接入完整 ADC 三點與 G/C</td><td>新 sample adapter</td></tr>
<tr><td>CPU / CLA</td><td>CPU1 foreground 為量測 runtime；CLA task 主要 heartbeat</td><td>先量完整算法成本，再決定最終分工</td></tr>
<tr><td>窗口</td><td>2048 固定筆數；四窗逐指標平均</td><td>首版固定窗、合併 moments；整週期窗後續審核</td></tr>
<tr><td>結果發布</td><td>SPIB 與單值半字 latch</td><td>結果 generation 或整批 snapshot；地址待定</td></tr>
<tr><td>係數耐久保存</td><td>不能由本交接認定已完成</td><td>先 RAM，另確認 NVM 後端與掉電恢復</td></tr></tbody></table></div></div>
${practice('roadmap')}
<div class="panel">
<h3>你已經能帶著問題讀專案了</h3>
<ul class="checklist">${check('end-flow','我能說出一筆資料經過哪些站。')}${check('end-units','我知道 raw count 與物理 V/A 的差別。')}${check('end-accuracy','我能區分 host PASS、build PASS、timing 與精度。')}${check('end-next','我能寫出下一個小任務及它需要的證據。')}</ul></div>${ref('§7–§11；implementation plan 分階段提案')}${bottom('roadmap','sources')}`;}
