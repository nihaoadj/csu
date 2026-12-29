# 潇湘校区三维鸟瞰 v0.6.1

[下载校区离线包](../packs/xiaoxiang-campus-v0.6.1.zip) · [下载场景道具包](../packs/xiaoxiang-props-v1.zip) · [单独获取 GLB](../../../public/assets/campus/xiaoxiang/overview/xiaoxiang.glb) · [逐项核对表](coverage.md)

解压校区包，在支持 WebGL 2 的浏览器中打开 `index.html`。也可以在项目根目录运行 `npm run dev`，访问开发服务器上的 `/assets/campus/xiaoxiang/overview/`。该模型独立用于核对校区布局，游戏入口和物理世界不会自动加载它。

![潇湘校区全景，地理要素 © OpenStreetMap contributors](previews/全校鸟瞰.jpg)

## 查看模型

按 **E** 循环看图书馆、教学楼和信息楼的电动车停放区及车辆特写。按 **P** 看校园道具，**G** 看建筑大门，**V** 看近景。按 **2** 返回全校鸟瞰。手机上可点“定位”切换机位。支持鼠标拖动、滚轮和双指缩放。H 可隐藏界面，地面漫游使用 WASD、Shift 和 Esc。

[电动车与道具对照](../../../public/assets/campus/xiaoxiang/overview/电动车与道具对照.html)比较 v0.6.0 与本版，[精细化前后对照](../../../public/assets/campus/xiaoxiang/overview/精细化前后对照.html)比较 v0.3.2 与本版。每页均有 8 组同机位渲染。离线包包含网页、静态 GLB、大门图册、两页对照、湖畔全景及署名资料。完整的 65 张 3840 × 2400 渲染图按下表分别提供。

| 快捷键 | 机位 | 快捷键 | 机位 |
| --- | --- | --- | --- |
| 1 | [湖畔全景](../../../public/assets/campus/xiaoxiang/overview/湖畔全景.jpg) | 7 | [体育场馆](previews/体育场馆.jpg) |
| 2 | [全校鸟瞰](previews/全校鸟瞰.jpg) | 8 | [西北院楼](previews/西北院楼.jpg) |
| 3 | [东门](previews/东门.jpg) | 9 | [教学西区](previews/教学西区.jpg) |
| 4 | [图书馆](previews/图书馆.jpg) | 0 | [信息楼](previews/信息楼.jpg) |
| 5 | [综合教学楼](previews/综合教学楼.jpg) | − | [西侧科研区](previews/西侧科研区.jpg) |
| 6 | [南侧院楼](previews/南侧院楼.jpg) | = | [室外球场](previews/室外球场.jpg) |

[湖畔黄昏](previews/湖畔黄昏.jpg)与湖畔全景共用 1 号机位。GLB 有 121 个组，373 个独立网格共用 755,576 个三角面。相同车辆和设施共享网格数据，可展开“道具 · 电动两轮车”选择单辆车。每个单位约为一米，X 朝东、Y 朝上、Z 朝南。网页地面原点为东经 112.925°、北纬 28.166°，导出时 X 和 Z 各减 1000 米。接入其他场景时需核对原点、比例、朝向，另行设置碰撞和交互编号。

## 校园道具

