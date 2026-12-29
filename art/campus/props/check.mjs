import { chromium,expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const folder=resolve(process.argv[2] || 'art/scratch/props')
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'chrome':undefined)})
try {
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(resolve(folder,'校园场景道具库.html')).href)
  const view=page.locator('canvas')
  await expect(page.locator('#status')).toBeHidden({timeout:15000})
  await expect(page.locator('.tile')).toHaveCount(16)
  const manifest=JSON.parse(await readFile('public/assets/campus/xiaoxiang/props/catalog.json','utf8'))
  const before=await view.screenshot()
  await page.locator('#plus').click()
  expect((await view.screenshot()).equals(before)).toBe(false)
  await page.locator('#reset').click()
  await page.mouse.click(588,310)
  await expect(page.locator('h2')).toHaveText('常绿乔木')
  await page.locator('#overview').click()
  await page.locator('#query').fill('自行车')
  await expect(page.locator('[data-id=bike]')).toBeVisible()
  await page.locator('#category').selectOption('校园绿化')
  await expect(page.locator('#empty')).toBeVisible()
  await page.locator('#clear').click()
  await page.locator('#hit').click()
  await expect(page.locator('#metrics')).toContainText('36 个碰撞框')
  for(const level of ['near','far']){
    await page.locator('#'+level).click()
    await expect(page.locator('#'+level)).toHaveAttribute('aria-pressed','true')
    for(const item of manifest.assets){
      await page.locator('[data-id='+item.id+']').click()
      await expect(page.locator('h2')).toHaveText(item.name)
      const metrics=page.locator('#metrics')
      await expect(metrics).toContainText(item[level].triangles.toLocaleString('en-US')+' 三角面')
      await expect(metrics).toContainText(item.colliders.length+' 个碰撞框')
    }
    await page.locator('#overview').click()
    await expect(page.locator('#metrics')).toContainText('36 个碰撞框')
    const ready=page.waitForEvent('download')
    await page.locator('#save').click()
    const download=await ready
    const expected=await readFile(resolve(folder,level==='near'?'walk.glb':'walk-far.glb'))
    expect((await readFile(await download.path())).equals(expected)).toBe(true)
  }
  await page.setViewportSize({width:390,height:844})
  await page.locator('[data-id=lamp]').click()
  await expect(page.locator('h2')).toHaveText('双头路灯')
  expect(await page.evaluate(()=>document.body.scrollWidth<=innerWidth)).toBe(true)
  expect(errors).toEqual([])
  console.log('Offline preview passed: 16 props × 2 LODs, sample picking, bounds, filters, zoom, downloads and mobile layout.')
} finally { await browser.close() }
