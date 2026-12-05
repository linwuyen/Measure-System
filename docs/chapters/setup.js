// 附錄：工具安裝與測試環境檢查。從第一章移出，讓概念學習不被安裝卡住。
import { base, link, code, head, tag } from '../lib/ui.js?v=a54421e292';
import { firstTestPreparation } from '../first-test-guide.js?v=a54421e292';
import { windowsCompilerSetup } from '../measurement-examples.js?v=a54421e292';

export function render(){return head('附錄','準備工具，一次弄好。','第一章的測試需要 Git、Python 和 C 編譯器。這裡集中說明安裝與檢查；只讀第 2–4 章的概念內容時，可以先略過。',tag('操作入門')+tag('安裝時間依網路與電腦而定','demo'))+`
<div class="callout"><strong>什麼時候需要這一頁？</strong><br>第一章的版本檢查顯示「找不到命令」，或測試出現 <code>requires C compiler</code>、<code>CalledProcessError</code> 時。完成後回到 <a href="#start">第一章</a> 繼續。</div>
<div class="step-list">
<section class="work-step">
<h3>開啟命令視窗，確認 Git 與 Python</h3>
<p>「終端機」是輸入文字命令的視窗。Windows 可使用 PowerShell；Git 用來辨識版本；Python 負責執行專案提供的測試腳本。第一個量測核心測試還會編譯 C 程式；取得韌體後，下方會帶你檢查編譯器與路徑。</p>
<p><b>先開啟命令視窗：</b>按 Windows 鍵，搜尋「PowerShell」並開啟。下方標示 PowerShell 的命令才貼到這個視窗；先逐行輸入，按 Enter 後看結果。標示「預期畫面」或「C 原始碼節錄」的區塊是閱讀資料。</p>${code('git --version\npython --version','PowerShell · 任意資料夾')}<div class="result-note"><b>你要看到：</b>兩個工具各自回覆版本號。若顯示「找不到命令」，先處理下方的工具準備；這是環境問題，還不是量測公式錯誤。</div>
<details>
<summary>還沒安裝 Git／Python，或 python 命令不能用？</summary>
<p>Git 請從 ${link('https://git-scm.com/install/windows','Git for Windows 官方安裝頁')} 取得；Python 請依 ${link('https://docs.python.org/3/using/windows.html','Python 官方 Windows 安裝指南')} 設定。若專案已有指定版本，依專案要求安裝。安裝完成後重開 PowerShell，再查一次版本。</p>
<p>若 <code>python --version</code> 失敗，但 <code>py -3 --version</code> 能顯示 Python 3 版本，後文每一條 <code>python …</code> 都可一致改成 <code>py -3 …</code>。兩者都不能用時，先依官方疑難排解修正，暫時不要繼續跑測試。</p>
<p>PATH 是搜尋工具的資料夾清單。CCS 是之後產生設備晶片程式的開發工具，不能取代這裡的 Python 與 Host C 編譯器。</p></details>
<p class="tiny" style="margin-top:12px">C28 / CCS 工具鏈留到目標晶片建置階段；純閱讀不需要先裝齊全部工具。</p></section>
${firstTestPreparation({code,link,base,compilerSetup:windowsCompilerSetup({code,link})})}</div>
<div class="chapter-bottom"><a href="#start" class="button">回到第一章：跑第一個測試 <span>→</span></a></div>`;}
