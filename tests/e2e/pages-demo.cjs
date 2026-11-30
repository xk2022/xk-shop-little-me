const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('request',request=>{if(new URL(request.url()).pathname.startsWith('/api/'))errors.push(request.url())});
    await page.goto(process.argv[2],{waitUntil:'networkidle'});
    await page.locator('#collection a').first().click();
    await page.getByRole('heading',{name:'奶油羅紋針織衫'}).waitFor();
    assert(await page.locator('.product').evaluate(img=>img.complete && img.naturalWidth>0));
    assert(await page.getByRole('table').isVisible());
    await page.getByRole('button',{name:'灰杏'}).click();
    assert(await page.getByRole('button',{name:'M · 售完'}).isDisabled());
    await page.getByRole('button',{name:'S · 有貨'}).click();
    await page.getByRole('button',{name:'加入購物袋'}).click();
    await page.getByRole('link',{name:/查看購物袋/}).click();
    await page.getByRole('button',{name:'送出測試訂單'}).click();
    await page.getByRole('heading',{name:'測試訂單已建立'}).waitFor();
    const receipt = await page.locator('main').innerText();
    assert.match(receipt, /DEMO-[A-F0-9]{8}/);
    assert.match(receipt, /奶油羅紋針織衫（灰杏 \/ S） × 1/);
    assert.match(receipt, /訂單總額 NT\$ 955/);
    assert.match(receipt, /模擬交易，未收款/);
    assert.deepEqual(errors,[]);
    console.log('390px mobile: product, chart, sold-out SKU, bag and offline receipt passed');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
