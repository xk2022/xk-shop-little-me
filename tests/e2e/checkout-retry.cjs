const {chromium} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}});
    await page.addInitScript(() => {
      if (!localStorage.getItem('little-me:bag:v1')) {
        localStorage.setItem('little-me:bag:v1', JSON.stringify([
          {variantId: 12, name: '針織衫', price: 890, color: '灰杏', size: 'S', quantity: 2}
        ]));
      }
    });
    const attempts = [];
    let mode = 'PILOT';
    await page.route('**/api/v1/**', async route => {
      const path = new URL(route.request().url()).pathname;
      const ok = data => route.fulfill({json: {code: '0000', data}});
      if (path.endsWith('/csrf')) return ok({headerName: 'X-CSRF', token: 'test'});
      if (path.endsWith('/shipping-policy')) return ok({mode, freeShippingThreshold: 2000, shippingFee: 65});
      assert.equal(path, '/api/v1/storefront/checkout');
      const request = route.request();
      attempts.push({key: request.headers()['idempotency-key'], payload: request.postDataJSON()});
      if (attempts.length === 1) return route.fulfill({status: 400, json: {message: '庫存不足，請調整數量'}});
      if (attempts.length === 2) return route.abort('failed');
      return ok({orderNo: 'TEST-123', status: 'CONFIRMED', paymentStatus: 'TEST_ONLY',
        items: [{productName: '針織衫', variantId: 12, color: '灰杏', size: 'S', quantity: 1, lineTotal: 890}],
        subtotal: 890, shippingFee: 65, total: 955});
    });
    await page.goto('http://localhost:3090/bag');
    async function checkout() {
      for (const [label, value] of Object.entries({收件人:'測試', 電話:'0900000000', 電子信箱:'test@example.com', 取貨門市:'示意門市'})) {
        await page.getByLabel(label).fill(value);
      }
      await page.getByRole('button', {name: '送出測試訂單'}).click();
    }
    await checkout();
    await page.getByText('庫存不足，請調整數量').waitFor();
    await page.getByRole('button', {name: '減少一件'}).click();
    await checkout();
    await page.waitForFunction(() => { const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='重試原訂單'); return b && !b.disabled; });
    assert.equal(attempts.length, 2);
    mode = 'FORMAL';
    await page.reload();
    await page.getByText('正式結帳尚未開放，付款及配送政策待確認。').waitFor();
    assert.equal(await page.getByRole('button', {name: '重試原訂單'}).isDisabled(), true);
    assert.equal(attempts.length, 2);
    mode = 'UNKNOWN';
    await page.reload();
    await page.getByText('原訂單模式無法確認，請聯絡店主核對，勿重複下單。').waitFor();
    assert.equal(await page.getByRole('button', {name: '重試原訂單'}).isDisabled(), true);
    mode = 'PILOT';
    await page.reload();
    await page.getByRole('button', {name: '重試原訂單'}).click();
    await page.getByText('訂單編號 TEST-123').waitFor();
    assert.notEqual(attempts[0].key, attempts[1].key);
    assert.ok(attempts[1].key);
    assert.deepEqual(attempts[1].payload.items, [{variantId:12, quantity:1, fulfillmentType:'STOCK'}]);
    assert.deepEqual(attempts[1], attempts[2]);
    assert.equal(await page.evaluate(() => localStorage.getItem('little-me:bag:v1')), '[]');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
