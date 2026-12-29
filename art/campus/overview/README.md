# 潇湘校区三维鸟瞰 v0.2.0

[下载校区模型与素材包](../packs/xiaoxiang-campus-v0.2.0.zip) · [下载场景道具包](../packs/xiaoxiang-props-v1.zip) · [单独获取 GLB](../../../public/assets/campus/xiaoxiang/overview/xiaoxiang.glb) · [逐项核对表](coverage.md)

解压校区包，在支持 WebGL 2 的浏览器中打开 `index.html`。也可以在项目根目录运行 `npm run dev`，访问开发服务器上的 `/assets/campus/xiaoxiang/overview/`。此页仍是独立查看器。游戏使用同一 GLB 中的场地、东门、球场和部分楼栋远景，见[运行时整合](../../../src/world/overview.ts)。

![潇湘校区全景，地理要素 © OpenStreetMap contributors](previews/全校鸟瞰.jpg)

## 查看模型

按 2 返回全校视角，点“定位”从 40 个地标中选择近景。拖动鼠标左键旋转、右键平移，滚轮缩放。H 键隐藏界面。漫游使用 WASD，Shift 加速，Esc 返回，未提供室内和建筑碰撞。

| 快捷键 | 机位 | 快捷键 | 机位 |
| --- | --- | --- | --- |
| 1 | [湖畔全景](../../../public/assets/campus/xiaoxiang/overview/湖畔全景.jpg) | 7 | [体育场馆](previews/体育场馆.jpg) |
| 2 | [全校鸟瞰](previews/全校鸟瞰.jpg) | 8 | [西北院楼](previews/西北院楼.jpg) |
| 3 | [东门](previews/东门.jpg) | 9 | [教学西区](previews/教学西区.jpg) |
| 4 | [图书馆](previews/图书馆.jpg) | 0 | [信息楼](previews/信息楼.jpg) |
| 5 | [综合教学楼](previews/综合教学楼.jpg) | − | [西侧科研区](previews/西侧科研区.jpg) |
| 6 | [南侧院楼](previews/南侧院楼.jpg) | = | [室外球场](previews/室外球场.jpg) |

[湖畔黄昏](previews/湖畔黄昏.jpg)与湖畔全景共用 1 号机位。GLB 有 50 个组、147 个网格、141,957 个三角形，使用静态水面和简化树冠。每个单位约为一米，X 朝东、Y 朝上、Z 朝南。网页地面原点为东经 112.925°、北纬 28.166°，导出时 X 和 Z 各减 1000 米。接入其他场景时需核对原点、比例、朝向，另行设置碰撞和交互编号。

## 构建与复测

使用 Node.js 24，在仓库根目录执行以下命令。构建和导出会覆盖 `public/assets/campus/xiaoxiang/overview/` 中的同名文件。测试模式将截图写入已忽略的 `art/scratch/overview/`，省略 test 则更新预览图。

```sh
npm ci
node art/campus/overview/build.cjs
node art/campus/overview/export.cjs
node art/campus/overview/preview.cjs test
```

脚本使用仓库锁文件中的 Three.js、Rolldown 与 Playwright。在 Windows 上优先使用 Edge，可用 `EDGE_PATH` 指定兼容的浏览器，其他平台可先执行 `npx playwright install chromium`。标牌字形依赖生成机器上的中文字体。`terrain.json` 已裁切，构建无需 Python。`clip_site.py` 仅用于从旧版地形快照重新裁切，需 Shapely 2 和原始输入。

## 来源与使用范围

2026-12-29 由 Codex 为 CSU 项目制作模型、程序纹理和场景预览。地形、水体、路网和部分建筑轮廓来自 2026-12-28 的 [OpenStreetMap](https://www.openstreetmap.org/way/966198402)。模型和渲染图的地理要素 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[衍生数据](terrain.json)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。分享时保留署名。Three.js 的 MIT 许可见 [Three-LICENSE.txt](Three-LICENSE.txt)。

[104 张照片的来源索引](references.csv)记录对应机位、原始网页、许可和原件校验值。金贵楼和地信楼门廊参考 06-01、06-02，信息楼参考 04-01 至 04-03，体育区参考 05 组。素材包仅收录其中 6 张 CC0 或 CC BY-SA 照片，按各自原许可使用，逐项署名与链接见包内说明。已清理定位和设备元数据，保留画面和方向。其余照片以及卫星影像仅作本地比对。楼高、立面和绿化含估算，4 条施工记录仅保留地面轮廓。
