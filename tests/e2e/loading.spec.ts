import { expect, test } from '@playwright/test'

for (const [reason, response] of [
  ['缺失', { status: 503 }],
  ['损坏', { json: {} }],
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

test('清单失败后重试只保留一个可操作场景', async ({ page }) => {
  await page.route('**/campus.json', route => route.fulfill({ status: 503 }), { times: 1 })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('campus.json')
  await page.getByRole('button', { name: '重新加载' }).click()
  await page.getByRole('button', { name: '开始破坏' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-phase', 'playing')
  await expect(page.locator('canvas')).toHaveCount(1)
})
