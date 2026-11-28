import {isDemo} from '../demo/config.mjs';
export async function readData(url, options = {}) {
  const response = await fetch(url, {cache:'no-store', ...options});
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.code !== '0000') {
    const error = new Error(result.message || '店舖服務暫時無法連線');
    error.status = response.status;
    throw error;
  }
  return result.data;
}

export async function publicData(path) {
  if(isDemo){
    const {demoProducts,demoLooks}=await import('../demo/catalog.mjs');
    if(path==='catalog') return demoProducts;
    if(path==='looks') return demoLooks;
    const product=demoProducts.find(p=>path==='products/'+p.id);
    if(product)return product;
    const error=new Error('找不到商品');error.status=404;throw error;
  }
  return readData(new URL('/api/v1/public/' + path, process.env.INVENTORY_ORIGIN || 'http://127.0.0.1:8090'));
}
