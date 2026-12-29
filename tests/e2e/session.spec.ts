import { test, expect } from '@playwright/test'

test('音频不可用时仍能进入，暂停恢复十轮不重复绑定输入', async ({ page }) => {
  await page.addInitScript(() => {
    window.AudioContext.prototype.resume = () => Promise.reject(new Error('Denied'))
    const original = window.addEventListener
    let keys = 0
    window.addEventListener = function (type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) {
      if (type === 'keydown') document.documentElement.dataset.keys = String(++keys)
      return original.call(window, type, listener, options)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: '开始破坏' }).click()
  const body = page.locator('body')
  await expect(body).toHaveAttribute('data-phase', 'playing')
  const locked = () => page.evaluate(() => document.pointerLockElement?.id === 'world')
  await expect.poll(locked).toBe(true)
  const keys = await page.locator('html').getAttribute('data-keys')
  for (let n = 0; n < 10; n++) {
    await page.evaluate(() => document.exitPointerLock())
    await expect(body).toHaveAttribute('data-phase', 'paused')
    // Chromium can throttle a burst of real pointer-lock requests.
    await expect(async () => {
      if (await body.getAttribute('data-phase') === 'playing') await page.keyboard.press('Escape')
      await page.getByRole('button', { name: '继续游戏' }).click()
      await expect(body).toHaveAttribute('data-phase', 'playing', { timeout: 700 })
      await expect.poll(locked, {timeout:700}).toBe(true)
    }).toPass({ timeout: 15_000, intervals: [1100, 2500, 4000] })
  }
  expect(await page.locator('html').getAttribute('data-keys')).toBe(keys)
  await expect(page.locator('canvas')).toHaveCount(1)
})

test('不支持 WebGL 2 时说明原因', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('WebGL 2')
})

test('拒绝锁鼠后直接拖动瞄准，暂停后可以重新锁定', async ({ page }) => {
  await page.addInitScript(() => {
    const lock = HTMLCanvasElement.prototype.requestPointerLock
    HTMLCanvasElement.prototype.requestPointerLock = function () {
      HTMLCanvasElement.prototype.requestPointerLock = lock
      document.dispatchEvent(new Event('pointerlockerror'))
      return Promise.reject(new Error('Denied'))
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: '开始破坏' }).click()
  const body = page.locator('body')
  await expect(body).toHaveAttribute('data-phase', 'playing')
  await expect(page.getByText('按住右键拖动瞄准')).toBeVisible()
  await expect(page.locator('#count')).toHaveText('0')
  await page.mouse.move(650,350)
  await page.mouse.down({ button:'right' })
  await page.mouse.move(562,414,{ steps:4 })
  await page.mouse.up({ button:'right' })
  await page.mouse.move(840,170)
  await page.mouse.click(840,170)
  await expect(page.locator('#notice')).toHaveText('玻璃碎裂')
  await page.getByRole('button', { name:'暂停' }).click()
  await expect(body).toHaveAttribute('data-phase', 'paused')
  await page.getByRole('button', { name:'继续游戏' }).click()
  await expect.poll(() => page.evaluate(() => document.pointerLockElement?.id)).toBe('world')
  await expect(page.getByText('按住右键拖动瞄准')).toBeHidden()
  await page.evaluate(() => document.exitPointerLock())
  await expect(body).toHaveAttribute('data-phase', 'paused')
})

test('浏览器缺少锁定接口时仍可开始、切换、射击、复原和失焦暂停', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', {value:undefined}))
  await page.goto('/')
  await page.getByRole('button', {name:'开始破坏'}).click()
  const body = page.locator('body')
  await expect(body).toHaveAttribute('data-phase','playing')
  await page.keyboard.press('v')
  await expect(page.locator('#view')).toHaveText('第一人称')
  await page.mouse.click(750,400)
  await expect(page.locator('#count')).not.toHaveText('0')
  await page.keyboard.press('r')
  await expect(page.locator('#count')).toHaveText('0')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(body).toHaveAttribute('data-phase','paused')
  await page.getByRole('button', {name:'继续游戏'}).click()
  await expect(body).toHaveAttribute('data-phase','playing')
  await page.keyboard.press('Escape')
  await expect(body).toHaveAttribute('data-phase','paused')
  await expect(page.locator('#count')).toHaveText('0')
})

test('勾选拖动瞄准后跳过锁定请求', async ({page}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.requestPointerLock = async () => {
      document.body.dataset.requested = 'yes'
    }
  })
  await page.goto('/')
  await page.getByRole('button', {name:'设置'}).click()
  await page.getByRole('checkbox', {name:/拖动瞄准/}).check()
  await page.getByRole('button', {name:'返回'}).click()
  await page.getByRole('button', {name:'开始破坏'}).click()
  await expect(page.getByText('按住右键拖动瞄准')).toBeVisible()
  await expect(page.locator('body')).not.toHaveAttribute('data-requested','yes')
})