在三维页面按 **P**，或打开“定位 → 校园道具”，可查看 18 个机位。进入道具机位后可用滚轮或双指放大，最近观察距离约 0.65 米。再按 P 或点左右箭头切换，按 Esc 回到对应片区。链接支持 `#prop-1` 至 `#prop-18`，加 `-dusk` 可直接进入黄昏，例如[玉带湖黄昏](../../../public/assets/campus/xiaoxiang/overview/index.html#prop-3-dusk)。

| 顺序 | 日间预览 | 可近看的细节 | 黄昏预览 |
| --- | --- | --- | --- |
| 1 | [图书馆导览栏](previews/道具/图书馆导览栏.jpg) | 校园平面图、当前位置和步行指引 | |
| 2 | [图书馆车棚](previews/道具/图书馆车棚.jpg) | 弧顶车棚、停车标线、车架和三色自行车 | |
| 3 | [玉带湖观景台](previews/道具/玉带湖观景台.jpg) | 滨水护栏、救生圈和湖边长椅 | [湖边](previews/道具/玉带湖观景台黄昏.jpg) |
| 4 | [A 座读书角](previews/道具/A%20座读书角.jpg) | 阅读桌、笔记本和保温杯 | |
| 5 | [东门指路牌](previews/道具/东门指路牌.jpg) | 双头路灯、指路牌和导览栏 | [东门](previews/道具/东门指路牌黄昏.jpg) |
| 6 | [篮球场边](previews/道具/篮球场边.jpg) | 篮球推车和场边休息区 | |
| 7 | [体育馆饮料机](previews/道具/体育馆饮料机.jpg) | 饮料机和分类垃圾箱 | |
| 8 | [信息楼停车点](previews/道具/信息楼停车点.jpg) | 自行车停放区和反光路桩 | |
| 9 | [桌上的速写本](previews/道具/桌上的速写本.jpg) | 玉带湖桥梁速写、书签、铅笔、保温杯和木纹 | |
| 10 | [车篮与车灯](previews/道具/车篮与车灯.jpg) | 车筐、车铃、刹把、辐条和车灯 | |
| 11 | [篮下视角](previews/道具/篮下视角.jpg) | 半透明篮板、篮圈、交织的网绳和支架 | |
| 12 | [湖畔救生圈](previews/道具/湖畔救生圈.jpg) | 反光带、抓绳和警示牌 | |
| 13 | [冷饮橱窗](previews/道具/冷饮橱窗.jpg) | 罐身图案、价签、显示屏和取饮口 | [橱窗灯光](previews/道具/冷饮橱窗黄昏.jpg) |
| 14 | [东门花箱](previews/道具/东门花箱.jpg) | 叶片、花瓣、箱体木纹和金属件 | |
| 15 | [图书馆电动车区](previews/道具/图书馆电动车区.jpg) | 电动车位、挡轮器和自行车棚 | [停车区黄昏](previews/道具/图书馆电动车区黄昏.jpg) |
| 16 | [电动车特写](previews/道具/电动车特写.jpg) | 车灯、轮毂、车筐、后视镜和坐垫 | |
| 17 | [教学楼电动车区](previews/道具/教学楼电动车区.jpg) | 教学楼柱廊前的车辆和头盔 | |
| 18 | [信息楼电动车区](previews/道具/信息楼电动车区.jpg) | 临湖入口一侧的停车位和尾箱 | |

18 处电动车停放区共划 234 个车位，放置 192 辆踏板式电动两轮车，留出 42 个空位。不同车辆使用 8 种配色，搭配车筐、尾箱、后靠背或头盔。原有 213 辆自行车均保留，旧车列改用立体车架和车轮。

道具分为 22 类，共 712 件，含 174 辆从建筑模型中转入的自行车。沿用[CSU 道具库](../props/README.md)的 16 类程序模型并做细化，另建救生圈架、饮料机、阅读桌、篮球车、电动两轮车和电动车停放区。球场的 44 副篮球架单独计入运动场。位置和数量按场景布置，未经现场测绘。双头路灯和饮料机会在黄昏亮起。道具为室外静态陈设，暂不支持拾取、骑行、购买或人物碰撞。

## 建筑大门

点 [建筑大门图册](../../../public/assets/campus/xiaoxiang/overview/建筑大门图册.html) 可按区域浏览 41 张入口近景，点击图片进入对应的三维场景。也可以在网页里选“定位 → 建筑大门”，或直接按 **G**。再按 G 或点左右箭头可切换入口，V 切回近景导览，Esc 返回片区。网页链接支持 `#gate-1` 至 `#gate-41`，可附加 `-dusk` 打开黄昏机位。

- 到 [D 座西翼](../../../public/assets/campus/xiaoxiang/overview/index.html#gate-4) 或 [东翼](../../../public/assets/campus/xiaoxiang/overview/index.html#gate-5) 看双弧屋面下的侧向入口。
- 到 [建筑与艺术学院](../../../public/assets/campus/xiaoxiang/overview/index.html#gate-16) 看格栅和雨棚，到 [工程训练中心 A 栋](../../../public/assets/campus/xiaoxiang/overview/index.html#gate-21) 看人行门和卷帘门。
- 到 [体育馆](../../../public/assets/campus/xiaoxiang/overview/index.html#gate-23) 看成排玻璃门，到 [金贵楼](../../../public/assets/campus/xiaoxiang/overview/index.html#gate-29-dusk) 看柱廊后方的入口。

大门按室外模型制作，保留原有 6 处入口，另建或补细 35 处。个别楼有多个入口机位。缺少正面实拍的建筑按道路、墙线和台阶推定门向、样式与铭牌。门扇为静态，漫游可沿外部台阶升降，未加入开门动画、室内或人物碰撞。

## 近景导览

点击“定位”，在“近景导览”中选一处，或按 **V** 从图书馆前坪开始。再按 V 或点击左右箭头切换。按 Esc 或点 × 返回对应片区。近景默认收起地标，可单独打开。切换黄昏可看[图书馆窗光](previews/近景/图书馆前坪黄昏.jpg)与[求真桥倒影](previews/近景/求真桥黄昏.jpg)。

| 顺序 | 建筑与湖区 | 顺序 | 教学区与东门 |
| --- | --- | --- | --- |
| 1 | [图书馆前坪](previews/近景/图书馆前坪.jpg) | 7 | [D 座双弧屋面](previews/近景/D%20座双弧屋面.jpg) |
| 2 | [中南讲堂](previews/近景/中南讲堂.jpg) | 8 | [B、C 座连廊](previews/近景/B、C%20座连廊.jpg) |
| 3 | [求真桥](previews/近景/求真桥.jpg) | 9 | [A 座柱廊](previews/近景/A%20座柱廊.jpg) |
| 4 | [湖畔红亭](previews/近景/湖畔红亭.jpg) | 10 | [校史馆](previews/近景/校史馆.jpg) |
| 5 | [湖心双桥](previews/近景/湖心双桥.jpg) | 11 | [图书馆东面](previews/近景/图书馆东面.jpg) |
| 6 | [笃行桥](previews/近景/笃行桥.jpg) | 12 | [东门广场](previews/近景/东门广场.jpg) |

教学楼和图书馆沿用原近景编号。

| 顺序 | 教学楼 | 顺序 | 教学楼与图书馆 |
| --- | --- | --- | --- |
| 13 | [教学楼双桥](previews/近景/教学楼双桥.jpg) | 18 | [D 座临湖草坡](previews/近景/D%20座临湖草坡.jpg) |
| 14 | [东侧天桥内部](previews/近景/东侧天桥内部.jpg) | 19 | [图书馆入口](previews/近景/图书馆入口.jpg) |
| 15 | [B 座门厅](previews/近景/B%20座门厅.jpg) | 20 | [图书馆临湖侧翼](previews/近景/图书馆临湖侧翼.jpg) |
| 16 | [C 座南立面](previews/近景/C%20座南立面.jpg) | 21 | [C、D 座连廊](previews/近景/C、D%20座连廊.jpg) |
| 17 | [A、B 座庭院](previews/近景/A、B%20座庭院.jpg) | 22 | [图书馆北翼](previews/近景/图书馆北翼.jpg) |

| 顺序 | 信息楼与主体育场 | 黄昏预览 |
| --- | --- | --- |
| 23 | [信息楼临湖面](previews/近景/信息楼临湖面.jpg) | |
| 24 | [信息楼东路口](previews/近景/信息楼东路口.jpg) | [东路口窗光与路灯](previews/近景/信息楼东路口黄昏.jpg) |
| 25 | [主体育场西看台](previews/近景/主体育场西看台.jpg) | [西看台黄昏](previews/近景/主体育场西看台黄昏.jpg) |
| 26 | [体育场弧形看台](previews/近景/体育场弧形看台.jpg) | |

要直接打开特定机位，可在三维网页路径末尾加 `#spot-1` 至 `#spot-12` 或 `#detail-1` 至 `#detail-26`。在编号后加 `-dusk` 可进入黄昏。

在“定位”中选择“东侧天桥内部”，再点“漫游”，用 W 或 S 沿桥行走，拖动鼠标环顾。这个起点的活动范围限于东桥两侧护栏和两端门廊之间。从桥下漫游时不会自动跳上桥。按 Esc 先返回近景，再按一次回到片区。普通地面漫游没有建筑碰撞，模型不含室内。

## 构建与复测

使用 Node.js 24，在仓库根目录执行以下命令。构建和导出会覆盖 `public/assets/campus/xiaoxiang/overview/` 中的同名文件。测试模式将截图写入已忽略的 `art/scratch/overview/`，省略 test 则更新预览图。

```sh
npm ci
node art/campus/overview/build.cjs
node art/campus/overview/export.cjs
node art/campus/overview/check-bridges.cjs
node art/campus/overview/album.cjs
node art/campus/overview/preview.cjs test
node art/campus/overview/preview.cjs
```

两页版本对照为固定机位的历史快照，运行上述命令不会替换。

脚本使用仓库锁文件中的 Three.js、Rolldown 与 Playwright。在 Windows 上优先使用 Edge，可用 `EDGE_PATH` 指定兼容的浏览器，其他平台可先执行 `npx playwright install chromium`。标牌字形依赖生成机器上的中文字体。`terrain.json` 已裁切，构建无需 Python。`clip_site.py` 仅用于从旧版地形快照重新裁切，需 Shapely 2 和原始输入。

## 来源与使用范围

2026-12-29 至 30 日由 Codex 为 CSU 项目制作模型、程序纹理和场景预览。地形、水体、路网和部分建筑轮廓来自 2026-12-28 的 [OpenStreetMap](https://www.openstreetmap.org/way/966198402)。模型和渲染图的地理要素 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[衍生数据](terrain.json)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。分享时保留署名。Three.js 的 MIT 许可见 [Three-LICENSE.txt](Three-LICENSE.txt)。

[杨瑛《中南大学综合教学楼》](https://zt.voc.com.cn/Topic/qingjingjianzhu/mobile/article/201704/201704281151429260002.html)收录了首层平面、剖面、桥下和桥内照片。结合[双桥侧面照片](https://news.sina.com.cn/o/2021-04-29/doc-ikmxzfmk9570191.shtml)，可辨认 B、C 座之间两道同高单层天桥，每道桥下有四组细斜撑。A–B、C–D 之间各两道短廊的位置结合平面图与实拍推定。模型统一采用约 7.35 米的桥面标高和 3.74 米的桥宽，接驳层、支脚与短廊的支承细节未实测。致知桥朝向 D 座的铺地及栏杆按设计图文中的桥上视角估绘。

图书馆西面入口、架空通道和退台北翼参考 02-03 至 02-05。临水广场与讲堂转角参考 02-01、02-07 和 02-09。平台、塔楼、立面分格、停车数量和车列走向均按照片估绘。补充资料只用于本地比对，未加入素材包的照片目录。

东门门柱和校史馆外墙参考 01-01 至 01-06，图书馆两侧及讲堂参考 02-01、02-03、02-04、02-07、02-13 和 02-14。教学楼参考 03-01、03-03 至 03-06。求真桥与笃行桥分别参考 02-02、02-11、02-12 和 02-07、02-08，红亭与双拱桥参考 02-17 至 02-20。求真桥按八孔、笃行桥按五跨建模。跨数、红亭位置、坡高、背立面、门牌字样和种植位置均含推定，窗光和树影用于表现黄昏氛围。

[104 张照片的来源索引](references.csv)记录对应机位、原始网页、许可和原件校验值。金贵楼和地信楼门廊参考 06-01、06-02，信息楼参考 04-01 至 04-03，体育区参考 05 组。本版离线包不附实拍或卫星影像。历史授权照片、署名及许可保留于 [v0.3.2 素材包](../packs/xiaoxiang-campus-v0.3.2.zip)。楼高、立面和绿化含估算，4 条施工记录仅保留地面轮廓。
