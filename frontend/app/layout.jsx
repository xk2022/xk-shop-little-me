import {isDemo,shopUrl} from '../src/demo/config.mjs';
import './style.css';
export const metadata = {...(isDemo?{robots:{index:false,follow:false},alternates:{canonical:'https://showcase.xplorekaleidoscope.com/little-me-shop/'}}:{}),title:'Little Me｜小個子衣櫥',description:'為小個子挑選的日常服飾。看版型、試穿與每一款的尺寸。'};
export default function Layout({children}) {
  return <html lang="zh-Hant"><body><header><a className="brand" href={shopUrl('/')}>Little Me<span>小個子衣櫥</span></a><nav><a href={shopUrl('/#collection')}>新品</a><a href={shopUrl('/bag/')}>購物袋</a></nav></header>{isDemo && <aside className="demo-note">商城試用版 · 商品與價格為示意，結帳僅在此裝置模擬。</aside>}{children}<footer>Little Me <a href="https://www.instagram.com/little_me.1110/">Instagram ↗</a></footer></body></html>;
}
