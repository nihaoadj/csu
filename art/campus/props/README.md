# 潇湘校区场景道具库

16 件道具分别提供近景与远景 GLB。编辑源文件位于本目录，运行模型和[道具清单](../../../public/assets/campus/xiaoxiang/props/catalog.json)位于 `public/assets/campus/xiaoxiang/props/`。[主游戏](../../../src/world/props.ts)已使用两档精度及 GLB 内的局部碰撞框。

## 查看与复测

[下载场景道具素材包](../packs/xiaoxiang-props-v1.zip)，解压后打开 `校园场景道具库.html`，可直接用支持 WebGL 2 的桌面浏览器离线打开。点击组合样景中的道具，或在侧栏按类别、中文名称、文件名搜索。拖动旋转，滚轮缩放，右键平移。右上角切换近远景和碰撞框，导出按钮保存当前精度的 GLB。组合样景导出为 `walk.glb` 或 `walk-far.glb`，不含预览灯光、阴影平面和碰撞辅助线。

从仓库根目录使用 Node.js 24、npm 和 Chrome。首次安装执行 `npm ci`。默认在 Windows 使用 Chrome，其他环境可安装 Playwright Chromium 并指定 `BROWSER_CHANNEL=chromium`。标牌采用系统中文字体绘制，生成机需有中文字体。重新生成会覆盖本分支的道具导出文件，修改前请检查工作区。

```sh
node art/campus/props/build.mjs
node art/campus/props/check.mjs
npm run verify
```

前两条命令可附同一个输出目录。默认在 `art/scratch/props` 写入离线预览页和两份样景。单件 GLB 和清单始终写入运行资源目录。只读检查可直接运行后两条命令，前提是对应的预览文件已存在。

![校园步道组合样景](walk.png)

## 资产分组

| 文件 | 道具 | 参考与推定 |
| --- | --- | --- |
| furniture.js | 木质长椅、分类垃圾箱、双头路灯、校园导览栏、步行指路牌 | L3 步道及 P1 全景提供环境语境。款式、导览图、方向和位置为示意 |
| mobility.js | 通勤自行车、六位停车架、弧顶车棚、滨水护栏、反光路桩、交通锥、花岗岩石墩 | L1 可见自行车停放，L2 可见滨水栏杆。棚架及道路设施为通用设计 |
| greenery.js | 常绿乔木、树池格栅、修剪绿篱、木质花箱 | L1 树池、L3 草地和矮篱。树种、花色及具体尺寸未实测 |
| plaza.js | 校园步道组合样景 | 红色骑行道、盲道、广场和草地用于检验组合效果。实际校区的路网与导向需另行核实 |

2026-12-29 由 Codex 为 CSU 沙盒项目生成。几何、简化层级、纹理排版和摆放来自本目录的程序化源文件。标牌用系统字形栅格化。参考照片仅供观察，未打包校方照片、外部成品模型或字体文件。镜头编号见[校园参考](../../../docs/research/xiaoxiang-campus.md)。预览使用项目已锁定的 Three.js。

## 场景接入

1. 按清单中的 `id` 找到道具，按 `near.filename` 或 `far.filename` 读取 GLB。单位为米，Y 向上，默认正面为 +Z。原点落在地面。清单中的 `size` 为近景外接框的宽、高、深。树木和其他非对称模型的原点以摆放位置为准。
2. GLB 根节点的 `extras.assetId` 采用 `campus.prop.<id>`，两种精度一致。Three.js 导入后可从对应节点的 `userData` 读取。重复摆放时为每个实例分配独立编号，切换精度时保留其位置和状态。
3. 简化碰撞框同时写入清单的 `colliders` 和根节点的 `extras.colliderBoxes`。每项的 `center`、`size` 分别为局部中心和完整边长，使用 Rapier 的 cuboid 前将边长减半，实例变换只应用一次。树池预设可跨越。路灯和树木仅对杆体或树干设框。
4. 组合样景用于美术验收。游戏中树干、树冠、花箱和绿篱加入[植物破坏](../../../src/world/vegetation.ts)。运行时为树冠补充碰撞，树干使用圆柱，绿篱与花箱根据可见高度扩展碰撞框。近远景沿用同一份破坏状态。其他道具仍为静态配景，自行车不能骑行。调整位置后复查步道和车道的[净空测试](../../../tests/integration/grounds.test.ts)。
