export const isDemo = process.env.NEXT_PUBLIC_SHOP_DEMO === '1';
export const shopBase = isDemo ? '/little-me-shop' : '';
export function shopUrl(path) {
  return shopBase + path;
}
