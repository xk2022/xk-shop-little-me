import {isDemo} from '../demo/config.mjs';
import {readData} from '../inventory/client.mjs';
export const pendingKey=isDemo?'little-me:demo:checkout:v1':'little-me:checkout:v1';
export async function submitOrder(attempt) {
  if(isDemo){const {demoCheckout}=await import('../demo/catalog.mjs');return demoCheckout(attempt)}
  const policy=await readData('/api/v1/storefront/shipping-policy');
  if(policy.mode!==attempt.mode || !['PILOT','FORMAL'].includes(attempt.mode) || (attempt.mode==='FORMAL' && process.env.NEXT_PUBLIC_FORMAL_STG_TEST!=='1')) {
    throw new Error('交易模式已變更，請聯絡店主核對原訂單。');
  }
  const csrf=await readData('/api/v1/auth/csrf');
  return readData('/api/v1/storefront/checkout',{method:'POST',headers:{'Content-Type':'application/json',[csrf.headerName]:csrf.token,'Idempotency-Key':attempt.key,'X-Checkout-Mode':attempt.mode},body:JSON.stringify(attempt.payload)});
}
