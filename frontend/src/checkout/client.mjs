import {isDemo} from '../demo/config.mjs';
import {readData} from '../inventory/client.mjs';
export const pendingKey=isDemo?'little-me:demo:checkout:v1':'little-me:checkout:v1';
export async function submitOrder(attempt) {
  if(isDemo){const {demoCheckout}=await import('../demo/catalog.mjs');return demoCheckout(attempt)}
  const csrf=await readData('/api/v1/auth/csrf');
  return readData('/api/v1/storefront/checkout',{method:'POST',headers:{'Content-Type':'application/json',[csrf.headerName]:csrf.token,'Idempotency-Key':attempt.key},body:JSON.stringify(attempt.payload)});
}
