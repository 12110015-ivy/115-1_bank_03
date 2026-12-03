import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const CAMPAIGN_ID = 'foodbank_week1';

// ===== 活動靜態資料 =====
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: '(1) 台灣全民食物銀行協會的核心願景是什麼？',
    options: [
      'A. 增加食品生產，促進經濟發展',
      'B. 資源不浪費，台灣無飢餓',
      'C. 提供低價食品，促進市場消費',
      'D. 推廣進口食品，豐富飲食文化',
    ],
    answerIndex: 1,
  },
  {
    id: 2,
    question: '(2) 食物銀行收到捐贈物資後，通常會透過什麼方式將物資送到真正有需要的人手中？',
    options: [
      'A. 直接在網路上公開拍賣',
      'B. 將所有物資集中提供給單一機構',
      'C. 不經分類直接平均分配',
      'D. 經過食品安全檢核、需求媒合及物流配送',
    ],
    answerIndex: 3,
  },
  {
    id: 3,
    question: '(3) 以下哪一項屬於台灣全民食物銀行協會的三大行動主軸之一？',
    options: [
      'A. 偏鄉營養支持與飲食教育',
      'B. 國際觀光旅遊推廣',
      'C. 食品品牌商業行銷',
      'D. 大型商場營運管理',
    ],
    answerIndex: 0,
  },
];

// ===== 預載活動圖片（1.jpg ~ 5.jpg） =====
const STAMP_IMAGES = {
  1: new Image(),
  2: new Image(),
  3: new Image(),
  4: new Image(),
  5: new Image(),
};
Object.entries(STAMP_IMAGES).forEach(([key, img]) => {
  img.onload = () => {
    if (typeof drawPostcard === 'function' && postcardCanvas) {
      drawPostcard();
    }
  };
  img.src = `assets/${key}.jpg`;
});

const STICKERS = [
  { id: 's1', emoji: '🌱', label: '綠色生活', x: 110, y: 120 },
  { id: 's2', emoji: '🍱', label: '光盤行動', x: 785, y: 125 },
  { id: 's3', emoji: '❤️', label: '暖心分享', x: 115, y: 470 },
  { id: 's4', emoji: '✨', label: '惜食達人', x: 780, y: 465 },
  { id: 's5', emoji: '🍅', label: '在地鮮食', x: 205, y: 110 },
  { id: 's6', emoji: '♻️', label: '永續循環', x: 695, y: 475 },
];

const VIDEO_CAPTIONS = [
  '在台灣，每年仍有大量可食用食材被浪費，而許多家庭卻需要食物援助。',
  '食物銀行串聯校園與社區，將完好但過剩的食材安全地分享給需要的人。',
  '從日常用餐做起：吃多少點多少、不挑食不剩飯，每一口都是對地球的溫柔。',
  '感謝觀看！現在點擊下方「完成觀看」按鈕，即可解鎖第 1 層協會標誌圖示！',
];

// ===== 狀態管理 =====
let currentUser = null;
let isAuthorizedMember = false;
let unsubscribeFeedbacks = null;
let videoTimer = null;
let videoSeconds = 0;
const VIDEO_DURATION = 15;

function getDefaultProgress() {
  return {
    email: '',
    displayName: '',
    unlockedStamps: [],
    stampTimestamps: {},
    quizRecord: { answers: {}, isPassed: false },
    postcardDecor: { stickerIds: [], customText: '', showWatermark: true },
  };
}

let userProgress = getDefaultProgress();
let feedbacks = [];

// ===== DOM 參照 =====
const accountStatusText = document.getElementById('accountStatusText');
const googleLoginBtn = document.getElementById('googleLoginBtn');
const logoutBtn = document.getElementById('logoutBtn');

const authGate = document.getElementById('authGate');
const authGateTitle = document.getElementById('authGateTitle');
const authGateMessage = document.getElementById('authGateMessage');
const authGateLoginBtn = document.getElementById('authGateLoginBtn');
const floorNav = document.getElementById('floorNav');
const mainLayout = document.getElementById('mainLayout');

