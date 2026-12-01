'use client';
import {isDemo,shopUrl} from '../../src/demo/config.mjs';
import Receipt from '../../src/checkout/Receipt';
import {useEffect,useRef,useState} from 'react';
import {getCart,saveCart} from '../../src/cart/cart.mjs';
import {submitOrder,pendingKey} from '../../src/checkout/client.mjs';
import {readData} from '../../src/inventory/client.mjs';
export default function Bag(){
  const [rows,setRows]=useState([]),[policy,setPolicy]=useState(null),[attempt,setAttempt]=useState(null),[busy,setBusy]=useState(false),[receipt,setReceipt]=useState(null),[message,setMessage]=useState('');
  const submitting=useRef(false);
  const mode=isDemo?'DEMO':policy?.mode;
  const formalTest=mode==='FORMAL' && process.env.NEXT_PUBLIC_FORMAL_STG_TEST==='1';
  const allowed=mode==='DEMO'||mode==='PILOT'||formalTest;
  const retryAllowed=allowed && (attempt?.mode===mode || (mode==='DEMO' && !attempt?.mode));
  useEffect(()=>{setRows(getCart());setAttempt(JSON.parse(sessionStorage.getItem(pendingKey)||'null'));(isDemo?import('../../src/demo/catalog.mjs').then(m=>m.demoPolicy):readData('/api/v1/storefront/shipping-policy')).then(setPolicy).catch(()=>setMessage('目前僅開放瀏覽，結帳尚未開放。'))},[]);
  function change(rows){saveCart(rows);setRows(rows)}
  async function send(current){
    if(submitting.current||!allowed||!(current.mode===mode||(mode==='DEMO'&&!current.mode)))return;
    submitting.current=true;
    setBusy(true);setMessage('');
    try{
      const result=await submitOrder(current);
      sessionStorage.removeItem(pendingKey);setAttempt(null);change([]);setReceipt(result);
    }catch(error){
      setMessage(error.message);
      if(error.status>=400 && error.status<500 && ![408,429].includes(error.status)){sessionStorage.removeItem(pendingKey);setAttempt(null)}
    }finally{submitting.current=false;setBusy(false)}
  }
  function checkout(e){
    e.preventDefault();if(submitting.current||attempt||!allowed)return;
    const customer=Object.fromEntries(new FormData(e.currentTarget));
    const current={mode,key:crypto.randomUUID(),payload:{customer,items:rows.map(({variantId,quantity})=>({variantId,quantity,fulfillmentType:'STOCK'}))}};
    sessionStorage.setItem(pendingKey,JSON.stringify(current));setAttempt(current);void send(current);
  }
  const subtotal=rows.reduce((n,r)=>n+r.price*r.quantity,0);
  return <main className="bag"><h1>購物袋</h1>{receipt?<Receipt order={receipt}/>:<>
    {rows.map(r=><section key={r.variantId}><h3>{r.name}</h3><p>{r.color} / {r.size} · NT$ {r.price}</p><button aria-label="減少一件" disabled={busy||!!attempt} onClick={()=>change(rows.flatMap(item=>item!==r?[item]:r.quantity>1?[{...r,quantity:r.quantity-1}]:[]))}>−</button> {r.quantity} <button aria-label="增加一件" disabled={busy||!!attempt} onClick={()=>change(rows.map(item=>item===r?{...r,quantity:r.quantity+1}:item))}>＋</button></section>)}
    {!rows.length && <p>購物袋目前是空的。<a href={shopUrl('/')}>逛新品 ↗</a></p>}
    {rows.length>0 && policy && <p>商品 NT$ {subtotal} · 運費 NT$ {subtotal>=policy.freeShippingThreshold?0:policy.shippingFee}</p>}
    {mode==='FORMAL' && !formalTest && <p>正式結帳尚未開放，付款及配送政策待確認。</p>}
    {attempt&&!retryAllowed&&<p>原訂單模式無法確認，請聯絡店主核對，勿重複下單。</p>}
    {attempt?<button className="primary" disabled={busy||!retryAllowed} onClick={()=>send(attempt)}>重試原訂單</button>:rows.length>0 && policy && allowed && <form onSubmit={checkout}><h2>{formalTest?'正式流程驗收（測試環境）':'測試結帳'}</h2><p>{isDemo?'使用範例收件人，無須填寫個資。':formalTest?'僅使用合成資料，不收款、不寄送。':'請使用示意資料，本次不收款、不寄送。'}</p>{!isDemo && [['name','收件人','text'],['phone','電話','tel'],['email','電子信箱','email'],['store','取貨門市','text']].map(([key,label,type])=><label key={key}>{label}<input required name={key} type={type}/></label>)}<button className="primary" disabled={busy}>{formalTest?'送出驗收訂單':'送出測試訂單'}</button></form>}
    <p role="status">{message}</p></>}</main>;
}
