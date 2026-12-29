import { expect, test } from '@playwright/test'

test('十次切换回到肩后，失焦时不处理移动和视角输入', async ({ page }) => {
  await page.goto('/')
  await page.locator('#enter').click()
  const body = page.locator('body')
  const mode = page.locator('#view')
  await expect(body).toHaveAttribute('data-phase', 'playing')
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('v')
    await expect(mode).toHaveText(i % 2 === 0 ? '第一人称' : '第三人称')
  }
  await page.keyboard.down('w')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(body).toHaveAttribute('data-phase', 'paused')
  await page.keyboard.press('v')
  await page.mouse.move(123, 172)
  await page.keyboard.up('w')
  await page.locator('#enter').click()
  await expect(body).toHaveAttribute('data-phase', 'playing')
  await expect(mode).toHaveText('第三人称')
})
