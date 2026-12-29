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
  const keys = await page.locator('html').getAttribute('data-keys')
  for (let n = 0; n < 10; n++) {
    await page.evaluate(() => document.exitPointerLock())
    await expect(body).toHaveAttribute('data-phase', 'paused')
    // Chromium can throttle a burst of real pointer-lock requests.
    await expect(async () => {
      if (await body.getAttribute('data-phase') === 'paused') {
        await page.getByRole('button', { name: '继续游戏' }).click()
      }
      await expect(body).toHaveAttribute('data-phase', 'playing', { timeout: 700 })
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

test('拒绝锁鼠后可重试', async ({ page }) => {
  await page.addInitScript(() => {
    const lock = HTMLCanvasElement.prototype.requestPointerLock
    HTMLCanvasElement.prototype.requestPointerLock = function () {
      HTMLCanvasElement.prototype.requestPointerLock = lock
      return Promise.reject(new Error('Denied'))
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: '开始破坏' }).click()
  await expect(page.getByRole('alert')).toContainText('鼠标')
  await page.getByRole('button', { name: '开始破坏' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-phase', 'playing')
})
