# 潇湘校区三维鸟瞰 v0.3.2

[下载校区模型与素材包](../packs/xiaoxiang-campus-v0.3.2.zip) · [下载场景道具包](../packs/xiaoxiang-props-v1.zip) · [单独获取 GLB](../../../public/assets/campus/xiaoxiang/overview/xiaoxiang.glb) · [逐项核对表](coverage.md)

解压校区包，在支持 WebGL 2 的浏览器中打开 `index.html`。也可以在项目根目录运行 `npm run dev`，访问开发服务器上的 `/assets/campus/xiaoxiang/overview/`。此页仍是独立查看器。主游戏在根路径，使用同一 GLB 中的[图书馆、教学楼、庭院与六座连廊](../../../src/world/landmarks.ts)，以及[场地、东门、球场和部分楼栋远景](../../../src/world/overview.ts)。交互与接驳复测见[接入记录](../../../docs/devlog/2026-12-29-landmarks.md)。

![潇湘校区全景，地理要素 © OpenStreetMap contributors](previews/全校鸟瞰.jpg)

## 查看模型

本版重建综合教学楼 A 至 D 座、六座连廊和楼间庭院，调整图书馆两翼、门厅与讲堂临水转角。建议先看“教学楼双桥”和“东侧天桥内部”，再看“D 座临湖草坡”“图书馆入口”和“图书馆北翼”。

镜头移动时采用较低的渲染分辨率，停稳后自动补绘高清画面。桌面版最高约 922 万像素，触屏设备会根据屏幕和显卡能力调整。12 张片区、22 张近景和 3 张黄昏预览均由三维场景直接渲染为 3840 × 2400，保留 16∶10 画幅。

按 2 返回全校视角，点“定位”可选择 40 个地标及 22 个近景。拖动鼠标左键旋转、右键平移，滚轮缩放。H 键隐藏界面。漫游使用 WASD，Shift 加速，Esc 返回，未提供室内和建筑碰撞。

| 快捷键 | 机位 | 快捷键 | 机位 |
| --- | --- | --- | --- |
| 1 | [湖畔全景](../../../public/assets/campus/xiaoxiang/overview/湖畔全景.jpg) | 7 | [体育场馆](previews/体育场馆.jpg) |
| 2 | [全校鸟瞰](previews/全校鸟瞰.jpg) | 8 | [西北院楼](previews/西北院楼.jpg) |
| 3 | [东门](previews/东门.jpg) | 9 | [教学西区](previews/教学西区.jpg) |
| 4 | [图书馆](previews/图书馆.jpg) | 0 | [信息楼](previews/信息楼.jpg) |
| 5 | [综合教学楼](previews/综合教学楼.jpg) | − | [西侧科研区](previews/西侧科研区.jpg) |
| 6 | [南侧院楼](previews/南侧院楼.jpg) | = | [室外球场](previews/室外球场.jpg) |

[湖畔黄昏](previews/湖畔黄昏.jpg)与湖畔全景共用 1 号机位。GLB 有 61 个组、184 个网格、300,306 个三角形，使用静态水面和简化树冠。每个单位约为一米，X 朝东、Y 朝上、Z 朝南。网页地面原点为东经 112.925°、北纬 28.166°，导出时 X 和 Z 各减 1000 米。接入其他场景时需核对原点、比例、朝向，另行设置碰撞和交互编号。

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

新增的教学楼和图书馆近景如下。

| 顺序 | 教学楼 | 顺序 | 教学楼与图书馆 |
| --- | --- | --- | --- |
| 13 | [教学楼双桥](previews/近景/教学楼双桥.jpg) | 18 | [D 座临湖草坡](previews/近景/D%20座临湖草坡.jpg) |
| 14 | [东侧天桥内部](previews/近景/东侧天桥内部.jpg) | 19 | [图书馆入口](previews/近景/图书馆入口.jpg) |
| 15 | [B 座门厅](previews/近景/B%20座门厅.jpg) | 20 | [图书馆临湖侧翼](previews/近景/图书馆临湖侧翼.jpg) |
| 16 | [C 座南立面](previews/近景/C%20座南立面.jpg) | 21 | [C、D 座连廊](previews/近景/C、D%20座连廊.jpg) |
| 17 | [A、B 座庭院](previews/近景/A、B%20座庭院.jpg) | 22 | [图书馆北翼](previews/近景/图书馆北翼.jpg) |

