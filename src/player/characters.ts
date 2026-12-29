export const characters = {
  ink: {name:'蛋小黑',tag:'神秘眼罩',color:'#59d4ff',description:'藏在眼罩后的小表情，今天选哪一个？'},
  ember: {name:'栗火',tag:'林间小熊猫',color:'#ffa458',description:'跑起来时，蓬松的环纹尾巴会跟着摇摆。'},
  luna: {name:'月芽',tag:'星际巡游兔',color:'#b9a6ff',description:'戴着星环耳机，蹦蹦跳跳地探索校园。'},
  scout: {name:'先锋',tag:'初代动力甲',color:'#69f3d0',description:'陶瓷装甲搭配发光的脉冲背包，步伐沉稳。'},
} as const

export type Character = keyof typeof characters
export const roster = Object.keys(characters) as Character[]
export const expressions = {happy:'开心',focused:'认真',surprised:'惊讶'} as const
export type Expression = keyof typeof expressions
export type Appearance = {id:Character,expression:Expression}

export function decodeAppearance(value:string|null):Appearance {
  const [id,expression]=value?.split('.')??[]
  return {
    id:id && Object.hasOwn(characters,id)?id as Character:'ink',
    expression:expression && Object.hasOwn(expressions,expression)?expression as Expression:'happy',
  }
}
const key='xiaoxiang.character.v1'
export function currentCharacter():Appearance {
  try { return decodeAppearance(localStorage.getItem(key)) } catch { return decodeAppearance(null) }
}
export function rememberCharacter({id,expression}:Appearance) {
  try { localStorage.setItem(key,id+'.'+expression) } catch { /* In-memory selection still works. */ }
}
