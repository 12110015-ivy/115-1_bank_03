## 技術規定
- 純前端 HTML/CSS/JavaScript，不用框架與 npm，部署在 GitHub Pages
- 使用 Firebase 官方 CDN 載入 Firebase Auth（Google 登入）與 Cloud Firestore 儲存資料
- 成員以 Gmail 登入驗證，僅 `memberEmails` 名單內成員可檢視與讀寫內容
- `firebaseConfig` 獨立存放於 `firebase-config.js`
- 不用 innerHTML 插入使用者輸入
- 介面用繁體中文，手機也要能用

## 工作方式
- 動手前先給實作計畫，我同意後再改檔案
- 完成後列出修改的檔案與驗證步驟

## 禁止事項
- 不把金鑰或密碼寫進程式碼
- 不自己 commit、push
- 不刪除或修改專案資料夾以外的檔案
- 不把密碼、私密金鑰、伺服器端API secret 寫進程式碼
- 例外：前端公開設定可以寫在程式裡（例如〔firebaseConfig〕），資料安全靠〔firestore.rules〕
- 不確定是不是秘密時，先問我，不要自己決定