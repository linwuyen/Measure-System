// 章節目錄：導覽、進度與「下一章」按鈕共用。
export const chapters = [
  { id: 'overview', n: '⌂', title: '認識量測系統' },
  { id: 'start', n: '01', title: '開始你的第一步', desc: '確認版本、跑第一個測試，用 8 筆資料算出結果。', time: '約 15 分鐘，不含安裝' },
  { id: 'signal', n: '02', title: '跟著一筆資料走', desc: '從 ADC 到畫面，看懂資料如何流動。', time: '約 8 分鐘' },
  { id: 'calibration', n: '03', title: '讓數字有真實單位', desc: '讀懂校正，實算三筆資料的補償與時間對齊。', time: '約 15 分鐘' },
  { id: 'power', n: '04', title: '親手理解功率', desc: '拖動波形，觀察 RMS、P 與 PF 的變化。', time: '約 8 分鐘' },
  { id: 'verify', n: '05', title: '一步步驗證結果', desc: '執行測試、保存證據，練習排查問題。', time: '約 12 分鐘' },
  { id: 'roadmap', n: '06', title: '排好開發順序', desc: '拆成小步驟，照校正驗收單確認交付物。', time: '約 10 分鐘' },
  { id: 'formulas', n: '∑', title: '公式速查' },
  { id: 'setup', n: 'A', title: '附錄：準備工具' },
  { id: 'sources', n: '↗', title: '名詞與資料來源' },
];

export const lessonIds = chapters.slice(1, 7).map((x) => x.id);

export const chapterTitle = (id) => chapters.find((x) => x.id === id)?.title ?? '';

// 兩條學習路線：先建立直覺，再動手驗證。
export const tracks = [
  {
    id: 'concept',
    title: '概念線',
    badge: '不用安裝任何東西',
    desc: '先看懂資料怎麼流、數字怎麼校正、功率怎麼算。適合第一次接觸，或只需要讀懂結果的人。',
    steps: ['signal', 'calibration', 'power'],
  },
  {
    id: 'hands-on',
    title: '動手線',
    badge: '需要韌體存取權與工具',
    desc: '取得韌體、跑測試、保存證據，再排出開發順序。建議走完概念線再開始。',
    steps: ['setup', 'start', 'verify', 'roadmap'],
    timeNote: '，不含安裝',
  },
];
