'use client';
import {useEffect, useState} from 'react';
import {readData} from '../../src/inventory/client.mjs';

export default function OrderStatus() {
  const [revision, setRevision] = useState(0);
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState('正在查詢…');
  useEffect(() => {
    let active = true;
    async function refresh() {
      const token = location.hash.slice(1);
      if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) {
        setMessage('請使用結帳收據上的專屬查詢連結。');
        return;
      }
      try {
        const csrf = await readData('/api/v1/auth/csrf');
        const result = await readData('/api/v1/storefront/order-status', {
          method:'POST', headers:{'Content-Type':'application/json',[csrf.headerName]:csrf.token},
          body:JSON.stringify({token})
        });
        if (active) {setOrder(result); setMessage('');}
      } catch {
        if (active) setMessage('無法取得訂單，請核對連結後重試。');
      }
    }
    const changed = () => setRevision(value => value+1);
    window.addEventListener('hashchange', changed);
    setOrder(null);
    setMessage('正在查詢…');
    void refresh();
    return () => {active=false; window.removeEventListener('hashchange',changed);};
  }, [revision]);
  return <main className="bag"><h1>訂單進度</h1>
    <p role="status">{message}</p>
    {order && <section><h2>{order.orderNo}</h2>
      <p>{order.paymentStatus==='REFUNDED'?'已退款':order.paymentStatus==='UNPAID'?'尚未付款':order.paymentStatus==='PAID'?'已付款':order.simulatedPaidAt?'已確認模擬付款':'尚無模擬付款紀錄'}</p>
      <p>{order.status==='CANCELLED'?'訂單已取消':order.shippedAt?'已出貨':order.pickedAt?'已揀貨':'待揀貨'}</p>
      {order.trackingNumber && <p>物流單號 {order.trackingNumber}</p>}
    </section>}
    <button className="primary" onClick={()=>setRevision(value=>value+1)}>更新進度</button>
  </main>;
}
