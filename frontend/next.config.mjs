const origin = new URL(process.env.INVENTORY_ORIGIN || 'http://127.0.0.1:8090').origin;
export default {
  poweredByHeader: false,
  async rewrites() {
    const paths = ['/media/:file','/api/v1/auth/csrf','/api/v1/storefront/shipping-policy','/api/v1/storefront/checkout'];
    return paths.map(source => ({source, destination: origin + source}));
  }
};
