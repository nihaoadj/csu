import {expect,test} from '@playwright/test'

test('前坪削冠、断干、跨区和复原共用植物状态',async({page})=>{
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/')
  const key=(k:string)=>page.keyboard.press(k)
  await page.locator('#settings').click()
  await page.locator('#drag').check()
  await page.locator('#enter').click()
  await page.locator('#enter').click()
  const aimAndFire=async(x:number,y:number)=>{
    await page.evaluate(([x,y])=>{
      const c=document.querySelector('canvas')!
      for (const type of ['mousedown','mousemove','mouseup']) c.dispatchEvent(new MouseEvent(type,{
        button:2,buttons:2,bubbles:true,clientX:type==='mousemove'?x:0,clientY:type==='mousemove'?y:0,
      }))
      for (const type of ['mousedown','mouseup']) c.dispatchEvent(new MouseEvent(type,{button:0,bubbles:true}))
    },[x,y] as const)
  }
  await key('v')
  await key('2')
  await aimAndFire(-286,-64)
  await expect(page.locator('#notice')).toHaveText('枝叶飞散')
  const count=page.locator('#count')
  const trimmed=Number(await count.textContent())
  expect(trimmed).toBeGreaterThan(0)
  await aimAndFire(0,127)
  await expect(page.locator('#notice')).toHaveText('树干折断')
  await expect.poll(async()=>Number(await count.textContent())).toBeGreaterThan(trimmed)
  const n=await count.textContent()
  await key('m')
  await page.getByRole('button',{name:'A 座教室',exact:true}).click()
  await expect(count).toHaveText(n!)
  await key('r')
  await expect(page.locator('#score')).toHaveText('0')
  await key('v')
  await aimAndFire(-286,63)
  await expect(page.locator('#notice')).toHaveText('树干折断')
  expect(errors).toEqual([])
})
