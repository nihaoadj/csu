import { expect, test } from '@playwright/test'

test('清单失败后重试只保留一个可操作场景', async ({ page }) => {
  await page.route('**/campus.json', route => route.fulfill({ status: 503 }), { times: 1 })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('campus.json')
  await page.getByRole('button', { name: '重新加载' }).click()
  await page.getByRole('button', { name: '开始破坏' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-phase', 'playing')
  await expect(page.locator('canvas')).toHaveCount(1)
})