const progressCountText = document.getElementById('progressCountText');
const progressBarTrack = document.getElementById('progressBarTrack');
const progressFill = document.getElementById('progressFill');
const postcardBadge = document.getElementById('postcardBadge');

const floorTabs = document.querySelectorAll('.floor-tab');
const floorPanels = {
  1: document.getElementById('panel-floor-1'),
  2: document.getElementById('panel-floor-2'),
  3: document.getElementById('panel-floor-3'),
  4: document.getElementById('panel-floor-4'),
};

// 任務 1 DOM
const floor1AccountHint = document.getElementById('floor1AccountHint');
const toggleVideoBtn = document.getElementById('toggleVideoBtn');
const videoProgressFill = document.getElementById('videoProgressFill');
const videoTimeText = document.getElementById('videoTimeText');
const videoCaption = document.getElementById('videoCaption');
const completeFloor1Btn = document.getElementById('completeFloor1Btn');
const floor1Message = document.getElementById('floor1Message');

// 任務 2 DOM
const lockNotice2 = document.getElementById('lockNotice2');
const quizForm = document.getElementById('quizForm');
const quizQuestionsContainer = document.getElementById('quizQuestionsContainer');
const submitQuizBtn = document.getElementById('submitQuizBtn');
const floor2Message = document.getElementById('floor2Message');

// 任務 3 DOM
const lockNotice3 = document.getElementById('lockNotice3');
const feedbackForm = document.getElementById('feedbackForm');
const feedbackInput = document.getElementById('feedbackInput');
const feedbackCharCount = document.getElementById('feedbackCharCount');
const submitFeedbackBtn = document.getElementById('submitFeedbackBtn');
const floor3Message = document.getElementById('floor3Message');
const feedbackList = document.getElementById('feedbackList');

// 任務 4 DOM
const lockNotice4 = document.getElementById('lockNotice4');
const claimStamp4Btn = document.getElementById('claimStamp4Btn');
const floor4StampMessage = document.getElementById('floor4StampMessage');
const stickerGrid = document.getElementById('stickerGrid');
const customPhraseInput = document.getElementById('customPhraseInput');
const watermarkToggle = document.getElementById('watermarkToggle');
const downloadPngBtn = document.getElementById('downloadPngBtn');
const floor4ExportMessage = document.getElementById('floor4ExportMessage');

const postcardCanvas = document.getElementById('postcardCanvas');
const resetProgressBtn = document.getElementById('resetProgressBtn');

// ===== Firebase 初始化 =====
const isConfigReady = Boolean(
  firebaseConfig &&
    firebaseConfig.apiKey &&
    firebaseConfig.apiKey !== 'YOUR_API_KEY' &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId !== 'YOUR_PROJECT_ID'
);

let auth = null;
let db = null;
let googleProvider = null;

if (isConfigReady) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} else {
  authGateTitle.textContent = '尚未設定 Firebase 連線資訊';
  authGateMessage.textContent =
    '請先於 firebase-config.js 填入您的 Firebase 專案設定（apiKey、projectId 等），並於 Firebase Console 啟用 Google 登入與 Firestore。';
  googleLoginBtn.disabled = true;
  authGateLoginBtn.disabled = true;
}

// ===== Firestore 操作 =====
function getProgressDocRef(email) {
  return doc(db, 'campaigns', CAMPAIGN_ID, 'progress', email.toLowerCase());
}

