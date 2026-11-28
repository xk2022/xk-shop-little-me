'use client';
import {shopUrl} from '../demo/config.mjs';
import {useState} from 'react';
import {getCart,saveCart,addVariant} from '../cart/cart.mjs';
export default function Options({product}) {
  const variants=product.variants;
  const [color,setColor]=useState(variants[0].color),[size,setSize]=useState(''),[message,setMessage]=useState('');
  const selection=variants.find(v=>v.color===color && v.size===size);
  function add(){try{saveCart(addVariant(getCart(),product,selection));setMessage('已加入購物袋')}catch(e){setMessage(e.message)}}
  return <div><fieldset><legend>顏色</legend>{[...new Set(variants.map(v=>v.color))].map(c=><button key={c} aria-pressed={color===c} onClick={()=>{setColor(c);setSize('');setMessage('')}}>{c}</button>)}</fieldset><fieldset><legend>尺寸與現貨</legend>{variants.filter(v=>v.color===color).map(v=><button key={v.id} disabled={!v.available} aria-pressed={size===v.size} onClick={()=>{setSize(v.size);setMessage('')}}>{v.size} · {v.available?'有貨':'售完'}</button>)}</fieldset><button className="primary" disabled={!selection?.available} onClick={add}>加入購物袋</button><p role="status">{message} {message==='已加入購物袋' && <a href={shopUrl('/bag/')}>查看購物袋 ↗</a>}</p></div>;
}
