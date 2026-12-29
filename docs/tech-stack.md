# 技术选型

**采用 TypeScript、Vite、Three.js、Rapier 3D 和 Web Audio。** 第一版是浏览器中的单机 3D 游戏。静态文件通过 HTTP 提供，场景和物理模拟在客户端运行。无需账户、数据库或专用游戏服务器。

## 工具和依赖

[package.json](../package.json) 是直接依赖版本的唯一清单。2026-12-29 通过 npm 公共注册表逐项核对了版本元数据。依赖由 [package-lock.json](../package-lock.json) 锁定，使用 `npm ci` 安装。启动框架的运行和验证命令见[项目入口](../README.md#开始开发)。

| 领域 | 选择 | 选用理由 | 最早验证点 |
| --- | --- | --- | --- |
| 本地工具 | Node.js 24、npm 11 | 本机为 Node 24.14.0、npm 11.9.0，满足所选 Vite 和 Vitest 的 Node 版本声明 | U1 生成并保留 npm 锁文件 |
| 静态检查 | [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) | 检查 TypeScript 与脚本中的正确性问题、显式 any 和 debugger，类型推导由 tsc 独立检查 | `npm run lint`，并入 `npm run verify` |
| 构建与类型 | [Vite](https://vite.dev/guide/)、TypeScript 严格模式 | 可直接产出[静态站点](https://vite.dev/guide/static-deploy.html)。[编译转译与类型检查分开](https://vite.dev/guide/features.html#typescript) | U1 用生产预览检验资源路径 |
| 三维渲染 | [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)、同发行系列的 @types/three | 可分别管理建筑分区、实例、阴影、水面与双镜头。基线为 WebGL 2 | U1 验证上下文创建，U2 看样板近景和批次 |
| 物理 | [@dimforge/rapier3d-compat](https://rapier.rs/docs/user_guides/javascript/getting_started_js/) | 同一世界支持[角色及射线车辆](https://rapier.rs/docs/user_guides/javascript/character_controller/)、刚体与[空间查询](https://rapier.rs/docs/user_guides/javascript/scene_queries/) | U1 量化内嵌 WASM 下载与初始化，U7 检查车辆 |
| 操作与界面 | 原生 DOM、CSS、[Pointer Lock](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API) | 菜单与准星状态少。输入只绑定一张画布，镜头切换不需要重建控件 | U1 验证锁定拒绝、[页面隐藏](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)与恢复 |
| 音效 | [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) | 可独立混合武器起音、材料破裂、碎块落地及空间衰减 | U4 验证点击解锁、强弱层级、静音与中止 |
| 美术 | Blender 源文件、[glTF 2.0 / GLB](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html)、[GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) | 可在离线制作阶段统一比例、原点、材质和命名。模型可替换，部件编号稳定 | U2 导出单个开间并检查视角、法线、碰撞 |
| 验证 | [Vitest](https://vitest.dev/guide/)、[Playwright](https://playwright.dev/docs/intro)、实机试玩 | 分别检验逻辑与物理、浏览器交互、真实观感和帧时 | U1 确定脚本与浏览器运行方式，U4 采集首个手感基线 |

## 为什么这样组合

- **三维引擎。** [Babylon.js 的物理系统](https://doc.babylonjs.com/features/featuresDeepDive/physics)配合 Havok 也是可行路线。当前更重视步行、驾驶和局部破坏共用同一套查询与复原逻辑。Rapier 有现成车辆控制器，Three.js 有[对应示例](https://threejs.org/examples/physics_rapier_vehicle_controller.html)。代价是项目需自行管理镜头遮挡、控制权及资源释放。两条路线没有做帧率对测。
- **接入方式。** 通过 npm 直接管理 Rapier。Three.js 的 [RapierPhysics 附件](https://threejs.org/docs/pages/RapierPhysics.html)默认从 CDN 获取依赖。直接接入可由主循环统一安排暂停、车辆更新与复原，同时避免运行时依赖外站。兼容包内嵌 WASM，会增加脚本传输和启动开销。
- **破坏粒度。** 优先在模型中预切分区，为玻璃、饰面、金属分别准备缺口边缘与脱落件。连续切割沿扫过的部件推进。精度受预切密度限制，收益是可以提前控制最坏情况下的几何量，也能精确复原。
- **重复细节。** [实例渲染](https://threejs.org/docs/pages/InstancedMesh.html)适合重复的窗框和树木。单个部件脱落后必须保持编号映射正确。远景合批的边界以可整体替换的分区为准。纹理压缩和几何压缩只在实测体积需要时加入相应解码器。
- **低动态。** 按 [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) 给出初始设置。把震屏与命中结果解耦，方便调强度和做听感对照。

## 首轮实测

Windows 的 Chrome 在[图书馆试玩](../tests/manual/playtest.md)中报告 NVIDIA GeForce RTX 4070 Laptop GPU。AMD Radeon 610M、分档画质、独立 WASM 初始化开销与完整路线仍待测量。采样方法见[实现规划](plans/2026-12-29-1304-feat-csu-xiaoxiang-sandbox-plan.md#verification-contract)。

图书馆的 Blender 工程、GLB 和部件清单通过 Python 的 `bpy` 生成。[美术约定](../art/README.md#图书馆样板)记录生成命令与来源。运行游戏只需构建产物。
