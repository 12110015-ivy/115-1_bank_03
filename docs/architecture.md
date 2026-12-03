# 系統架構說明（docs/architecture.md）

## 1. 技術架構總覽
- **前端介面**：純前端 HTML / CSS / JavaScript（ES Module），無任何前端框架或 npm 建置流程，可直接部署於 GitHub Pages。
- **雲端服務**：透過 Firebase 官方 CDN（v10 ES Modules）載入：
  - `firebase-app`
  - `firebase-auth`（Google 登入）
  - `firebase-firestore`（Cloud Firestore 雲端資料庫）
- **設定檔**：`firebase-config.js` 匯出 `firebaseConfig` 供 `app.js` 初始化使用（依 `AGENTS.md` 規定，專案程式碼庫不直接寫入真實金鑰）。

## 2. 身份驗證與權限控管流程
1. 使用者進入頁面後，`app.js` 透過 `onAuthStateChanged` 檢查 Firebase Auth 登入狀態。
2. 未登入時，主內容區（明信片畫布與四個活動任務）維持隱藏，僅顯示「使用 Google 登入」引導卡片。
3. 使用者透過 `signInWithPopup(auth, GoogleAuthProvider)` 以 Gmail 登入後，系統讀取 `campaigns/foodbank_week1` 文件的 `memberEmails` 陣列。
4. 系統比對登入者的 Gmail（轉為小寫）是否存在於 `memberEmails` 中：
   - **通過**：解鎖並顯示主畫面，載入該成員於 Firestore 的集章進度與團隊心得牆。
   - **未通過**：顯示「無權限檢視內容」提示，無法存取任何活動資料；Firestore 端亦由 `firestore.rules` 強制阻擋未授權讀寫。

## 3. Cloud Firestore 資料結構

### `campaigns/{campaignId}`（例如 `campaigns/foodbank_week1`）
| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `title` | `string` | 活動名稱 |
| `memberEmails` | `string[]` | 允許檢視與參與的成員 Gmail 白名單（建議小寫） |

### `campaigns/{campaignId}/progress/{emailLower}`
| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `email` | `string` | 成員 Gmail（小寫） |
| `displayName` | `string` | Google 帳號顯示名稱 |
| `unlockedStamps` | `number[]` | 已解鎖印章編號陣列（`1`～`4`） |
| `stampTimestamps` | `map<string, string>` | 各章完成時間戳記（ISO 字串） |
| `quizRecord` | `map` | `{ answers: map, isPassed: boolean }` |
| `postcardDecor` | `map` | `{ stickerIds: string[], customText: string, showWatermark: boolean }` |
| `updatedAt` | `timestamp` | 最後更新時間（`serverTimestamp()`） |

### `campaigns/{campaignId}/feedbacks/{feedbackId}`
| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| `authorEmail` | `string` | 留言者 Gmail（小寫） |
| `authorName` | `string` | 留言者顯示名稱 |
| `content` | `string` | 心得內容（至少 10 字） |
| `createdAt` | `timestamp` | 建立時間（`serverTimestamp()`） |

## 4. 安全性設計
- **Firestore Security Rules**（`firestore.rules`）：所有讀寫皆要求 `request.auth != null` 且該 Gmail 必須存在於 `memberEmails`；個人進度僅限本人 Gmail 讀寫；心得留言限制長度至少 10 字且不可竄改或刪除。
- **防 XSS**：所有從 Firestore 讀取的使用者資料（暱稱、Email、心得、自訂短語）一律使用 `textContent` 與 `document.createElement` 渲染，絕不使用 `innerHTML`。
