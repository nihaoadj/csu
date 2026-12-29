import { test, expect } from '@playwright/test'

test('右键拖瞄和左键切割可同时操作，换武器时解除持续动作', async ({page}) => {
  await page.goto('/')
  await page.getByRole('button',{name:'设置'}).click()
  await page.getByRole('checkbox',{name:/拖动瞄准/}).check()
  await page.getByRole('button',{name:'返回'}).click()
  await page.getByRole('button',{name:'开始破坏'}).click()
  await page.keyboard.press('2')
  const count = page.locator('#count')
  const label = page.locator('#weapon-name')
  await expect(label).toHaveText('等离子切割器')
  await page.mouse.move(650,350)
  await page.mouse.down({button:'right'})
  await page.mouse.down()
  await expect(count).not.toHaveText('0')
  const initial = Number(await count.textContent())
  await page.mouse.move(735,350,{steps:6})
  await expect.poll(async () => Number(await count.textContent())).toBeGreaterThan(initial)
  await page.keyboard.press('3')
  await expect(label).toHaveText('引力场发射器')
  await expect(page.locator('#action')).toContainText('按住左键聚拢')
  const stopped = await count.textContent()
  await page.mouse.move(610,350)
  await page.mouse.up()
  await page.mouse.up({button:'right'})
  await page.keyboard.press('1')
  await expect(label).toHaveText('脉冲炮')
  await expect(count).toHaveText(stopped!)
})

test('吸附时失焦停止循环音，暂停复原和同一步松开复原均保留武器', async ({page}) => {
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function () {
      const source = original.call(this)
      const stop = source.stop.bind(source)
      source.stop = when => {
        if (when === undefined) document.body.dataset.loopStopped = 'yes'
        stop(when)
      }
      return source
    }
  })
  await page.goto('/')
  await page.getByRole('button',{name:'开始破坏'}).click()
  const action = page.locator('#action')
  const count = page.locator('#count')
  await page.keyboard.press('3')
  await page.mouse.down()
  await expect(action).toContainText('已聚拢')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.locator('body')).toHaveAttribute('data-loop-stopped','yes')
  await page.mouse.up()
  await page.getByRole('button',{name:'复原场景'}).click()
  await page.getByRole('button',{name:'继续游戏'}).click()
  await expect(page.locator('#weapon-name')).toHaveText('引力场发射器')
  await expect(action).toContainText('按住左键聚拢')
  await expect(count).toHaveText('0')
  await page.mouse.down()
  await expect(action).toContainText('已聚拢')
  await page.evaluate(() => {
    window.dispatchEvent(new MouseEvent('mouseup',{button:0}))
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}))
  })
  await page.mouse.up()
  await expect(count).toHaveText('0')
  await expect(action).toContainText('按住左键聚拢')
})
