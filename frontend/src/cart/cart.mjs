import {isDemo} from '../demo/config.mjs';
const storageKey=isDemo?'little-me:demo:bag:v1':'little-me:bag:v1';
export function getCart() {
  const rows=JSON.parse(localStorage.getItem(storageKey)||'[]');
  return rows.filter(r=>Number.isSafeInteger(r.variantId)&&Number.isSafeInteger(r.quantity)&&r.quantity>0);
}
export function saveCart(rows) {localStorage.setItem(storageKey,JSON.stringify(rows));}
export function addVariant(rows,product,variant) {
  if(!variant?.available) throw new Error('這個規格已售完');
  const existing=rows.find(r=>r.variantId===variant.id);
  if(existing) return rows.map(r=>r===existing?{...r,quantity:r.quantity+1}:r);
  return [...rows,{variantId:variant.id,name:product.name,color:variant.color,size:variant.size,price:product.price,quantity:1}];
}
