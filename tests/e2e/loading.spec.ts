import { expect, test } from '@playwright/test'
import sounds from '../../public/assets/audio/impacts.json' with { type: 'json' }

for (const [reason, response] of [
  ['缺失', { status: 503 }],
  ['损坏', { json: {} }],
  ['超出声部上限', { json: { ...sounds, stone: { ...sounds.stone, chips: 49 } } }],
] as const) {
  test(`音效参数${reason}时可静音破坏和复原`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/impacts.json', route => route.fulfill(response))
    await page.goto('/')
    await page.getByRole('button', { name: '开始破坏' }).click({ timeout: 8000 })
    await expect(page.locator('body')).toHaveAttribute('data-phase', 'playing')
    await page.mouse.down()
    await page.mouse.up()
    await expect(page.locator('#count')).not.toHaveText('0')
    await page.keyboard.press('r')
    await expect(page.locator('#count')).toHaveText('0')
    await expect(page.locator('#volume')).toBeDisabled()
    expect(errors).toEqual([])
  })
}

test('首帧和音效同时失败后，重新加载能恢复音量控件', async ({ page }) => {
  await page.route('**/impacts.json', route => route.fulfill({ status: 503 }), { times: 1 })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElementsInstanced
    gl.drawElementsInstanced = () => {
      gl.drawElementsInstanced = draw
      throw new Error('首帧绘制失败')
    }
  })
  await page.goto('/')
  await expect(page.locator('body')).toHaveAttribute('data-phase', 'error', { timeout: 15000 })
  await expect(page.getByRole('alert')).toContainText('首帧绘制失败')
  await page.getByRole('button', { name: '重新加载' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-phase', 'ready', { timeout: 15000 })
  await expect(page.locator('#sound')).toBeEnabled()
  await expect(page.locator('#volume')).toBeEnabled()
  await expect(page.locator('#volume')).not.toHaveValue('0')
})

test('新版校园模型加载失败后重试只保留一个可操作场景', async ({ page }) => {
  await page.route('**/xiaoxiang.glb', route => route.fulfill({ status: 503 }), { times: 1 })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('xiaoxiang.glb')
  await page.getByRole('button', { name: '重新加载' }).click()
  await page.getByRole('button', { name: '开始破坏' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-phase', 'playing')
  await expect(page.locator('canvas')).toHaveCount(1)
})

for (const asset of ['xiaoxiang.glb', 'bench.glb', 'impacts.json']) {
  test(`${asset} 请求挂起时可以重试或静音进入`, async ({ page }) => {
    await page.route('**/' + asset, () => {}, { times: 1 })
    await page.addInitScript(() => {
      const timeout = AbortSignal.timeout.bind(AbortSignal)
      AbortSignal.timeout = ms => timeout(Math.min(ms, 800))
    })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    if (asset === 'impacts.json') {
      // The audio fallback is applied only after the first campus frame.
      await expect(page.locator('body')).toHaveAttribute('data-phase','ready',{timeout:15000})
      await expect(page.locator('#volume')).toBeDisabled()
    } else {
      await expect(page.getByRole('alert')).toContainText(asset)
      await page.getByRole('button', { name: '重新加载' }).click()
    }
    await page.getByRole('button', { name: '开始破坏' }).click()
    await expect(page.locator('body')).toHaveAttribute('data-phase','playing')
    await page.mouse.down()
    await page.mouse.up()
    await expect(page.locator('#count')).not.toHaveText('0')
    await page.keyboard.press('r')
    await expect(page.locator('#count')).toHaveText('0')
  })
}
