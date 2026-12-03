export const STAMP_STATIONS = [
  {
    id: 1,
    floor: '任務一',
    location: '觀看主題影片',
    taskTitle: '認識惜食理念（觀看主題影片）',
    stampName: '印章 1：餐盤與餐具外框',
    colorName: '奶油黃',
    colorHex: '#F0AD4E',
    qrParam: '1f',
    description: '觀看 60 秒《每一口都不浪費》宣導短片，認識校園剩食現況與食物銀行運作。',
  },
  {
    id: 2,
    floor: '任務二',
    location: '影片知識隨堂考',
    taskTitle: '惜食知識隨堂考（3 題全對）',
    stampName: '印章 2：綠色環保循環標誌',
    colorName: '有機綠',
    colorHex: '#5B8C5A',
    qrParam: '2f',
    description: '回答剛才影片中的 3 道關鍵問題，全數答對即可解鎖第二層綠色循環印章。',
  },
  {
    id: 3,
    floor: '任務三',
    location: '惜食心得留言',
    taskTitle: '留下你的惜食宣言（心得留言）',
    stampName: '印章 3：餐盤裡的健康青菜',
    colorName: '有機綠',
    colorHex: '#5B8C5A',
    qrParam: '3f',
    description: '寫下觀看影片後的心得或今天打算實踐的惜食行動（至少 5 個字）。',
  },
  {
    id: 4,
    floor: '任務四',
    location: '明信片裝飾匯出',
    taskTitle: '完成最終疊印與明信片裝飾',
    stampName: '印章 4：飽滿新鮮的番茄',
    colorName: '番茄紅',
    colorHex: '#D9534F',
    qrParam: '4f',
    description: '蓋下最後一顆番茄紅印章！自由貼上貼紙裝飾並下載明信片或上傳雲端列印。',
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: '1. 食物銀行成立最主要的核心目標是什麼？',
    options: [
      '將即期或過剩但仍可食用的物資，轉贈給有需要的家庭與弱勢族群',
      '專門收集過期廚餘並進行工業堆肥處理',
      '以高價收購校園餐廳剩餘便當並轉售營利',
    ],
    answerIndex: 0,
  },
  {
    id: 'q2',
    question: '2. 影片中提到在學生餐廳用餐時，哪一個習慣最能有效減少「廚餘浪費」？',
    options: [
      '每次都點雙倍份量，吃不完直接丟進廚餘桶',
      '依個人食量點餐（吃多少、盛多少），並優先夾取不挑食',
      '只喝飲料不吃主食與青菜',
    ],
    answerIndex: 1,
  },
  {
    id: 'q3',
    question: '3. 捐贈物資給食物銀行時，下列哪一項最符合安全與衛生原則？',
    options: [
      '已經開封且發霉的麵包',
      '沒有標示任何成分與日期的自製散裝食品',
      '包裝完整、仍在有效期限內的常溫乾糧或罐頭',
    ],
    answerIndex: 2,
  },
];

export const DECORATION_STICKERS = [
  { id: 's1', emoji: '🌱', label: '綠色生活' },
  { id: 's2', emoji: '🍱', label: '光盤行動' },
  { id: 's3', emoji: '❤️', label: '暖心分享' },
  { id: 's4', emoji: '✨', label: '惜食達人' },
  { id: 's5', emoji: '🍅', label: '在地鮮食' },
  { id: 's6', emoji: '♻️', label: '永續循環' },
];