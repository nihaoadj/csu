import { describe, expect, it } from 'vitest'
import { currentCharacter, decodeAppearance, rememberCharacter, roster } from '../../src/player/characters'

describe('角色偏好',()=>{
  it('损坏、缺失、原型键回退到蛋小黑和开心表情',()=>{
    for(const raw of [null,'','unknown','__proto__.constructor','toString.toString']) {
      expect(decodeAppearance(raw)).toEqual({id:'ink',expression:'happy'})
    }
    for(const id of roster) expect(decodeAppearance(id+'.missing')).toEqual({id,expression:'happy'})
  })
  it('换到其他角色也保留蛋小黑的表情',()=>{
    expect(decodeAppearance('luna.focused')).toEqual({id:'luna',expression:'focused'})
  })
  it('无本机存储也能继续',()=>{
    expect(()=>rememberCharacter({id:'ember',expression:'happy'})).not.toThrow()
    expect(currentCharacter()).toEqual({id:'ink',expression:'happy'})
  })
})