async function saveProgressToFirestore() {
  if (!db || !currentUser || !isAuthorizedMember) return;
  const emailLower = currentUser.email.toLowerCase();
  await setDoc(
    getProgressDocRef(emailLower),
    {
      ...userProgress,
      email: emailLower,
      displayName: currentUser.displayName || emailLower,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

async function checkMembershipAndLoad(user) {
  const emailLower = (user.email || '').toLowerCase();
  const campaignRef = doc(db, 'campaigns', CAMPAIGN_ID);
  const campaignSnap = await getDoc(campaignRef);

  if (!campaignSnap.exists()) {
    return false;
  }

  const data = campaignSnap.data();
  const members = Array.isArray(data.memberEmails)
    ? data.memberEmails.map((m) => String(m).trim().toLowerCase())
    : [];

  if (!members.includes(emailLower)) {
    return false;
  }

  const progressSnap = await getDoc(getProgressDocRef(emailLower));
  if (progressSnap.exists()) {
    const p = progressSnap.data();
    userProgress = {
      ...getDefaultProgress(),
      ...p,
      unlockedStamps: Array.isArray(p.unlockedStamps) ? p.unlockedStamps : [],
      stampTimestamps: p.stampTimestamps || {},
      quizRecord: p.quizRecord || { answers: {}, isPassed: false },
      postcardDecor: p.postcardDecor || { stickerIds: [], customText: '', showWatermark: true },
    };
  } else {
    userProgress = {
      ...getDefaultProgress(),
      email: emailLower,
      displayName: user.displayName || emailLower,
    };
    await saveProgressToFirestore();
  }

  if (unsubscribeFeedbacks) {
    unsubscribeFeedbacks();
  }
  const fbQuery = query(
    collection(db, 'campaigns', CAMPAIGN_ID, 'feedbacks'),
    orderBy('createdAt', 'desc')
  );
  unsubscribeFeedbacks = onSnapshot(fbQuery, (snapshot) => {
    feedbacks = snapshot.docs.map((d) => d.data());
    renderFeedbackList();
  });

  return true;
}

// ===== 工具函式 =====
function hasStamp(num) {
  return Array.isArray(userProgress.unlockedStamps) && userProgress.unlockedStamps.includes(num);
}

async function unlockStamp(num) {
  if (!hasStamp(num)) {
    userProgress.unlockedStamps = [...userProgress.unlockedStamps, num].sort((a, b) => a - b);
    userProgress.stampTimestamps[String(num)] = new Date().toISOString();
    await saveProgressToFirestore();
  }
}

function setStatusMessage(el, text, type = '') {
  el.textContent = text;
  el.className = 'feedback-msg';
  if (type) el.classList.add(type);
}

function formatTime(sec) {
  const s = String(Math.floor(sec)).padStart(2, '0');
  return `00:${s}`;
}

// ===== UI 渲染 =====
function renderAccessGate(state, email = '') {
  if (state === 'authorized') {
    authGate.classList.add('hidden');
    floorNav.classList.remove('hidden');
    mainLayout.classList.remove('hidden');
    resetProgressBtn.classList.remove('hidden');
    return;
  }

  floorNav.classList.add('hidden');
  mainLayout.classList.add('hidden');
  resetProgressBtn.classList.add('hidden');
  authGate.classList.remove('hidden');

  if (state === 'denied') {
    authGateTitle.textContent = '無權限檢視活動內容';
    authGateMessage.textContent = `您的 Gmail（${email}）目前不在 memberEmails 授權名單中，因此無法查看或參與此活動。`;
    authGateLoginBtn.textContent = '切換其他 Google 帳號';
  } else {
    authGateTitle.textContent = '請先使用 Google 帳號登入';
    authGateMessage.textContent = '本活動僅限已加入 memberEmails 白名單的成員檢視與參與，請使用您的 Gmail 登入驗證。';
    authGateLoginBtn.textContent = '使用 Google 登入';
  }
}

function renderHeaderAndProgress() {
  const count = userProgress.unlockedStamps.length;
  progressCountText.textContent = `${count} / 4 枚印章`;
  progressBarTrack.setAttribute('aria-valuenow', String(count));
  progressFill.style.width = `${(count / 4) * 100}%`;
  postcardBadge.textContent = count === 4 ? '已完成完整疊印 (4/4)' : `收集進度 ${count}/4`;

  if (currentUser) {
    accountStatusText.textContent = `已登入：${currentUser.email}`;
    googleLoginBtn.classList.add('hidden');
    logoutBtn.classList.remove('hidden');
    floor1AccountHint.textContent = `已驗證成員 Gmail：${currentUser.email}`;
  } else {
    accountStatusText.textContent = '尚未登入 Google 帳號';
    googleLoginBtn.classList.remove('hidden');
    logoutBtn.classList.add('hidden');
    floor1AccountHint.textContent = '請先登入 Google 帳號。';
  }

  document.querySelectorAll('.stamp-dot').forEach((dot) => {
    const id = Number(dot.dataset.dot);
    dot.classList.toggle('unlocked', hasStamp(id));
  });

  document.querySelectorAll('.legend-item').forEach((item) => {
    const id = Number(item.dataset.legend);
    item.classList.toggle('unlocked', hasStamp(id));
  });
}

function switchFloor(floorNum) {
  floorTabs.forEach((tab) => {
    const isTarget = Number(tab.dataset.floor) === floorNum;
    tab.classList.toggle('active', isTarget);
    tab.setAttribute('aria-selected', String(isTarget));
  });

  Object.entries(floorPanels).forEach(([num, panel]) => {
    panel.classList.toggle('hidden', Number(num) !== floorNum);
  });

  const url = new URL(window.location.href);
  url.searchParams.set('task', String(floorNum));
  window.history.replaceState({}, '', url);

  renderFloorLocks();
}

function renderFloorLocks() {
  const has1 = hasStamp(1);
  const has2 = hasStamp(2);
  const has3 = hasStamp(3);
  const has4 = hasStamp(4);

  lockNotice2.classList.toggle('hidden', has1);
  submitQuizBtn.disabled = !has1;

  lockNotice3.classList.toggle('hidden', has2);
  submitFeedbackBtn.disabled = !has2;

  lockNotice4.classList.toggle('hidden', has3);
  claimStamp4Btn.disabled = !has3 || has4;
  claimStamp4Btn.textContent = has4
    ? '已解鎖第 4 層完整圖案 (4/4)'
    : '蓋下第 4 枚印章（完成 4/4 疊印）';
}

// ===== 任務 2 隨堂考渲染（不使用 innerHTML） =====
function renderQuizQuestions(wrongQuestionIds = []) {
  quizQuestionsContainer.replaceChildren();
  const savedAnswers = userProgress.quizRecord?.answers || {};
  const isPassed = Boolean(userProgress.quizRecord?.isPassed);

  QUIZ_QUESTIONS.forEach((q) => {
    const card = document.createElement('div');
    card.className = 'quiz-question';
    if (wrongQuestionIds.includes(q.id)) {
      card.classList.add('wrong');
    } else if (isPassed) {
      card.classList.add('correct');
    }

    const title = document.createElement('p');
    title.className = 'quiz-title';
    title.textContent = q.question;
    card.appendChild(title);

    q.options.forEach((optText, idx) => {
      const label = document.createElement('label');
      label.className = 'quiz-option';

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `quiz_q_${q.id}`;
      radio.value = String(idx);
      if (savedAnswers[String(q.id)] === idx) {
        radio.checked = true;
      }

      const span = document.createElement('span');
      span.textContent = optText;

      label.appendChild(radio);
      label.appendChild(span);
      card.appendChild(label);
    });

    quizQuestionsContainer.appendChild(card);
  });
}

// ===== 任務 3 心得列表渲染（嚴禁 innerHTML） =====
function renderFeedbackList() {
  feedbackList.replaceChildren();

  if (!feedbacks.length) {
    const empty = document.createElement('li');
    empty.className = 'helper-text';
    empty.textContent = '目前尚未有心得留言，成為第一位分享惜食理念的成員吧！';
    feedbackList.appendChild(empty);
    return;
  }

  feedbacks.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'feedback-item';

    const meta = document.createElement('div');
    meta.className = 'feedback-meta';

    const author = document.createElement('strong');
    author.textContent = item.authorName || item.authorEmail || '授權成員';

    const time = document.createElement('span');
    if (item.createdAt && typeof item.createdAt.toDate === 'function') {
      time.textContent = item.createdAt.toDate().toLocaleString('zh-TW');
    } else {
      time.textContent = '剛剛';
    }

    meta.appendChild(author);
    meta.appendChild(time);

    const content = document.createElement('p');
    content.className = 'feedback-content';
    content.textContent = item.content || '';

    li.appendChild(meta);
    li.appendChild(content);
    feedbackList.appendChild(li);
  });
}

// ===== 任務 4 貼紙與裝飾渲染 =====
function renderStickerGrid() {
  stickerGrid.replaceChildren();
  const selectedIds = userProgress.postcardDecor?.stickerIds || [];

  STICKERS.forEach((st) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sticker-btn';
    if (selectedIds.includes(st.id)) {
      btn.classList.add('selected');
    }

    const emojiSpan = document.createElement('span');
    emojiSpan.className = 'sticker-emoji';
    emojiSpan.textContent = st.emoji;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = st.label;

    btn.appendChild(emojiSpan);
    btn.appendChild(labelSpan);

    btn.addEventListener('click', async () => {
      const current = userProgress.postcardDecor.stickerIds || [];
      userProgress.postcardDecor.stickerIds = current.includes(st.id)
        ? current.filter((id) => id !== st.id)
        : [...current, st.id];
      renderStickerGrid();
      drawPostcard();
      await saveProgressToFirestore();
    });

    stickerGrid.appendChild(btn);
  });
}

