export const characters = {
  ink: {name:'蛋小黑',tag:'神秘眼罩',color:'#59d4ff',description:'藏在眼罩后的小表情，今天选哪一个？'},
  ember: {name:'栗火',tag:'林间小熊猫',color:'#ffa458',description:'跑起来时，蓬松的环纹尾巴会跟着摇摆。'},
  luna: {name:'月芽',tag:'星际巡游兔',color:'#b9a6ff',description:'戴着星环耳机，蹦蹦跳跳地探索校园。'},
  iron: {name:'钢铁侠',tag:'反应堆战甲',color:'#60efff',description:'F 起飞或降落，空格上升，Shift 下降。E 发射掌心炮，可按住连射。'},
  spider: {name:'蜘蛛侠',tag:'蛛丝摆荡',color:'#ff6767',description:'按住 F 往返摆荡，配合 WASD 自动接丝。松开抛飞，空格蹬跳，E 断丝反弹。'},
  thanos: {name:'灭霸',tag:'无限手套',color:'#ffb273',description:'E 响指引发三段冲击。F 标记落点，蓄力 2 秒后半径从 9 米扩大到 24 米。'},
  scout: {name:'先锋',tag:'初代动力甲',color:'#69f3d0',description:'陶瓷装甲搭配发光的脉冲背包，步伐沉稳。'},
} as const

export type Character = keyof typeof characters
export type Specialist='iron'|'spider'|'thanos'
export function isSpecialist(id:Character):id is Specialist {
  return id==='iron'||id==='spider'||id==='thanos'
}
export const roster = Object.keys(characters) as Character[]
export const expressions = {happy:'开心',focused:'认真',surprised:'惊讶'} as const
export type Expression = keyof typeof expressions
export type Appearance = {id:Character,expression:Expression,styles?:number}
export const costumes={
  spider:{bit:1,names:['经典蛛纹','白色蛛徽']},
  thanos:{bit:2,names:['重甲战盔','无盔战袍']},
} as const

export function decodeAppearance(value:string|null):Appearance {
  const [id,expression,styles]=value?.split('.')??[]
  return {
    ...(styles && /^[1-3]$/.test(styles)?{styles:Number(styles)}:{}),
    id:id && Object.hasOwn(characters,id)?id as Character:'ink',
    expression:expression && Object.hasOwn(expressions,expression)?expression as Expression:'happy',
  }
}
const key='xiaoxiang.character.v1'
export function currentCharacter():Appearance {
  try { return decodeAppearance(localStorage.getItem(key)) } catch { return decodeAppearance(null) }
}
export function rememberCharacter({id,expression,styles}:Appearance) {
  try { localStorage.setItem(key,id+'.'+expression+(styles?'.'+styles:'')) } catch { /* In-memory selection still works. */ }
}
