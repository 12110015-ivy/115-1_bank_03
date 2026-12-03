import React, { useState, useEffect } from 'react';
import {
  Stamp,
  MapPin,
  LogIn,
  LogOut,
  PlayCircle,
  HelpCircle,
  MessageSquareHeart,
  Sparkles,
  CheckCircle2,
  QrCode,
  X,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import {
  STAMP_STATIONS,
  QUIZ_QUESTIONS,
  DECORATION_STICKERS,
} from './data/campaignData';
import PostcardCanvas from './components/PostcardCanvas';

const STORAGE_KEY = 'campus_foodbank_mvp_v1';

const INITIAL_STATE = {
  user: null, // { name: string, email: string }
  unlockedStamps: [], // [1, 2, 3, 4]
  quizPassed: false,
  comment: '',
  selectedStickers: [],
};

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  const [activeModalStation, setActiveModalStation] = useState(null); // 1 | 2 | 3 | 4 | null
  const [newlyStampedId, setNewlyStampedId] = useState(null);

  // 登入表單狀態
  const [loginName, setLoginName] = useState('王小明');

  // 影片模擬播放進度狀態
  const [videoWatched, setVideoWatched] = useState(false);

  // 問答狀態
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizError, setQuizError] = useState('');

  // 心得輸入狀態
  const [commentInput, setCommentInput] = useState('');
  const [commentError, setCommentError] = useState('');

  // 全家雲端列印彈窗狀態
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // 同步寫入 localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // 偵測活動任務 URL 參數
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const stationParam = params.get('station')?.toLowerCase();
    if (stationParam) {
      const found = STAMP_STATIONS.find((s) => s.qrParam === stationParam);
      if (found && state.user) {
        setActiveModalStation(found.id);
      }
    }
  }, [state.user]);

  // 模擬 Google 登入
  const handleGoogleLogin = (e) => {
    e.preventDefault();
    const cleanName = loginName.trim() || '校園惜食夥伴';
    setState((prev) => ({
      ...prev,
      user: {
        name: cleanName,
        email: 'student@campus.edu.tw',
      },
    }));
  };

  const handleLogout = () => {
    if (window.confirm('登出並清除目前的本機集章紀錄嗎？')) {
      localStorage.removeItem(STORAGE_KEY);
      setState(INITIAL_STATE);
      setVideoWatched(false);
      setQuizAnswers({});
      setCommentInput('');
    }
  };

  // 解鎖指定樓層印章
  const unlockStamp = (stationId, extraUpdates = {}) => {
    setActiveModalStation(null);
    setNewlyStampedId(stationId);

    setState((prev) => {
      const alreadyHas = prev.unlockedStamps.includes(stationId);
      const nextStamps = alreadyHas
        ? prev.unlockedStamps
        : [...prev.unlockedStamps, stationId].sort((a, b) => a - b);

      return {
        ...prev,
        ...extraUpdates,
        unlockedStamps: nextStamps,
      };
    });

    setTimeout(() => {
      setNewlyStampedId(null);
    }, 750);
  };

  // 送出三題測驗
  const handleQuizSubmit = () => {
    const allAnswered = QUIZ_QUESTIONS.every((q) => quizAnswers[q.id] !== undefined);
    if (!allAnswered) {
      setQuizError('請先完成全部 3 題作答喔！');
      return;
    }
    const allCorrect = QUIZ_QUESTIONS.every(
      (q) => quizAnswers[q.id] === q.answerIndex
    );
    if (!allCorrect) {
      setQuizError('有題目答錯囉！請再回想一下剛才的惜食影片內容。');
      return;
    }
    setQuizError('');
    unlockStamp(2, { quizPassed: true });
  };

  // 送出心得留言 (純 React 文字節點渲染，杜絕 XSS)
  const handleCommentSubmit = () => {
    const trimmed = commentInput.trim();
    if (trimmed.length < 5) {
      setCommentError('請至少輸入 5 個字的觀看心得或惜食行動！');
      return;
    }
    setCommentError('');
    unlockStamp(3, { comment: trimmed });
  };

  // 切換裝飾貼紙
  const toggleSticker = (sticker) => {
    setState((prev) => {
      const exists = prev.selectedStickers.some((s) => s.id === sticker.id);
      const nextStickers = exists
        ? prev.selectedStickers.filter((s) => s.id !== sticker.id)
        : prev.selectedStickers.length < 4
        ? [...prev.selectedStickers, sticker]
        : prev.selectedStickers;
      return { ...prev, selectedStickers: nextStickers };
    });
  };

  // 將 SVG 明信片轉為 PNG 圖片下載
  const handleDownloadPNG = () => {
    const svgElement = document.querySelector('#postcard-capture-area svg');
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 750;
    const ctx = canvas.getContext('2d');

    // 繪製米白紙張底色
    ctx.fillStyle = '#FAF5E8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      // 加上品牌浮水印
      ctx.fillStyle = '#4A3B32';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('惜食不浪費 · 食物銀行尋章計畫', 48, 56);
      ctx.font = 'bold 24px monospace';
      ctx.fillText('@peoplefoodbank', 920, 710);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `惜食不浪費_紀念明信片_${state.user?.name || 'campus'}.png`;
      link.href = pngUrl;
      link.click();
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  // 尚未登入畫面
  if (!state.user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-paper-card border-2 border-paper-border rounded-2xl p-6 shadow-lg text-center space-y-5">
          <div className="w-16 h-16 bg-stamp-orange/15 text-stamp-orange rounded-2xl flex items-center justify-center mx-auto">
            <Stamp className="w-9 h-9" />
          </div>
          <div>
            <span className="text-xs font-bold text-stamp-green bg-stamp-green/10 px-3 py-1 rounded-full">
              校園食物銀行尋章計畫
            </span>
            <h1 className="text-2xl font-black text-stamp-brown mt-2">
              惜食不浪費 · 數位集章
            </h1>
            <p className="text-xs text-stamp-brown/75 mt-1.5 leading-relaxed">
              完成四項活動任務，收集四色疊印明信片！
            </p>
          </div>

          <form onSubmit={handleGoogleLogin} className="space-y-3 text-left pt-2">
            <div>
              <label className="block text-xs font-bold text-stamp-brown mb-1">
                你的明信片署名（模擬 Google 帳號顯示名稱）
              </label>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                maxLength={15}
                placeholder="請輸入暱稱或姓名"
                className="w-full px-3.5 py-2.5 rounded-xl border border-paper-border bg-paper-bg text-sm text-stamp-brown focus:outline-none focus:border-stamp-orange"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-white hover:bg-gray-50 text-stamp-brown font-bold text-sm py-3 px-4 rounded-xl border-2 border-paper-border shadow-sm flex items-center justify-center gap-2.5 transition active:scale-95"
            >
              <LogIn className="w-4 h-4 text-stamp-red" />
              <span>使用 Google 帳號登入並開始集章</span>
            </button>
          </form>

          <p className="text-[11px] text-stamp-brown/50">
            MVP 第 1 週測試版：集章紀錄將自動儲存在您的手機瀏覽器中
          </p>
        </div>
      </div>
    );
  }

  const isAllComplete = state.unlockedStamps.length === 4;

  return (
    <div className="min-h-screen pb-16">
      {/* 頂部導覽列 */}
      <header className="bg-paper-card border-b border-paper-border sticky top-0 z-30 shadow-sm">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-stamp-orange text-white flex items-center justify-center">
              <Stamp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black text-stamp-brown leading-tight">
                食物銀行尋章計畫
              </h1>
              <p className="text-[11px] text-stamp-brown/70">
                你好，{state.user.name}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="text-xs text-stamp-brown/65 hover:text-stamp-red flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-paper-border bg-paper-bg/60 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>重置/登出</span>
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-5 space-y-5">
        {/* 四色疊印明信片主畫布 */}
        <PostcardCanvas
          unlockedStamps={state.unlockedStamps}
          newlyStampedId={newlyStampedId}
          activeStickers={state.selectedStickers}
          userNickname={state.user.name}
          userComment={state.comment}
          onDownloadImage={handleDownloadPNG}
          onOpenPrintModal={() => setShowPrintModal(true)}
        />

        {/* 完成 4 關後的「自由裝飾貼紙區」 */}
        {isAllComplete && (
          <section className="bg-paper-card border-2 border-stamp-orange/40 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stamp-brown flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-stamp-orange" />
                <span>裝飾你的專屬明信片（最多選 4 個貼紙）</span>
              </h3>
              <span className="text-xs text-stamp-brown/60">
                已選 {state.selectedStickers.length}/4
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DECORATION_STICKERS.map((sticker) => {
                const isSelected = state.selectedStickers.some(
                  (s) => s.id === sticker.id
                );
                return (
                  <button
                    key={sticker.id}
                    onClick={() => toggleSticker(sticker)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition flex items-center gap-1 ${
                      isSelected
                        ? 'bg-stamp-orange text-white border-stamp-orange shadow-sm'
                        : 'bg-paper-bg text-stamp-brown border-paper-border hover:border-stamp-orange/50'
                    }`}
                  >
                    <span>{sticker.emoji}</span>
                    <span>{sticker.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 周三活動任務清單 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-stamp-brown">
              周三活動任務
            </h2>
            <span className="text-[11px] text-stamp-brown/65">
              點擊任務按鈕開始活動
            </span>
          </div>

          <div className="space-y-3">
            {STAMP_STATIONS.map((station) => {
              const isUnlocked = state.unlockedStamps.includes(station.id);
              // 建議依序闖關，若前一關尚未完成給予提示，但仍允許測試體驗
              const isPrevDone =
                station.id === 1 || state.unlockedStamps.includes(station.id - 1);

              return (
                <div
                  key={station.id}
                  className={`rounded-2xl p-4 border transition ${
                    isUnlocked
                      ? 'bg-paper-card border-stamp-green/60 shadow-sm'
                      : 'bg-paper-card/85 border-paper-border'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                          style={{ backgroundColor: station.colorHex }}
                        />
                        <span className="text-xs font-black text-stamp-orange">
                          {station.floor}
                        </span>
                        <span className="text-xs text-stamp-brown/70 flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" />
                          {station.location}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-stamp-brown">
                        {station.taskTitle}
                      </h3>
                      <p className="text-xs text-stamp-brown/70 leading-relaxed">
                        {station.description}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-stamp-green bg-stamp-green/10 px-3 py-1.5 rounded-full">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>已集章</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => setActiveModalStation(station.id)}
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition active:scale-95 ${
                            isPrevDone
                              ? 'bg-stamp-orange hover:bg-stamp-orange/90 text-white'
                              : 'bg-paper-bg hover:bg-paper-border/50 text-stamp-brown border border-paper-border'
                          }`}
                        >
                          <QrCode className="w-4 h-4" />
                          <span>掃碼任務</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ================= 關卡互動 Modal ================= */}
      {activeModalStation && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-paper-card border-2 border-paper-border rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal 標題列 */}
            <div className="flex items-center justify-between border-b border-paper-border pb-3">
              <div>
                <span className="text-xs font-bold text-stamp-orange">
                  {STAMP_STATIONS[activeModalStation - 1].floor} · 任務挑戰
                </span>
                <h3 className="text-base font-black text-stamp-brown">
                  {STAMP_STATIONS[activeModalStation - 1].taskTitle}
                </h3>
              </div>
              <button
                onClick={() => setActiveModalStation(null)}
                className="p-1 text-stamp-brown/60 hover:text-stamp-brown rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 關卡 1：觀看主題影片 */}
            {activeModalStation === 1 && (
              <div className="space-y-4">
                <div className="aspect-video bg-stamp-brown rounded-xl flex flex-col items-center justify-center text-paper-card p-4 text-center relative overflow-hidden">
                  <PlayCircle className="w-12 h-12 text-stamp-yellow mb-2" />
                  <p className="text-sm font-bold">《每一口都不浪費：校園食物銀行故事》</p>
                  <p className="text-xs text-paper-card/75 mt-1">
                    影片重點：食物銀行將即期與過剩物資轉贈弱勢；用餐時「吃多少、盛多少」可減少 40% 廚餘；捐贈物資須包裝完整且未過期。
                  </p>
                </div>

                {!videoWatched ? (
                  <button
                    onClick={() => setVideoWatched(true)}
                    className="w-full bg-stamp-yellow hover:bg-stamp-yellow/90 text-stamp-brown font-bold text-sm py-2.5 rounded-xl transition"
                  >
                    模擬影片播放完畢（點擊確認已觀看）
                  </button>
                ) : (
                  <button
                    onClick={() => unlockStamp(1)}
                    className="w-full bg-stamp-green hover:bg-stamp-green/90 text-white font-bold text-sm py-3 rounded-xl shadow flex items-center justify-center gap-2 animate-bounce"
                    style={{ animationIterationCount: 1 }}
                  >
                    <Stamp className="w-4 h-4" />
                    <span>領取第 1 枚印章（餐盤與餐具外框）</span>
                  </button>
                )}
              </div>
            )}

            {/* 關卡 2：回答影片三題問題 */}
            {activeModalStation === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs text-stamp-brown/80 bg-paper-bg p-2.5 rounded-lg">
                  <HelpCircle className="w-4 h-4 text-stamp-orange shrink-0" />
                  <span>請根據剛才觀看的影片回答以下 3 題，全對即可蓋章！</span>
                </div>

                <div className="space-y-4">
                  {QUIZ_QUESTIONS.map((q) => (
                    <div key={q.id} className="space-y-2">
                      <p className="text-xs font-bold text-stamp-brown">{q.question}</p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, idx) => {
                          const checked = quizAnswers[q.id] === idx;
                          return (
                            <label
                              key={idx}
                              className={`flex items-start gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                                checked
                                  ? 'bg-stamp-green/10 border-stamp-green font-bold text-stamp-brown'
                                  : 'bg-paper-bg/60 border-paper-border text-stamp-brown/85'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={checked}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                                }
                                className="mt-0.5 accent-stamp-green"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {quizError && (
                  <p className="text-xs font-bold text-stamp-red">{quizError}</p>
                )}

                <button
                  onClick={handleQuizSubmit}
                  className="w-full bg-stamp-green hover:bg-stamp-green/90 text-white font-bold text-sm py-3 rounded-xl shadow transition"
                >
                  送出答案並蓋下第 2 枚印章
                </button>
              </div>
            )}

            {/* 關卡 3：留言影片心得 */}
            {activeModalStation === 3 && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-xs text-stamp-brown/80 bg-paper-bg p-2.5 rounded-lg">
                  <MessageSquareHeart className="w-4 h-4 text-stamp-red shrink-0" />
                  <span>你的留言將會印在紀念明信片下方作為惜食宣言！</span>
                </div>

                <div>
                  <textarea
                    rows={3}
                    maxLength={80}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="例如：以後在學餐打飯會先評估食量，做到不剩食、不浪費！"
                    className="w-full p-3 rounded-xl border border-paper-border bg-paper-bg text-sm text-stamp-brown focus:outline-none focus:border-stamp-green"
                  />
                  <div className="flex justify-between text-[11px] text-stamp-brown/60 mt-1">
                    <span>最少 5 個字</span>
                    <span>{commentInput.length} / 80</span>
                  </div>
                </div>

                {commentError && (
                  <p className="text-xs font-bold text-stamp-red">{commentError}</p>
                )}

                <button
                  onClick={handleCommentSubmit}
                  className="w-full bg-stamp-green hover:bg-stamp-green/90 text-white font-bold text-sm py-3 rounded-xl shadow transition"
                >
                  送出心得並蓋下第 3 枚印章
                </button>
              </div>
            )}

            {/* 關卡 4：獲得最後一枚印章 */}
            {activeModalStation === 4 && (
              <div className="space-y-4 text-center py-2">
                <div className="w-16 h-16 rounded-full bg-stamp-red/15 text-stamp-red flex items-center justify-center mx-auto">
                  <Stamp className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-black text-stamp-brown">
                    抵達終點站：完成活動！
                  </h4>
                  <p className="text-xs text-stamp-brown/75 mt-1 leading-relaxed">
                    點擊下方按鈕蓋下最後一顆「番茄紅」印章，完成整張四色疊印明信片，並解鎖貼紙裝飾與全家雲端列印功能！
                  </p>
                </div>

                <button
                  onClick={() => unlockStamp(4)}
                  className="w-full bg-stamp-red hover:bg-stamp-red/90 text-white font-bold text-sm py-3 rounded-xl shadow transition"
                >
                  蓋下第 4 枚印章並完成明信片！
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= 全家雲端列印引導 Modal ================= */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-paper-card border-2 border-paper-border rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-paper-border pb-3">
              <h3 className="text-base font-black text-stamp-brown">
                上傳全家 FamiPort 雲端列印
              </h3>
              <button
                onClick={() => setShowPrintModal(false)}
                className="p-1 text-stamp-brown/60 hover:text-stamp-brown"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="text-xs text-stamp-brown/85 space-y-2.5 list-decimal pl-4 leading-relaxed">
              <li>
                先點擊下方<strong>「1. 儲存明信片圖檔」</strong>將您的專屬明信片存入手機相簿。
              </li>
              <li>
                前往<strong>「2. 開啟全家雲端列印網頁」</strong>，上傳剛剛儲存的明信片圖片並選擇 4×6 明信片尺寸。
              </li>
              <li>
                取得列印取件編號後，即可至校內或鄰近全家便利商店 FamiPort 機台列印實體收藏！
              </li>
            </ol>

            <div className="bg-paper-bg p-3 rounded-xl border border-paper-border flex items-center justify-between">
              <div>
                <div className="text-[11px] text-stamp-brown/60">活動專案代碼（選填備註）</div>
                <div className="text-sm font-mono font-bold text-stamp-brown">
                  FOODBANK-2026
                </div>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText('FOODBANK-2026');
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1500);
                }}
                className="text-xs bg-white border border-paper-border px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-stamp-brown font-bold"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-stamp-green" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? '已複製' : '複製'}</span>
              </button>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                onClick={handleDownloadPNG}
                className="w-full bg-stamp-green text-white font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5"
              >
                <span>1. 儲存明信片圖檔 (PNG)</span>
              </button>
              <a
                href="https://print.famiport.com.tw/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-stamp-orange text-white font-bold text-sm py-2.5 rounded-xl flex items-center justify-center gap-1.5"
              >
                <span>2. 前往全家雲端列印上傳</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}