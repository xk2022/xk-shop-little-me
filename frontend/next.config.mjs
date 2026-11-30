const origin = new URL(process.env.INVENTORY_ORIGIN || 'http://127.0.0.1:8090').origin;
const demo = process.env.NEXT_PUBLIC_SHOP_DEMO === '1';
export default {
  poweredByHeader: false,
  ...(demo ? { output:'export', basePath:'/little-me-shop', trailingSlash:true } : {async rewrites() {
    const paths = ['/media/:file','/api/v1/auth/csrf','/api/v1/storefront/shipping-policy','/api/v1/storefront/checkout','/api/v1/storefront/order-status'];
    return paths.map(source => ({source, destination: origin + source}));
  }})
};
