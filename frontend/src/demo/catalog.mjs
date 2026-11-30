import {shopUrl} from './config.mjs';

const styles = [
  ['奶油羅紋針織衫','奶油','灰杏',890,'細羅紋與微落肩剪裁，搭配高腰褲穿出俐落比例。','衣長','胸寬',49,50],
  ['淺杏直筒長褲','淺杏','墨灰',1080,'留出腳踝的九分長度，腰頭與大腿保有活動空間。','褲長','腰寬',86,32],
  ['霧白亞麻襯衫','霧白','鼠尾草',980,'寬鬆短版的日常罩衫，可單穿也可敞開搭配背心。','衣長','胸寬',53,52],
];
export const demoProducts = styles.map(([name,color,second,price,description,length,width,a,b],index)=>{
  const id=index+1;
  return {id,name,description,price,styleNo:'LM-0'+id,photoUrl:shopUrl('/demo/product-0'+id+'.jpg'),
    chart:{headers:['尺寸',length+' (cm)',width+' (cm)'],rows:[['S',a,b],['M',a+2,b+2]]},
    variants:[color,second].flatMap((color,i)=>['S','M'].map((size,j)=>({id:id*10+i*2+j,sku:'LM-'+id+'-'+i+'-'+size,color,size,available:i+j!==2})))};
});
export const demoLooks=demoProducts.map(p=>({id:p.id,items:[{productId:p.id}],tryOnHeight:'153 cm',tryOnSize:'S',lengthNote:['衣襬落在腰線','褲腳落在腳踝上方','衣襬可紮入腰頭'][p.id-1]}));
export const demoPolicy={shippingFee:65,freeShippingThreshold:2000};
export function demoCheckout(attempt) {
  const items = attempt.payload.items.map(({variantId, quantity}) => {
    const product = demoProducts.find(p => p.variants.some(v => v.id === variantId));
    const variant = product?.variants.find(v => v.id === variantId);
    if (!variant?.available || !Number.isSafeInteger(quantity) || quantity <= 0) {
      throw Object.assign(new Error('請重新確認購物袋品項'), {status: 400});
    }
    return {variantId, productName: product.name, color: variant.color, size: variant.size,
      quantity, lineTotal: product.price * quantity};
  });
  if (!items.length) throw Object.assign(new Error('購物袋是空的'), {status: 400});
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingFee = subtotal >= demoPolicy.freeShippingThreshold ? 0 : demoPolicy.shippingFee;
  return {orderNo: 'DEMO-' + attempt.key.slice(0,8).toUpperCase(), status: 'CONFIRMED',
    paymentStatus: 'TEST_ONLY', items, subtotal, shippingFee, total: subtotal + shippingFee};
}
