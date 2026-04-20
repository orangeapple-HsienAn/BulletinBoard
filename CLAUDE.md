# BulletinBoard

簡易佈告欄系統，作為教學/工作坊用途，讓學員練習將前端串接 GAS API。

## 架構

- `frontend/` — Vite + React + TypeScript
- `backend/` — Google Apps Script（獨立部署，不在同一個 repo 流程裡）

## API 層規範

所有對 GAS 後端的呼叫集中在 `frontend/src/api/index.ts`，不應分散到其他元件。

GAS Web App 網址只需在 `vite.config.ts` 第 5 行的 `GAS_EXEC_URL` 設定一次。

## CORS 處理（容易踩雷）

- **開發**：透過 Vite proxy 轉發（`/api` → GAS URL），fetch 路徑寫 `/api` 即可，不需改動
- **生產**：`__API_ENDPOINT__` 會在 build 時注入為實際 GAS URL
- **POST 必須用 `Content-Type: text/plain`**：使用 `application/json` 會觸發 CORS preflight，GAS 不支援，導致請求失敗
- fetch 呼叫需加 `redirect: 'follow'`

## initialPosts 的角色

`frontend/src/data/initialPosts.ts` 是 API 尚未載入前的佔位資料，不是真實資料。API 回應後會覆蓋它。

## 已知型別不一致

`Post` 型別在兩處各自定義：
- `frontend/src/types/index.ts`：無 `id` 欄位（給元件用）
- `frontend/src/api/index.ts`：有 `id` 欄位（API 回應用）

## 教學設計說明

`api/index.ts` 中 `getLatestPost()` 與 `getHistory()` 原本是留給學員實作的 TODO stub。修改時注意不要把尚未實作的部分誤判為 bug。