function drawImageContain(ctx, img, boxX, boxY, boxW, boxH) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const x = boxX + (boxW - drawW) / 2;
  const y = boxY + (boxH - drawH) / 2;
  ctx.drawImage(img, x, y, drawW, drawH);
}

// ===== Canvas 明信片疊印繪製引擎 =====
function drawPostcard() {
  const ctx = postcardCanvas.getContext('2d');
  const w = postcardCanvas.width;
  const h = postcardCanvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#dfd4be';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.strokeStyle = '#cbbba0';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(w - 130, 42, 84, 100);
  ctx.setLineDash([]);
  ctx.fillStyle = '#9c8f7a';
  ctx.font = 'bold 14px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POSTCARD', w - 88, 96);

  ctx.fillStyle = '#7d7262';
  ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('認識食物銀行｜紀念明信片', 48, 66);

  const cx = w / 2;
  const cy = h / 2 + 12;

  if (userProgress.unlockedStamps.length === 0) {
    ctx.save();
    ctx.strokeStyle = '#d5cab4';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(70, 190, w - 140, 230);
    ctx.fillStyle = '#9b8f7b';
    ctx.font = '22px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('請從第一個任務開始收集印章', cx, cy + 8);
    ctx.restore();
  }

  // 主圖疊印區（對齊 5.jpg 完整構圖）
  const bx = 55;
  const by = 185;
  const bw = 790;
  const bh = 250;

  if (hasStamp(1) && hasStamp(2) && hasStamp(3) && hasStamp(4)) {
    drawImageContain(ctx, STAMP_IMAGES[5], bx, by, bw, bh);
  } else {
    // 1. 協會標誌圖示
    if (hasStamp(1)) {
      drawImageContain(ctx, STAMP_IMAGES[1], bx + 10, by + 20, 150, 210);
    }
    // 2. 台灣全民食物銀行協會 + 分隔線
    if (hasStamp(2)) {
      drawImageContain(ctx, STAMP_IMAGES[2], bx + 168, by + 35, 255, 180);
    }
    // 3. No Waste, No Hunger
    if (hasStamp(3)) {
      drawImageContain(ctx, STAMP_IMAGES[3], bx + 438, by + 42, 335, 70);
    }
    // 4. 資源不浪費，台灣無飢餓
    if (hasStamp(4)) {
      drawImageContain(ctx, STAMP_IMAGES[4], bx + 438, by + 125, 335, 75);
    }
  }

  const decor = userProgress.postcardDecor || {};
  if (Array.isArray(decor.stickerIds)) {
    ctx.save();
    ctx.font = '46px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    decor.stickerIds.forEach((id) => {
      const st = STICKERS.find((item) => item.id === id);
      if (st) ctx.fillText(st.emoji, st.x, st.y);
    });
    ctx.restore();
  }

  if (decor.customText && decor.customText.trim()) {
    ctx.save();
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(decor.customText.trim(), 48, h - 48);
    ctx.restore();
  }

  if (decor.showWatermark !== false) {
    ctx.save();
    ctx.fillStyle = 'rgba(44, 62, 80, 0.55)';
    ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('@peoplefoodbank', w - 48, h - 48);
    ctx.restore();
  }
}

