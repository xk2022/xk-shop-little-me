import {shopUrl} from '../demo/config.mjs';

const orderLabels = {CONFIRMED: '已接單', CANCELLED: '已取消'};
const paymentLabels = {TEST_ONLY: '模擬交易，未收款', UNPAID: '未付款', PAID: '已付款'};

export default function Receipt({order}) {
  return <section aria-labelledby="receipt-title">
    <h2 id="receipt-title">{order.paymentStatus === 'TEST_ONLY' ? '測試訂單已建立' : '訂單已建立'}</h2>
    <p>訂單編號 {order.orderNo}</p>
    <p>送出時的訂單狀態：{orderLabels[order.status] ?? '待確認'}</p>
    <p>付款狀態：{paymentLabels[order.paymentStatus] ?? '待確認'}</p>
    {order.paymentStatus === 'UNPAID' && <p>尚未收款，請等待店主提供確認的匯款資訊。</p>}
    <ul>{order.items.map(item =>
      <li key={item.variantId}>
        {item.productName}（{item.color} / {item.size}） × {item.quantity} · NT$ {item.lineTotal}
      </li>
    )}</ul>
    <p>商品小計 NT$ {order.subtotal} · 運費 NT$ {order.shippingFee}</p>
    <p><strong>訂單總額 NT$ {order.total}</strong></p>
    {order.lookupToken && <p><a href={shopUrl('/order-status/#'+order.lookupToken)}>查詢訂單進度</a> · 可收藏此專屬連結</p>}
    <a href={shopUrl('/#collection')}>繼續逛新品</a>
  </section>;
}
