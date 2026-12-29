import { expect, it } from 'vitest'
import { validTitle } from '../../scripts/check-pr'

it('PR 标题支持模块、跨模块和不兼容变更，并要求具体说明', () => {
  for (const title of ['fix(camera): 修复贴墙偏移', 'docs: 补充交接说明', 'feat(world)!: 更新清单格式']) {
    expect(validTitle(title)).toBe(true)
  }
  for (const title of ['修改内容', 'fix:  ', 'test(): 补测', 'update: changes', 'art(map):']) {
    expect(validTitle(title)).toBe(false)
  }
})