// ===== 事件綁定 =====
async function handleGoogleLogin() {
  if (!auth || !googleProvider) return;
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    authGateMessage.textContent = `Google 登入失敗：${err.message}`;
  }
}

googleLoginBtn.addEventListener('click', handleGoogleLogin);
authGateLoginBtn.addEventListener('click', handleGoogleLogin);

logoutBtn.addEventListener('click', async () => {
  if (!auth) return;
  await signOut(auth);
});

floorTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    switchFloor(Number(tab.dataset.floor));
  });
});

document.querySelectorAll('.goto-floor-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    switchFloor(Number(btn.dataset.goto));
  });
});

// 任務 1 影片模擬播放
toggleVideoBtn.addEventListener('click', () => {
  if (videoTimer) {
    clearInterval(videoTimer);
    videoTimer = null;
    toggleVideoBtn.textContent = '繼續播放';
    return;
  }

  if (videoSeconds >= VIDEO_DURATION) {
    videoSeconds = 0;
  }

  toggleVideoBtn.textContent = '暫停影片';
  videoTimer = setInterval(() => {
    videoSeconds += 1;
    const pct = Math.min(100, (videoSeconds / VIDEO_DURATION) * 100);
    videoProgressFill.style.width = `${pct}%`;
    videoTimeText.textContent = `${formatTime(videoSeconds)} / ${formatTime(VIDEO_DURATION)}`;

    const captionIdx = Math.min(
      VIDEO_CAPTIONS.length - 1,
      Math.floor((videoSeconds / VIDEO_DURATION) * VIDEO_CAPTIONS.length)
    );
    videoCaption.textContent = VIDEO_CAPTIONS[captionIdx];

    if (videoSeconds >= VIDEO_DURATION) {
      clearInterval(videoTimer);
      videoTimer = null;
      toggleVideoBtn.textContent = '重新播放';
    }
  }, 1000);
});

