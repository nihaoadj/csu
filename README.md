# 中南大学潇湘校区 · 3D 解压沙盒

面向桌面键鼠的单机网页游戏。目标是在中南大学潇湘校区的三维场景里步行、驾驶、拆解建筑并一键复原。项目采用 Three.js、Rapier 3D、TypeScript 和 Vite。

**公开起点为浏览器启动框架。** 可检查场景加载、鼠标锁定、暂停恢复、声音与低动态设置。初始画面只有基础地面和天空。建筑、步行、武器及载具按[规划](docs/plans/2026-12-29-1304-feat-csu-xiaoxiang-sandbox-plan.md)分阶段接入。

## 开始开发

使用 Node.js 24、npm 和支持 WebGL 2 的桌面浏览器。

```sh
npm ci
npm run setup:git
npm run dev
```

打开终端提示的本地地址，点击开始后允许锁定鼠标，按 Esc 暂停。已有自定义 Git 钩子时先查看[协作说明](CONTRIBUTING.md#第一次参与)。

```sh
npm run verify
```

`verify` 顺序运行静态检查、严格类型检查、Vitest、生产构建和 Playwright。浏览器测试在 Windows 默认使用 Chrome，其他平台默认使用 Playwright Chromium。需要时先执行 `npx playwright install chromium` 并设置 `BROWSER_CHANNEL=chromium`。生产构建可通过 `npm run preview` 查看。

## 一起开发

开工先执行 `npm run updates`，查看队友的新提交、并行分支和重叠文件。需要接手任务时打开[团队动态](docs/team-updates.md)，其中有在做的任务、PR、模型认领入口和交接示例。
从[开放任务](https://github.com/nihaoadj/csu/issues)选取工作，或[报告问题](https://github.com/nihaoadj/csu/issues/new/choose)。[日常更新与协作](CONTRIBUTING.md)说明同步代码、分工、模型交接与合并流程。查看[更新记录](CHANGELOG.md)了解近期变化。外部贡献者可通过 fork 发起 PR。

## 项目入口

- [潇湘校区独立鸟瞰 v0.6.1](art/campus/overview/README.md)可查看 12 个片区、26 个近景、41 处大门和 18 个道具机位。按 E 直接看电动车，按 P、G、V 切换道具、大门和近景。下载[校区离线包](art/campus/packs/xiaoxiang-campus-v0.6.1.zip)或[场景道具包](art/campus/packs/xiaoxiang-props-v1.zip)后解压查看。
- [校园场景道具库](art/campus/props/README.md) 提供 16 件静态道具的近远景模型、离线预览和导出方法。
- [文档规范与索引](docs/README.md)说明每类更新写在哪里。[开发记录](docs/devlog/README.md)提供模板和实际示例。
- [初版规划](docs/plans/2026-12-29-1304-feat-csu-xiaoxiang-sandbox-plan.md) 提供玩法、键位、八个开发单元、依赖顺序与验收目标。
- [地图与建筑参考](docs/research/xiaoxiang-campus.md) 汇集五栋建筑的校方照片、地图条目与待核实细节。
- [技术栈](docs/tech-stack.md) 解释 Three.js、Rapier、Vite 和验证方案的选择。[依赖清单](package.json) 记录具体版本。
- [工程规范](CODING_STANDARDS.md) 和[审查标准](REVIEW.md)列出实现与验证要求。[规范依据](docs/engineering-sources.md)给出具体技能原文、取舍和检查入口。
- [项目协作规则](AGENTS.md) 与 [美术资产约定](art/README.md) 说明模块分工、编号和资源归档方式。

![潇湘校区首批建模范围和三处轮廓提示](docs/research/xiaoxiang-layout.svg)

## 首个可玩目标

从默认肩后视角按 V 切到第一人称，对图书馆的一扇窗开火。窗玻璃碎裂，窗框留下，再发一击可以打中窗后的墙面。切换到第三人称检查缺口，扩大开口后穿过，复原则重新阻挡。这个样板通过后再制作整栋建筑与相邻楼群。

| 位置 | 用途 |
| --- | --- |
| `docs/` | 规划、技术决定和建模证据 |
| `art/` | 可编辑的美术源文件，按校园、武器、载具、声音分开 |
| `public/assets/` | 浏览器直接加载的游戏资源 |
| `src/` | 核心循环、地图、物理、角色、武器、破坏、载具、反馈和界面 |
| `tests/` | 样例数据、单元、集成、端到端和实机验收记录 |
