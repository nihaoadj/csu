# 中南大学潇湘校区 · 3D 解压沙盒

**潇湘校区试玩版**支持桌面键鼠。按 `M` 点击“三维鸟瞰”，可以在 21 个地点间移动。推荐先去图书馆大厅，按 `V` 切到第一人称，按 `2` 切开借还书台，再用 `3` 吸起碎块，松手抛出。到 A 座教室可以从里面打穿外墙。

![第三人称站在图书馆西侧前坪](tests/manual/garden-front.jpg)

## 怎么玩

点击“开始破坏”。如果左上角出现“按住右键拖动瞄准”，按住右键转动视角，松开后可以把鼠标移回屏幕中间。左键始终向准星射击。浏览器允许锁定时，直接移动鼠标即可瞄准。

按 `V` 切到第一人称，瞄准馆名下方的底排玻璃。短按一次左键看玻璃飞散，准星旁的数字是这一发拆掉的部件数。再按一次能击中后墙。保留的窗框仍会阻挡移动，瞄准缺口中间走进去。

| 操作 | 键鼠 |
| --- | --- |
| 行走 | `W A S D` |
| 瞄准 | 移动鼠标，未锁定时按住右键拖动 |
| 脉冲炮 | `1`，按住左键连射 |
| 等离子切割器 | `2`，按住左键沿窗框或墙面移动准星 |
| 引力场发射器 | `3`，按住左键聚拢，松开抛散 |
| [裂隙轨道炮](tests/manual/rail.jpg) | `4`，按住左键约 0.95 秒蓄满，松开贯穿多层墙板。短按可快速开孔 |
| [雷暴链弧器](tests/manual/arc.jpg) | `5`，按住自动连发。电弧向周围构件分叉，优先沿金属跳跃 |
| [恒星坍缩器](tests/manual/nova-wave.jpg) | `6`，左键发射。核心命中后逐圈扩大，连续冲击三次，长按待冷却结束自动再发 |
| [校园地图与三维鸟瞰](tests/manual/campus-live.jpg) | `M`，点编号或地点名称，保留武器、视角、得分和已破坏部分 |
| 第一、第三人称切换 | `V` |
| 复原整个场景并回到图书馆 | `R`，保留武器，暂停时也能使用 |
| 暂停或调整设置 | `Esc`，未锁定时也能点击右上角“暂停” |

在设置中勾选“拖动瞄准（不锁定鼠标）”即可跳过锁定请求。取消勾选后，点击“继续游戏”会重新尝试锁定。

先试 `6`，击中后按 `4` 蓄力，等第三轮冲击扫过再松开左键，看看能否穿透缺口后方的楼板。右下方色条显示恢复进度，轨道炮蓄力时准星外圈同步填满。切换武器或暂停会取消蓄力，已植入的核心在继续游戏后仍会爆发。镜头震动过强时，在设置里勾选“减少动态效果”。

