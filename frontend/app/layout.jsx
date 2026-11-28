import './style.css';
export const metadata = {title:'Little Me｜小個子衣櫥',description:'為小個子挑選的日常服飾。看版型、試穿與每一款的尺寸。'};
export default function Layout({children}) {
  return <html lang="zh-Hant"><body><header><a className="brand" href="/">Little Me<span>小個子衣櫥</span></a><nav><a href="/#collection">新品</a><a href="/bag">購物袋</a></nav></header>{children}<footer>Little Me <a href="https://www.instagram.com/little_me.1110/">Instagram ↗</a></footer></body></html>;
}
