// Requires running frontend + backend and an empty or disposable development DB.
// Creates explicitly labelled acceptance records; never point this at production.
import { createRequire } from 'node:module'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const require = createRequire(process.cwd()+'/frontend/package.json')
const { chromium, expect } = require('@playwright/test')
const origin = process.env.E2E_URL || 'http://localhost:5173'
const artifacts = process.cwd()+'/.local/shop-m1'
await mkdir(artifacts, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] })
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read','clipboard-write'] })
const page = await context.newPage()
const errors = []
page.on('pageerror', e => errors.push(e.message))
const stamp = Date.now().toString().slice(-9)
const style = `TEST-${stamp}`
const originalName = `驗收棉上衣 ${stamp}`
const renamed = `驗收改名棉上衣 ${stamp}`
const fixture = process.cwd()+'/scripts/fixtures/test-shirt.png'
async function api(path, method='GET', data) {
  let headers = {}
  if (method !== 'GET') {
    const token = (await (await context.request.get(`${origin}/api/v1/auth/csrf`)).json()).data
    headers = { [token.headerName]:token.token }
  }
  const response = await context.request.fetch(`${origin}/api/v1${path}`, { method, data, headers })
  const json = await response.json()
  assert.equal(response.ok(), true, JSON.stringify(json))
  assert.equal(json.code,'0000')
  return json.data
}
async function go(name) {
  const target = page.locator('.sidebar nav').getByRole('button',{name:new RegExp(`^${name}`)})
  const menu=page.getByRole('button',{name:'開啟導覽'})
  if (await menu.isVisible() && !await page.locator('.sidebar').evaluate(el=>el.classList.contains('open'))) await menu.click()
  await target.click()
  await expect(page.locator('.page-heading h1')).toHaveText(name)
}
async function noOverflow() {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),'page has horizontal overflow')
}
async function saveDialog(name) {
  const d = page.getByRole('dialog')
  await d.getByRole('button',{name,exact:true}).click()
  await expect(d).toHaveCount(0)
}
try {
  await page.goto(origin)
  await page.getByLabel('店家帳號',{exact:true}).fill(process.env.ADMIN_USERNAME || 'owner')
  await page.getByLabel('密碼',{exact:true}).fill(process.env.ADMIN_PASSWORD || 'local-change-me')
  await page.getByRole('button',{name:'登入店家後台'}).click()
  await expect(page.getByRole('heading',{name:'今天，也一起好好經營。'})).toBeVisible()
  await noOverflow()
  await go('商品管理')
  await page.getByRole('button',{name:'新增商品',exact:true}).first().click()
  let d=page.getByRole('dialog')
  await d.getByLabel('款號 *',{exact:true}).fill(style)
  await d.getByLabel('款名 *',{exact:true}).fill(originalName)
  await d.getByLabel('商品描述').fill('自動化驗收資料；照片是合成測試素材，不是 V1 原照片。')
  await d.getByLabel('上傳照片',{exact:true}).setInputFiles(fixture)
  await expect(d.getByAltText('已上傳照片預覽')).toBeVisible()
  const chartPage=await browser.newPage({viewport:{width:400,height:140}})
  await chartPage.setContent('<h2>Size guide / cm</h2><table><tr><th>Size</th><th>Length</th></tr><tr><td>S</td><td>52</td></tr><tr><td>M</td><td>55</td></tr></table>')
  await d.getByLabel('上傳尺寸表',{exact:true}).setInputFiles({name:'size.png',mimeType:'image/png',buffer:await chartPage.screenshot()})
  await expect(d.getByAltText('已上傳尺寸表')).toBeVisible()
  await chartPage.close()
  await d.getByLabel('售價（選填）').fill('680')
  await d.getByLabel('SKU *',{exact:true}).fill(`${style}-S`)
  await d.getByLabel('顏色 *',{exact:true}).fill('橄欖綠')
  await d.getByLabel('尺寸 *',{exact:true}).fill('S')
  await d.getByRole('button',{name:'新增規格',exact:true}).click()
  await d.getByLabel('SKU *',{exact:true}).nth(1).fill(`${style}-M`)
  await d.getByLabel('顏色 *',{exact:true}).nth(1).fill('橄欖綠')
  await d.getByLabel('尺寸 *',{exact:true}).nth(1).fill('M')
  for (const [index,size] of ['S','M'].entries()){
    await d.getByRole('button',{name:'新增規格',exact:true}).click()
    await d.getByLabel('SKU *',{exact:true}).nth(index+2).fill(style+'-cream-'+size)
    await d.getByLabel('顏色 *',{exact:true}).nth(index+2).fill('奶油白')
    await d.getByLabel('尺寸 *',{exact:true}).nth(index+2).fill(size)
  }
  await saveDialog('儲存商品')
  const card = page.locator('.product-card').filter({hasText:style})
  await card.getByRole('button',{name:`預覽 ${originalName}`}).click()
  await expect(page.getByRole('dialog').getByRole('heading',{name:originalName})).toBeVisible()
  await page.getByRole('button',{name:'關閉視窗'}).click()
  await card.getByRole('button',{name:'編輯商品'}).click()
  await page.getByRole('dialog').getByLabel('發布狀態').selectOption('PUBLISHED')
  await saveDialog('儲存商品')
  let product=(await api('/admin/products')).find(p=>p.styleNo===style)
  assert.equal(product.variants.length,4)
  const photo=product.photoUrl
  assert.equal((await context.request.get(origin+photo)).status(),200)
  await go('庫存與紀錄')
  for(const variant of product.variants) {
    await page.getByRole('button',{name:'記錄庫存異動',exact:true}).click()
    d=page.getByRole('dialog')
    await d.getByLabel('商品規格 *',{exact:true}).selectOption(String(variant.id))
    await d.getByLabel('本次入庫數量 *',{exact:true}).fill('3')
    await d.getByLabel('異動說明 *',{exact:true}).fill('驗收期初入庫')
    await saveDialog('儲存異動')
  }
  await noOverflow()
  await page.screenshot({path:artifacts+'/mobile-admin-inventory.png',fullPage:true})
  await go('穿搭編輯')
  for(let i=1;i<=1;i++) {
    await page.getByRole('button',{name:'新增穿搭',exact:true}).first().click()
    d=page.getByRole('dialog')
    await d.getByLabel('穿搭名稱 *',{exact:true}).fill(`驗收日常 ${stamp}-${i}`)
    await d.locator('input[type=file]').setInputFiles(fixture)
    await expect(d.getByAltText('已上傳照片預覽')).toBeVisible()
    await d.getByLabel('試穿身高（選填）').fill('153 cm')
    await d.getByLabel('試穿尺寸（選填）').fill('S')
    await d.getByLabel('搭配筆記').fill('驗收：兩套穿搭共用同一件商品')
    await d.getByLabel('顯示順序').fill(String(i))
    await d.getByLabel('發布狀態').selectOption('PUBLISHED')
    await d.locator('.look-product').filter({hasText:style}).locator('input[type=checkbox]').first().check()
    await saveDialog('儲存穿搭')
  }
  const shopper=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const storefront=await shopper.newPage()
  storefront.on('pageerror',error=>errors.push(error.message))
  await storefront.goto('http://127.0.0.1:3000')
  await storefront.locator('#collection').getByRole('link',{name:new RegExp(originalName)}).click()
  await expect(storefront.getByText(/身高 153 cm · 著用 S/)).toBeVisible()
  const productUrl=storefront.url()
  const chart=storefront.getByAltText('商品尺寸表，點圖可放大')
  await expect(chart).toBeVisible()
  assert(await chart.evaluate(img=>img.complete && img.naturalWidth>0))
  for(const color of ['橄欖綠','奶油白']){
    await storefront.getByRole('button',{name:color,exact:true}).click()
    for(const size of ['S','M']) await expect(storefront.getByRole('button',{name:size+' · 有貨'})).toBeEnabled()
  }
  const last=product.variants[3]
  await api('/admin/inventory/adjust','POST',{variantId:last.id,quantity:0,reason:'COUNT',expectedStock:3,note:'M1 盤點售罄'})
  await storefront.reload()
  await storefront.getByRole('button',{name:'奶油白'}).click()
  await expect(storefront.getByRole('button',{name:'M · 售完'})).toBeDisabled()
  await storefront.getByRole('button',{name:'S · 有貨'}).click()
  assert(await storefront.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await storefront.screenshot({path:artifacts+'/mobile-product.png',fullPage:true})
  await storefront.getByRole('button',{name:'加入購物袋'}).click()
  await storefront.getByRole('link',{name:/查看購物袋/}).click()
  for(const [label,value] of [['收件人','M1 測試'],['電話','0900000000'],['電子信箱','m1@example.com'],['取貨門市','示意門市']]) await storefront.getByLabel(label).fill(value)
  await storefront.getByRole('button',{name:'送出測試訂單'}).click()
  await expect(storefront.getByRole('heading',{name:'測試訂單已建立'})).toBeVisible()
  const order=(await api('/admin/orders')).find(order=>order.items?.some(item=>item.sku===product.variants[2].sku))
  assert(order,'店主必須能看到同一張訂單')
  await expect(storefront.getByText('訂單編號 '+order.orderNo)).toBeVisible()
  await expect(storefront.getByText('付款狀態：模擬交易，未收款')).toBeVisible()
  assert.equal(order.status,'CONFIRMED')
  assert.equal(order.paymentStatus,'TEST_ONLY')
  const purchased=order.items.find(item=>item.sku===product.variants[2].sku)
  assert.equal(purchased.quantity,1)
  const getBalance=async()=>(await api('/admin/inventory?q='+encodeURIComponent(purchased.sku))).find(v=>v.id===purchased.variantId).stock
  assert.equal(await getBalance(),2)
  await storefront.screenshot({path:artifacts+'/mobile-m2-receipt.png',fullPage:true})
  await page.reload()
  await expect(page.getByRole('heading',{name:'今天，也一起好好經營。'})).toBeVisible()
  await go('IG 手動接單')
  await page.getByRole('textbox',{name:'搜尋接單'}).fill(order.orderNo)
  const orderRow=page.getByRole('row').filter({hasText:order.orderNo})
  await orderRow.getByRole('button',{name:'查看'}).click()
  const orderDialog=page.getByRole('dialog')
  await expect(orderDialog.getByText('SKU '+purchased.sku,{exact:true})).toBeVisible()
  await expect(orderDialog.getByText('此為測試訂單，尚未進行付款。')).toBeVisible()
  await orderDialog.getByRole('button',{name:'取消接單並回補'}).click()
  await expect(orderDialog.getByText('已取消',{exact:true})).toBeVisible()
  assert.equal(await getBalance(),3)
  await page.screenshot({path:artifacts+'/mobile-m2-cancelled.png',fullPage:true})
  await api('/admin/orders/'+order.id+'/cancel','POST')
  assert.equal((await api('/admin/orders/'+order.id)).status,'CANCELLED')
  assert.equal(await getBalance(),3)
  const desktop=await browser.newContext({viewport:{width:1440,height:900}})
  const adminDesktop=await desktop.newPage()
  adminDesktop.on('pageerror',error=>errors.push(error.message))
  await adminDesktop.goto(origin)
  await adminDesktop.getByLabel('店家帳號',{exact:true}).fill(process.env.ADMIN_USERNAME || 'owner')
  await adminDesktop.getByLabel('密碼',{exact:true}).fill(process.env.ADMIN_PASSWORD || 'local-change-me')
  await adminDesktop.getByRole('button',{name:'登入店家後台'}).click()
  await expect(adminDesktop.getByRole('heading',{name:'今天，也一起好好經營。'})).toBeVisible()
  await adminDesktop.locator('.sidebar nav').getByRole('button',{name:/^商品管理/}).click()
  await expect(adminDesktop.locator('.product-card').filter({hasText:style})).toBeVisible()
  assert(await adminDesktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await adminDesktop.screenshot({path:artifacts+'/desktop-admin-product.png',fullPage:true})
  const shopDesktop=await desktop.newPage()
  shopDesktop.on('pageerror',error=>errors.push(error.message))
  await shopDesktop.goto(productUrl)
  await expect(shopDesktop.getByRole('heading',{name:originalName,exact:true})).toBeVisible()
  await expect(shopDesktop.getByAltText('商品尺寸表，點圖可放大')).toBeVisible()
  await shopDesktop.getByRole('button',{name:'奶油白'}).click()
  await expect(shopDesktop.getByRole('button',{name:'M · 售完'})).toBeDisabled()
  assert(await shopDesktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await shopDesktop.screenshot({path:artifacts+'/desktop-product.png',fullPage:true})
  await desktop.close()
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({productId:product.id,skuCount:4,orderNo:order.orderNo,viewport:'390x844'}))
} finally { await browser.close() }