在“定位”中选择“东侧天桥内部”，再点“漫游”，用 W 或 S 沿桥行走，拖动鼠标环顾。这个起点的活动范围限于东桥两侧护栏和两端门廊之间。从桥下漫游时不会自动跳上桥。按 Esc 先返回近景，再按一次回到片区。普通地面漫游没有建筑碰撞，模型不含室内。

## 构建与复测

使用 Node.js 24，在仓库根目录执行以下命令。构建和导出会覆盖 `public/assets/campus/xiaoxiang/overview/` 中的同名文件。测试模式将截图写入已忽略的 `art/scratch/overview/`，省略 test 则更新预览图。

```sh
npm ci
node art/campus/overview/build.cjs
node art/campus/overview/export.cjs
node art/campus/overview/check-bridges.cjs
node art/campus/overview/preview.cjs test
node art/campus/overview/preview.cjs
```

脚本使用仓库锁文件中的 Three.js、Rolldown 与 Playwright。在 Windows 上优先使用 Edge，可用 `EDGE_PATH` 指定兼容的浏览器，其他平台可先执行 `npx playwright install chromium`。标牌字形依赖生成机器上的中文字体。`terrain.json` 已裁切，构建无需 Python。`clip_site.py` 仅用于从旧版地形快照重新裁切，需 Shapely 2 和原始输入。

## 来源与使用范围

2026-12-29 由 Codex 为 CSU 项目制作模型、程序纹理和场景预览。地形、水体、路网和部分建筑轮廓来自 2026-12-28 的 [OpenStreetMap](https://www.openstreetmap.org/way/966198402)。模型和渲染图的地理要素 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[衍生数据](terrain.json)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。分享时保留署名。Three.js 的 MIT 许可见 [Three-LICENSE.txt](Three-LICENSE.txt)。

[杨瑛《中南大学综合教学楼》](https://zt.voc.com.cn/Topic/qingjingjianzhu/mobile/article/201704/201704281151429260002.html)收录了首层平面、剖面、桥下和桥内照片。结合[双桥侧面照片](https://news.sina.com.cn/o/2021-04-29/doc-ikmxzfmk9570191.shtml)，可辨认 B、C 座之间两道同高单层天桥，每道桥下有四组细斜撑。A–B、C–D 之间各两道短廊的位置结合平面图与实拍推定。模型统一采用约 7.35 米的桥面标高和 3.74 米的桥宽，接驳层、支脚与短廊的支承细节未实测。致知桥朝向 D 座的铺地及栏杆按设计图文中的桥上视角估绘。

图书馆西面入口、架空通道和退台北翼参考 02-03 至 02-05。临水广场与讲堂转角参考 02-01、02-07 和 02-09。平台、塔楼、立面分格、停车数量和车列走向均按照片估绘。补充资料只用于本地比对，未加入素材包的照片目录。

东门门柱和校史馆外墙参考 01-01 至 01-06，图书馆两侧及讲堂参考 02-01、02-03、02-04、02-07、02-13 和 02-14。教学楼参考 03-01、03-03 至 03-06。求真桥与笃行桥分别参考 02-02、02-11、02-12 和 02-07、02-08，红亭与双拱桥参考 02-17 至 02-20。求真桥按八孔、笃行桥按五跨建模。跨数、红亭位置、坡高、背立面、门牌字样和种植位置均含推定，窗光和树影用于表现黄昏氛围。

[104 张照片的来源索引](references.csv)记录对应机位、原始网页、许可和原件校验值。金贵楼和地信楼门廊参考 06-01、06-02，信息楼参考 04-01 至 04-03，体育区参考 05 组。素材包仅收录其中 6 张 CC0 或 CC BY-SA 照片，按各自原许可使用，逐项署名与链接见包内说明。已清理定位和设备元数据，保留画面和方向。其余照片以及卫星影像仅作本地比对。楼高、立面和绿化含估算，4 条施工记录仅保留地面轮廓。
