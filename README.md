# Little Me｜小個子衣櫥

顧客在手機逛新品、看試穿與尺寸表、選色選碼、加入購物袋。商城使用 Next.js App Router，暖白、橄欖綠及襯線字體承接衣序 SELECT 的選品版型。商品、庫存、付款狀態與出貨由既有店主 APP 管理。

## 本機執行

使用 Node 24，在 frontend 執行 npm ci 和 npm run dev。開啟 http://localhost:3000 。後端預設 http://127.0.0.1:8090；以 INVENTORY_ORIGIN 指定 Little Me 後端原點。正式建置與啟動時使用相同原點。商品頁由伺服器即時讀取，需執行 Next.js 服務。此版不適用靜態 Pages 部署。

M1 需要本次配套的庫存端更新。店主在「商品管理」建立草稿，上傳商品照和尺寸表，建立兩色各 S、M，至「庫存與紀錄」入庫。於穿搭編輯引用商品並發布試穿紀錄，再發布商品。從新品進入詳情即可檢查四個規格。

結帳限既有 apparel-pilot 獨立資料庫。依 APP 的 doc/apparel-checkout-pilot.md 啟動服務後，將 INVENTORY_ORIGIN 設為 http://127.0.0.1:8091 再啟動商城。使用示意顧客與取貨資料；成功依後端單號與金額顯示，不收款。一般 M1 環境可上架與入袋，未啟用 pilot 時會顯示結帳尚未開放。

## 驗證與分工

在 frontend 執行 npm test、npm run build。跨庫 Chromium 測試位於 tests/e2e/m1.mjs，由 APP 的整合工作流程使用 PostgreSQL 17、兩個獨立瀏覽器工作階段與本庫固定版本執行。詳見 [模組分工](docs/modules.md)。
