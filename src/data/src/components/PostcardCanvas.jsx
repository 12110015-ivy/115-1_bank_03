import React, { useRef } from 'react';
import { Sparkles, Download, Printer, CheckCircle2 } from 'lucide-react';

export default function PostcardCanvas({
  unlockedStamps,
  newlyStampedId,
  activeStickers,
  userNickname,
  userComment,
  onDownloadImage,
  onOpenPrintModal,
}) {
  const postcardRef = useRef(null);
  const isComplete = unlockedStamps.length === 4;

  const getLayerClass = (stampId) => {
    const isUnlocked = unlockedStamps.includes(stampId);
    if (!isUnlocked) return 'opacity-0 pointer-events-none';
    if (newlyStampedId === stampId) return 'ink-blend animate-stamp-press';
    return 'ink-blend opacity-95 transition-opacity duration-300';
  };

  return (
    <div className="bg-paper-card border-2 border-paper-border rounded-2xl p-4 sm:p-5 shadow-md">
      {/* 明信片頂部標題列 */}
      <div className="flex items-center justify-between border-b border-dashed border-paper-border pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="bg-stamp-green text-white text-xs font-bold px-2.5 py-0.5 rounded-sm -rotate-2 shadow-sm">
            校園惜食週
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-stamp-brown tracking-wide">
              惜食不浪費
            </h2>
            <p className="text-[11px] text-stamp-brown/70">食物銀行尋章計畫 · 四色疊印明信片</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold text-stamp-orange bg-stamp-orange/10 px-2.5 py-1 rounded-full">
            進度 {unlockedStamps.length} / 4
          </span>
        </div>
      </div>

      {/* 明信片主畫布 (16:10 比例) */}
      <div
        ref={postcardRef}
        id="postcard-capture-area"
        className="relative w-full aspect-[16/10] bg-[#FAF5E8] rounded-xl border border-paper-border overflow-hidden select-none"
      >
        {/* 集章完成提示徽章 */}
        {isComplete && (
          <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1 bg-stamp-green text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
            <Sparkles className="w-3.5 h-3.5" />
            <span>四色疊印完成！</span>
          </div>
        )}

        {/* 尚未蓋章時的引導 */}
        {unlockedStamps.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-stamp-brown/45 p-4 text-center">
            <p className="text-sm font-bold">你的惜食明信片還是空白的</p>
            <p className="text-xs mt-1">請依序完成周三活動任務，收集四層印章！</p>
          </div>
        )}

        {/* 惜食不浪費 四色疊印 SVG 插畫 */}
        <svg viewBox="0 0 400 250" className="w-full h-full">
          {/* 印章 1：餐盤、米飯紋理、叉子湯匙與背景光暈 (奶油黃 #F0AD4E) */}
          <g className={getLayerClass(1)}>
            {/* 背景暖黃有機色塊 */}
            <ellipse cx="145" cy="125" rx="68" ry="52" fill="#F0AD4E" opacity="0.28" transform="rotate(-18 145 125)" />
            <ellipse cx="265" cy="145" rx="62" ry="48" fill="#F0AD4E" opacity="0.28" transform="rotate(15 265 145)" />

            {/* 左側叉子與光芒 */}
            <g fill="#F0AD4E" stroke="#F0AD4E" strokeWidth="2.5" strokeLinecap="round">
              <line x1="58" y1="62" x2="52" y2="46" />
              <line x1="70" y1="58" x2="70" y2="42" />
              <line x1="82" y1="62" x2="88" y2="46" />
              <rect x="67" y="102" width="6" height="58" rx="3" />
              <path d="M 59 72 L 59 95 Q 59 104 70 104 Q 81 104 81 95 L 81 72" fill="none" strokeWidth="3.5" />
              <line x1="66" y1="72" x2="66" y2="92" strokeWidth="3" />
              <line x1="74" y1="72" x2="74" y2="92" strokeWidth="3" />
            </g>

            {/* 右側湯匙 */}
            <g fill="#F0AD4E">
              <ellipse cx="328" cy="95" rx="13" ry="20" />
              <rect x="325" y="112" width="6" height="58" rx="3" />
            </g>

            {/* 中央三格餐盤外框 */}
            <g fill="#FFFDF8" stroke="#E5A93C" strokeWidth="4.5">
              <ellipse cx="200" cy="145" rx="92" ry="62" transform="rotate(-6 200 145)" />
            </g>
            {/* 餐盤內分隔線與米飯顆粒 */}
            <g fill="none" stroke="#D89B32" strokeWidth="3">
              <path d="M 196 84 L 204 206" />
              <path d="M 200 148 L 290 136" />
            </g>
            {/* 左側米飯小弧線 */}
            <g fill="none" stroke="#F0AD4E" strokeWidth="2.5" strokeLinecap="round">
              <path d="M 140 120 Q 146 114 152 120" />
              <path d="M 162 115 Q 168 109 174 115" />
              <path d="M 132 142 Q 138 136 144 142" />
              <path d="M 156 138 Q 162 132 168 138" />
              <path d="M 144 164 Q 150 158 156 164" />
              <path d="M 170 160 Q 176 154 182 160" />
            </g>
            {/* 右下配菜地瓜片 */}
            <g fill="#F0AD4E">
              <circle cx="225" cy="168" r="13" />
              <circle cx="252" cy="162" r="12" />
              <circle cx="238" cy="184" r="11" />
            </g>
          </g>

          {/* 印章 2：上方綠色循環箭頭與葉片 (有機綠 #5B8C5A) */}
          <g className={getLayerClass(2)} fill="#5B8C5A" stroke="#5B8C5A">
            {/* 餐盤上方弧形綠色循環箭頭 */}
            <path
              d="M 155 72 Q 205 42 248 68"
              fill="none"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <polygon points="256,74 236,75 247,56" />

            {/* 右上小樹枝葉片 */}
            <path d="M 285 95 Q 295 65 308 42" fill="none" strokeWidth="2.5" />
            <ellipse cx="290" cy="68" rx="6" ry="12" transform="rotate(-35 290 68)" />
            <ellipse cx="305" cy="72" rx="6" ry="12" transform="rotate(35 305 72)" />
            <ellipse cx="307" cy="46" rx="5" ry="11" transform="rotate(15 307 46)" />

            {/* 左下綠葉 */}
            <path d="M 48 168 Q 36 135 28 105" fill="none" strokeWidth="2.5" />
            <ellipse cx="36" cy="145" rx="6" ry="13" transform="rotate(-40 36 145)" />
            <ellipse cx="30" cy="118" rx="6" ry="13" transform="rotate(-25 30 118)" />
          </g>

          {/* 印章 3：餐盤內的健康青菜 (有機綠 #5B8C5A) */}
          <g className={getLayerClass(3)} fill="#5B8C5A">
            {/* 右上格餐盤中的青菜葉叢 */}
            <circle cx="222" cy="118" r="15" />
            <circle cx="242" cy="110" r="17" />
            <circle cx="262" cy="118" r="14" />
            <circle cx="235" cy="128" r="14" />
            <circle cx="255" cy="128" r="13" />
            {/* 葉脈高光 */}
            <path d="M 242 135 L 242 105 M 242 122 L 230 112 M 242 120 L 254 110" stroke="#FAF5E8" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* 印章 4：左下角兩顆飽滿紅番茄 (番茄紅 #D9534F) */}
          <g className={getLayerClass(4)}>
            {/* 大番茄 */}
            <circle cx="66" cy="196" r="22" fill="#D9534F" />
            <ellipse cx="58" cy="188" rx="4" ry="2.5" fill="#FFFDF8" opacity="0.65" transform="rotate(-30 58 188)" />
            {/* 大番茄綠蒂頭 */}
            <path d="M 66 174 L 60 167 M 66 174 L 72 167 M 66 174 L 66 165 M 66 174 L 57 174 M 66 174 L 75 174" stroke="#5B8C5A" strokeWidth="3" strokeLinecap="round" />

            {/* 小番茄 */}
            <circle cx="102" cy="204" r="15" fill="#E06348" />
            <path d="M 102 189 L 97 183 M 102 189 L 107 183 M 102 189 L 102 182" stroke="#5B8C5A" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>

        {/* 使用者自訂貼紙裝飾層 (完成 4 關後可貼上) */}
        {activeStickers.map((sticker, idx) => {
          const positions = [
            'top-3 right-3 rotate-6',
            'bottom-8 right-4 -rotate-6',
            'top-12 left-4 -rotate-12',
            'bottom-9 left-36 rotate-3',
          ];
          const posClass = positions[idx % positions.length];
          return (
            <div
              key={sticker.id}
              className={`absolute ${posClass} bg-white/90 border border-paper-border px-2 py-0.5 rounded-full shadow-sm text-xs font-bold text-stamp-brown flex items-center gap-1 animate-bounce`}
              style={{ animationIterationCount: 1 }}
            >
              <span>{sticker.emoji}</span>
              <span>{sticker.label}</span>
            </div>
          );
        })}

        {/* 明信片右下角固定品牌浮水印與玩家署名 */}
        <div className="absolute bottom-2 right-3 text-right pointer-events-none">
          {userNickname && (
            <div className="text-[10px] font-medium text-stamp-brown/75">
              惜食大使：{userNickname}
            </div>
          )}
          <div className="text-xs font-mono font-black text-stamp-brown tracking-wider">
            @peoplefoodbank
          </div>
        </div>
      </div>

      {/* 顯示使用者留下的心得紙條 (若有) */}
      {userComment && (
        <div className="mt-3 bg-paper-bg/80 border border-paper-border rounded-lg px-3 py-2 text-xs text-stamp-brown">
          <span className="font-bold text-stamp-green">我的惜食心得：</span>
          <span>「{userComment}」</span>
        </div>
      )}

      {/* 集滿 4 章後的匯出與雲端列印行動列 */}
      {isComplete && (
        <div className="mt-4 pt-3 border-t border-paper-border flex flex-col sm:flex-row gap-2">
          <button
            onClick={onDownloadImage}
            className="flex-1 bg-stamp-green hover:bg-stamp-green/90 text-white font-bold text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 transition active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>下載紀念明信片 (PNG)</span>
          </button>
          <button
            onClick={onOpenPrintModal}
            className="flex-1 bg-stamp-orange hover:bg-stamp-orange/90 text-white font-bold text-sm py-2.5 px-4 rounded-xl shadow-sm flex items-center justify-center gap-2 transition active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>上傳全家雲端列印</span>
          </button>
        </div>
      )}
    </div>
  );
}