// 章節目錄：導覽、進度與「下一章」按鈕共用。
export const chapters = [
  { id: 'overview', n: '⌂', title: '認識量測系統' },
  { id: 'start', n: '01', title: '開始你的第一步', desc: '準備測試工具，用 8 筆資料算出第一個結果。', time: '約 20 分鐘' },
  { id: 'signal', n: '02', title: '跟著一筆資料走', desc: '從 ADC 到畫面，看懂資料如何流動。', time: '約 8 分鐘' },
  { id: 'calibration', n: '03', title: '讓數字有真實單位', desc: '讀懂校正，實算三筆資料的補償與時間對齊。', time: '約 15 分鐘' },
  { id: 'power', n: '04', title: '親手理解功率', desc: '拖動波形，觀察 RMS、P 與 PF 的變化。', time: '約 8 分鐘' },
  { id: 'verify', n: '05', title: '一步步驗證結果', desc: '執行測試、保存證據，練習排查問題。', time: '約 12 分鐘' },
  { id: 'roadmap', n: '06', title: '排好開發順序', desc: '拆成小步驟，照校正驗收單確認交付物。', time: '約 10 分鐘' },
  { id: 'sources', n: '↗', title: '名詞與資料來源' },
];

export const lessonIds = chapters.slice(1, 7).map((x) => x.id);

export const chapterTitle = (id) => chapters.find((x) => x.id === id)?.title ?? '';
