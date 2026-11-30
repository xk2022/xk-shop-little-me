import {shopUrl,isDemo} from '../src/demo/config.mjs';
import {connection} from 'next/server';
import {publicData} from '../src/inventory/client.mjs';

export default async function Home() {
  if (!isDemo) await connection();
  const products = await publicData('catalog').catch(() => null);
  const lead = products?.find(product => product.photoUrl);
  return <main><section className="hero"><div><p className="kicker">Little Me / Petite wardrobe</p><h1>小個子的<br/><em>日常衣櫥</em></h1><a href="#collection" className="line">逛本期新品 ↓</a></div>{lead && <a className="cover" href={shopUrl('/products/'+lead.id+'/')}><img src={lead.photoUrl} alt={lead.name}/><span>{lead.name} ↗</span></a>}</section><section id="collection"><h2>本期新品</h2>{products===null?<p role="alert">商品暫時無法載入，請稍後重新整理。</p>:!products.length?<p>新品準備中。</p>:<div className="grid">{products.map(p=><a key={p.id} href={shopUrl('/products/'+p.id+'/')}>{p.photoUrl?<img src={p.photoUrl} alt={p.name}/>:<div className="placeholder">Little Me</div>}<h3>{p.name}</h3><p>NT$ {p.price}</p></a>)}</div>}</section></main>;
}
