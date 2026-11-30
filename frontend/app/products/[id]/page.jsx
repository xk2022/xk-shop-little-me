import {shopUrl,isDemo} from '../../../src/demo/config.mjs';
import {connection} from 'next/server';
import {notFound} from 'next/navigation';
import {publicData} from '../../../src/inventory/client.mjs';
import Options from '../../../src/catalog/Options';
export const generateStaticParams = isDemo ? async function generateStaticParams() {
  const products=await publicData('catalog');
  return products.map(p=>({id:String(p.id)}));
} : undefined;
export default async function ProductPage({params}) {
  // Real inventory is request-time data; static Showcase uses only its offline catalog.
  if (!isDemo) await connection();
  const {id}=await params;
  if(!/^[1-9]\d*$/.test(id)) notFound();
  const [product,looks]=await Promise.all([
    publicData('products/'+id).catch(error=>{if(error.status===404) notFound(); throw error}),
    publicData('looks')
  ]);
  if (!(product.price>0) || !product.variants.length) notFound();
  const fits=looks.filter(look=>look.items.some(i=>String(i.productId)===id && !i.stylingOnly) && (look.tryOnHeight||look.tryOnSize||look.lengthNote));
  return <main><a className="line" href={shopUrl('/#collection')}>← 本期新品</a><article className="detail"><div>{product.photoUrl && <img className="product" src={product.photoUrl} alt={product.name}/>}</div><div><p className="kicker">{product.styleNo}</p><h1>{product.name}</h1><p>NT$ {product.price}</p><p>{product.description}</p><Options product={product}/><section><h2>試穿筆記</h2>{fits.length?fits.map(l=><p key={l.id}>{[l.tryOnHeight && '身高 '+l.tryOnHeight,l.tryOnSize && '著用 '+l.tryOnSize,l.lengthNote].filter(Boolean).join(' · ')}</p>):<p>尚無試穿紀錄</p>}</section><section><h2>尺寸表</h2>{product.chart?<table><thead><tr>{product.chart.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{product.chart.rows.map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table>:product.sizeChartUrl?<a href={product.sizeChartUrl}><img className="chart" alt="商品尺寸表，點圖可放大" src={product.sizeChartUrl}/></a>:<p>店主尚未提供尺寸表</p>}</section></div></article></main>;
}
