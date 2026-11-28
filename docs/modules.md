# 模組與資料責任

| 模組 | 資料擁有者與邊界 |
| --- | --- |
| Catalog | SHOP 讀 APP 的 public/catalog、public/products/{id}。APP 決定發布資格、價格、可售狀態與圖片來源。 |
| Fitting | 試穿沿用 public/looks 的已發布商品關聯。尺寸表為商品獨立圖片，與穿搭照片分開維護。 |
| Cart | 瀏覽器以 variantId 與數量保存購物袋。顯示金額為估算。 |
| Checkout | SHOP 經同源介面取得配送政策與 CSRF；固定一次送單的 UUID，以後端成交回應為準。 |
| 店主作業 | APP 處理登入、商品上架、庫存、訂單、付款與出貨。SHOP 不連資料庫。 |

後續拆分時保留上述 API 邊界。正式收款、物流通知與營運環境另外驗收。