completeFloor1Btn.addEventListener('click', async () => {
  if (!isAuthorizedMember) return;
  await unlockStamp(1);
  renderHeaderAndProgress();
  renderFloorLocks();
  drawPostcard();
  setStatusMessage(floor1Message, '恭喜解鎖第 1 層「協會標誌圖示」！(1/4)', 'success');
});

// 任務 2 隨堂考送出
quizForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!hasStamp(1)) {
    setStatusMessage(floor2Message, '請先完成觀看影片任務解鎖第 1 枚印章。', 'error');
    return;
  }

  const wrongIds = [];
  const answers = {};

  QUIZ_QUESTIONS.forEach((q) => {
    const checked = quizForm.querySelector(`input[name="quiz_q_${q.id}"]:checked`);
    const chosen = checked ? Number(checked.value) : -1;
    answers[String(q.id)] = chosen;
    if (chosen !== q.answerIndex) {
      wrongIds.push(q.id);
    }
  });

  const isPassed = wrongIds.length === 0;
  userProgress.quizRecord = { answers, isPassed };
  await saveProgressToFirestore();
  renderQuizQuestions(wrongIds);

  if (isPassed) {
    await unlockStamp(2);
    renderHeaderAndProgress();
    renderFloorLocks();
    drawPostcard();
    setStatusMessage(floor2Message, '3/3 全數答對！已解鎖第 2 層「台灣全民食物銀行協會」圖案 (2/4)。', 'success');
  } else {
    setStatusMessage(
      floor2Message,
      `答對 ${3 - wrongIds.length}/3 題，第 ${wrongIds.join('、')} 題尚未正確，請修改後再送出！`,
      'error'
    );
  }
});

// 任務 3 心得字數統計與送出
feedbackInput.addEventListener('input', () => {
  const len = feedbackInput.value.trim().length;
  feedbackCharCount.textContent = `目前 ${len} 字（至少需 10 字）`;
});

feedbackForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!hasStamp(2)) {
    setStatusMessage(floor3Message, '請先完成隨堂考任務。', 'error');
    return;
  }

  const content = feedbackInput.value.trim();
  if (content.length < 10) {
    setStatusMessage(floor3Message, `心得至少需 10 個字，目前僅 ${content.length} 字。`, 'error');
    return;
  }

  await addDoc(collection(db, 'campaigns', CAMPAIGN_ID, 'feedbacks'), {
    authorEmail: currentUser.email.toLowerCase(),
    authorName: currentUser.displayName || currentUser.email,
    content,
    createdAt: serverTimestamp(),
  });

  feedbackInput.value = '';
  feedbackCharCount.textContent = '目前 0 字（至少需 10 字）';
  await unlockStamp(3);
  renderHeaderAndProgress();
  renderFloorLocks();
  drawPostcard();
  setStatusMessage(floor3Message, '心得已儲存至雲端！已解鎖第 3 層「No Waste, No Hunger」圖案 (3/4)。', 'success');
});

// 任務 4 蓋第 4 枚印章
claimStamp4Btn.addEventListener('click', async () => {
  if (!hasStamp(3)) {
    setStatusMessage(floor4StampMessage, '請先完成心得留言任務。', 'error');
    return;
  }
  await unlockStamp(4);
  renderHeaderAndProgress();
  renderFloorLocks();
  drawPostcard();
  setStatusMessage(floor4StampMessage, '恭喜集滿 4/4！已完成「資源不浪費，台灣無飢餓」完整明信片疊印！', 'success');
});

customPhraseInput.addEventListener('input', async () => {
  userProgress.postcardDecor.customText = customPhraseInput.value;
  drawPostcard();
  await saveProgressToFirestore();
});

watermarkToggle.addEventListener('change', async () => {
  userProgress.postcardDecor.showWatermark = watermarkToggle.checked;
  drawPostcard();
  await saveProgressToFirestore();
});

downloadPngBtn.addEventListener('click', () => {
  if (!hasStamp(4)) {
    setStatusMessage(floor4ExportMessage, '請先於步驟 1 蓋下第 4 枚印章完成疊印再下載！', 'error');
    return;
  }
  drawPostcard();
  const dataUrl = postcardCanvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'foodbank-postcard.png';
  link.href = dataUrl;
  link.click();
  setStatusMessage(floor4ExportMessage, '明信片 PNG 已開始下載！可接續前往全家雲端列印上傳。', 'success');
});

resetProgressBtn.addEventListener('click', async () => {
  if (!isAuthorizedMember || !currentUser) return;
  userProgress = {
    ...getDefaultProgress(),
    email: currentUser.email.toLowerCase(),
    displayName: currentUser.displayName || currentUser.email,
  };
  await saveProgressToFirestore();
  setStatusMessage(floor1Message, '');
  setStatusMessage(floor2Message, '');
  setStatusMessage(floor3Message, '');
  setStatusMessage(floor4StampMessage, '');
  setStatusMessage(floor4ExportMessage, '');
  renderAll();
  switchFloor(1);
});

function renderAll() {
  customPhraseInput.value = userProgress.postcardDecor?.customText || '';
  watermarkToggle.checked = userProgress.postcardDecor?.showWatermark !== false;
  renderHeaderAndProgress();
  renderFloorLocks();
  renderQuizQuestions();
  renderFeedbackList();
  renderStickerGrid();
  drawPostcard();
}

function initTaskFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const taskParam = Number(params.get('task') || 1);
  switchFloor(taskParam >= 1 && taskParam <= 4 ? taskParam : 1);
}

if (auth) {
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    isAuthorizedMember = false;

    if (unsubscribeFeedbacks) {
      unsubscribeFeedbacks();
      unsubscribeFeedbacks = null;
    }

    if (!user) {
      userProgress = getDefaultProgress();
      feedbacks = [];
      renderHeaderAndProgress();
      renderAccessGate('unauthenticated');
      return;
    }

    renderHeaderAndProgress();
    try {
      const allowed = await checkMembershipAndLoad(user);
      if (!allowed) {
        renderAccessGate('denied', user.email || '');
        return;
      }
      isAuthorizedMember = true;
      renderAccessGate('authorized');
      renderAll();
      initTaskFromUrl();
    } catch (err) {
      renderAccessGate('denied', `${user.email || ''}（權限驗證失敗：${err.message}）`);
    }
  });
}