图书馆前坪向左看，长椅后有一棵树。按 `2` 轻点树冠，能切掉局部枝叶。瞄准树干则会带倒剩余树冠。花坛可按小片清除，石质树池和地面草坪保留。详见[植物和破坏效果](tests/manual/playtest.md#植物与近景细节)。

枝叶、玻璃、金属、树干和石材类部件脱落分别计 5、10、20、25、30 分。2.5 秒内继续拆除可保持连击，第 10、20、30、40 件开始分别按 2、3、4、5 倍计分。按 `Esc` 看本局得分、最长连击和最高分。按 `R` 开新局，浏览器允许本地存储时保留最高分。不同来源的页面分别保存纪录。

图书馆外框参考历史设计尺寸，教学楼 A 至 D 座按地图、航拍和照片分栋建模。游戏现已接入鸟瞰地面、东门、球场、外围楼栋远景与 16 类道具。图书馆、教学楼与外围楼群的室内结构按游戏需求简化，楼层用途、道路宽度、标线、绿化及高差仍有估计，详见[外观对照与偏差](tests/manual/campus.md)和[地图整合记录](docs/devlog/2026-12-29-campus-integration.md)。载具仍在[后续规划](docs/plans/2026-12-29-1304-feat-csu-xiaoxiang-sandbox-plan.md)中。

## 开始开发

使用 Node.js 24、npm 和支持 WebGL 2 的桌面浏览器。

```sh
npm ci
npm run setup:git
npm run dev
```

打开终端提示的本地地址，点击开始，按 Esc 暂停。已有自定义 Git 钩子时先查看[协作说明](CONTRIBUTING.md#第一次参与)。

```sh
npm run verify
```

`verify` 顺序运行静态检查、严格类型检查、Vitest、生产构建和 Playwright。浏览器测试在 Windows 默认使用 Chrome，其他平台默认使用 Playwright Chromium。需要时先执行 `npx playwright install chromium` 并设置 `BROWSER_CHANNEL=chromium`。运行 `npm run build` 后用 `npm run preview` 查看生产版。模型和音效通过 HTTP 载入，双击 `dist/index.html` 无法正常启动。

## 一起开发

开工先执行 `npm run updates`，查看队友的新提交、并行分支和重叠文件。需要接手任务时打开[团队动态](docs/team-updates.md)，其中有在做的任务、PR、模型认领入口和交接示例。
从[开放任务](https://github.com/nihaoadj/csu/issues)选取工作，或[报告问题](https://github.com/nihaoadj/csu/issues/new/choose)。[日常更新与协作](CONTRIBUTING.md)说明同步代码、分工、模型交接与合并流程。查看[更新记录](CHANGELOG.md)了解近期变化。外部贡献者可通过 fork 发起 PR。

## 项目入口

- [潇湘校区独立鸟瞰](art/campus/overview/README.md)可查看 12 个机位和 40 个地标。下载[校区模型与素材包](art/campus/packs/xiaoxiang-campus-v0.2.0.zip)或[场景道具包](art/campus/packs/xiaoxiang-props-v1.zip)，解压后可离线预览。
- [校园场景道具库](art/campus/props/README.md) 提供 16 件静态道具的近远景模型、离线预览和导出方法。
- [文档规范与索引](docs/README.md)说明每类更新写在哪里。[开发记录](docs/devlog/README.md)提供模板和实际示例。
- [初版规划](docs/plans/2026-12-29-1304-feat-csu-xiaoxiang-sandbox-plan.md) 提供玩法、键位、八个开发单元、依赖顺序与验收目标。
- [地图与建筑参考](docs/research/xiaoxiang-campus.md) 汇集五栋建筑的校方照片、地图条目与待核实细节。
- [技术栈](docs/tech-stack.md) 解释 Three.js、Rapier、Vite 和验证方案的选择。[依赖清单](package.json) 记录具体版本。
- [工程规范](CODING_STANDARDS.md) 和[审查标准](REVIEW.md)列出实现与验证要求。[规范依据](docs/engineering-sources.md)给出具体技能原文、取舍和检查入口。
- [项目协作规则](AGENTS.md) 与 [美术资产约定](art/README.md) 说明模块分工、编号和资源归档方式。

![潇湘校区首批建模范围和三处轮廓提示](docs/research/xiaoxiang-layout.svg)

## 试玩与工程目录

[试玩记录](tests/manual/playtest.md)包含双视角截图、首击与连续破坏的帧时和未验证项。[开发记录](docs/devlog/2026-12-29-library-pulse.md)说明碰撞、破坏和音频的复测方法。

| 位置 | 用途 |
| --- | --- |
| `docs/` | 规划、技术决定和建模证据 |
| `art/` | 可编辑的美术源文件，按校园、武器、载具、声音分开 |
| `public/assets/` | 浏览器直接加载的游戏资源 |
| `src/` | 核心循环、地图、物理、角色、武器、破坏、载具、反馈和界面 |
| `tests/` | 样例数据、单元、集成、端到端和实机验收记录 |
