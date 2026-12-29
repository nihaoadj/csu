import { kit } from './kit.js'
import { bench, bins, lamp, notice, sign } from './furniture.js'
import { bike, rack, shelter, rail, bollard, cone, sphere } from './mobility.js'
import { tree, pit, hedge, flowers } from './greenery.js'

const items = [
  ['bench','木质长椅','公共设施','L3','木条座面、弧形扶手和金属支架。',bench],
  ['bins','分类垃圾箱','公共设施','L3','双投口与独立雨盖，建议沿步道外缘布置。',bins],
  ['lamp','双头路灯','公共设施','L3','深色灯杆与暖色灯罩，灯光需在场景内单独添加。',lamp],
  ['notice','校园导览栏','公共设施','P1','导览图为示意，需按最终地图替换。',notice],
  ['bike','通勤自行车','骑行导视','L1','带车篮、后架和脚撑的静态停车道具。',bike],
  ['rack','六位停车架','骑行导视','L1','六组车轮槽，可沿长边拼接。',rack],
  ['shelter','弧顶车棚','骑行导视','L1','后排立柱留出前侧通行空间，可配合停车架使用。',shelter],
  ['sign','步行指路牌','骑行导视','P1','双语路牌，箭头方向仅供排版演示。',sign],
  ['tree','常绿乔木','校园绿化','L1 / L3','多层树冠，树干参与简化碰撞，树种未核实。',tree],
  ['pit','树池格栅','校园绿化','L1','与乔木共用地面锚点，低矮边沿默认允许跨越。',pit],
  ['hedge','修剪绿篱','校园绿化','L3','沿长边拼接，适合草坪外缘和步道分隔带。',hedge],
  ['flowers','木质花箱','校园绿化','L3','错落的花簇与横向木条，适合广场或长椅两侧。',flowers],
  ['rail','滨水护栏','道路边界','L2','浅色立柱与深色竖杆，沿直线重复排布。',rail],
  ['bollard','反光路桩','道路边界','L3','带黄色反光环的短柱，用于提示步行区域边界。',bollard],
  ['cone','交通锥','道路边界','L3','橙白相间的临时道路标记。',cone],
  ['sphere','花岗岩石墩','道路边界','L1','圆形石墩与两层底座，适合前坪入口。',sphere],
]

export function createAssets(far) {
  return items.map(([id,name,category,ref,description,create])=>{
    const tools = kit(id,far)
    create(tools)
    const mesh = tools.build()
    mesh.userData = { assetId:'campus.prop.'+id, lod:far?'far':'near', colliderBoxes:tools.colliders }
    return { mesh, meta:{ id,name,category,ref,description,colliders:tools.colliders } }
  })
}
