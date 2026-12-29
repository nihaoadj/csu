---
title: CSU Xiaoxiang Destruction Sandbox - Plan
type: feat
date: 2026-12-29
deepened: 2026-12-29
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

# CSU Xiaoxiang Destruction Sandbox - Plan

## Goal Capsule

- **Objective**　玩家打开网页，就能在一眼认得出的中南大学新校区里随手拆楼、看清每次命中的结果，想再来一次就能立即重玩。
- **Means**　用可复原的三维校园、三种科幻武器、双视角和驾驶交互实现这段体验，技术方案见 KTD1 至 KTD8。
- **Authority**　用户最新决定优先。玩法按 R 编号验收，技术约定以 KTD 为准。校园事实查 [校园影像与地图索引](../research/xiaoxiang-campus.md)，项目协作约定见 [AGENTS.md](../../AGENTS.md)。
- **Delivery**　当前交付为规划、资料、技术选型和工程骨架。后续开发按 U1 至 U8 在一个变更集内分段试玩，采用 PR 时合并为一个 PR。
- **Ownership**　实现者负责模型接入、交互、验证和本地构建。对外发布与托管另行决定。
- **Stop conditions**　当前阶段到文档与骨架交付为止。游戏达到 Definition of Done 后交付试玩包。若单项素材来源不清，先用原创占位完成可独立验证的工作，保留相应外观验收项。

---

## Product Contract

### Summary

在中南大学潇湘校区的无人虚拟场景中，玩家可以步行或驾驶，切换观察视角，试用不同的科幻武器。首批还原图书馆、A 至 D 座教学楼及其间的前坪、水面、桥和树荫。见[分区与轮廓示意图](../research/xiaoxiang-layout.svg)。

### Problem Frame

解压游戏的乐趣来自玩家能预判下一击的结果，又有理由换个工具再试一次。所有材质都播放同一种爆炸，或烟尘散去后墙仍然完好，都会削弱这种掌控感。这里还要让熟悉中南大学的人在开火前就认出校园。

### Key Decisions

- **新校区优先，先做图书馆和教学楼。** Governs R2, R3. (session-settled: user-directed — chosen over starting at the main campus or splitting the first landmarks across campuses: the user prioritized the new campus library and teaching buildings.)

### Requirements

**进入与观察**

- R1. 玩家在桌面浏览器打开游戏后，可进入无倒计时、无强制任务的单人解压场景。
- R2. 地图选中南大学新校区，图书馆与教学楼组成首批可探索的连续区域。
- R3. 还原主要建筑的轮廓、立面和相对位置，近处能辨认窗格、廊桥、铺装及水岸细节。
- R4. 步行和驾驶均可在第一、第三人称间切换，保持控制对象与观察朝向连续。

**破坏与反馈**

- R5. 玩家能按落点逐步破坏每栋首批建筑，从一块构件剥落到整片立面、楼体分区依次解体，最终能清空该楼地上可见主体。
- R6. 不同武器改变操作方式和空间结果，分别支持单点冲击、沿轨迹连续切割、聚拢后抛散。
- R7. 每次有效命中都能从命中点、材质反应和声音辨识后果，关闭震动与声音后仍可区分材质、命中和落空。
- R8. 已移除的部件持续缺失，足够大的开口允许相应体积的角色或车辆通过。

**驾驶与重玩**

- R9. 玩家能上车、转向、加速、制动、撞击可破坏构件并在有空间时下车。
- R10. 复原无需重载网页，能清空破坏结果、归位载具并让玩家回到步行出生点。
- R11. 退出鼠标锁定或切到后台即暂停，主动继续后只响应新输入。

### Key Flows

- F1. **首次游玩**　加载完成后点击进入，从能看见图书馆及一段水岸的位置起步。按 V 切到眼位试射，走近缺口后再按 V 切回肩后观察，换武器扩大开口。覆盖 R1 至 R8。
- F2. **驾驶与复原**　靠近车辆上车，切换座舱与追尾视角，撞开残留构件，停车下车。随时可以恢复完整场景。覆盖 R4、R8 至 R11。

### Acceptance Examples

- AE1. Covers R5, R7, R8. 玻璃碎开后，下一发穿过空窗打在后面的板件上。窗框仍能挡住偏向边缘的射线。
- AE2. Covers R4, R8. 肩后镜头越过墙角看到目标，发射端仍被挡住时，准星提示遮挡，近墙收到命中。
- AE3. Covers R9. 车身四周没有可站立位置时，按下车键继续留在车里并提示挪车。移到空地后可下车。
- AE4. Covers R6, R10, R11. 正在聚拢碎块时切出页面，从暂停菜单复原再继续，旧碎块和旧音效全部消失，继续用的点击不触发发射。

### Scope Boundaries

- 本轮规划和工程目录可独立审查。运行入口、模型、声音和测试由后续开发交付。
- 地图以公开可见的室外环境为依据。穿出缺口后看到简化的楼板、侧壁和断面。破坏分区由美术和玩法共同设计，不推演现实结构。
- 首版不含联机、账号或跨会话保存。玩家若需要保留作品，再评估存档格式。
- 步行和常规制动足够验证两条主流程。若新增跨障或漂移需求，再评估跳跃和独立手刹。
- 首版不接入在线地图或实时建筑切割服务。离线制作可以固定参照视角和破坏边界，只有地图维护或任意形状切割成为明确要求时再评估。

#### Deferred to Follow-Up Work

- 沿同一地图扩建体育场、艺术楼等后续区域。其他校区、完整室内、触屏操控及更多载具按后续需求安排。

---

## Planning Contract

### Assumptions

以下是可调的首版设计，性能数字都是验证目标。校区和优先建筑已由用户选定。

- **平台**　先支持 Windows 上带键鼠的 Chrome 和 Edge，简体中文界面。实例使用单张连续地图，默认第三人称步行，场景里没有人群或战斗对手。
- **内容**　先做图书馆和 A 座的近景样板，再补 B、C、D 座及连廊。最终五栋均接入 R5。首个载具为原创四轮电动越野车，驾驶时用车身撞击，回到步行才能使用手持武器。
- **空间**　保留楼群顺序、临水关系与公共景观。缺少实测尺寸处用照片比例估算，优先让步行与驾车都自然。未证实的部分在资料索引标注。
- **体验**　可无限使用武器，以冷却、蓄力和碎片回落形成节奏。暂停菜单提供复原、音量和减少动态效果开关。默认跟随系统的减少动态效果偏好。

**拟定键位**

| 操作 | 步行 | 驾驶 |
| --- | --- | --- |
| WASD | 前后移动、左右平移 | 加速、制动后倒车、转向 |
| 鼠标 | 观察和瞄准 | 环视 |
| 左键 / 1、2、3 | 使用或切换武器 | 不发射 |
| V | 眼位 / 肩后 | 座舱 / 车后 |
| E | 近车上车 | 停稳后下车 |
| R / Esc | 复原 / 暂停 | 复原 / 暂停 |

**三种武器与驾驶反馈**

| 输入 | 玩家马上看到什么 | 延续和收尾 | 声音与镜头 |
| --- | --- | --- | --- |
| 1 脉冲炮，单击 | 瞄准点亮起短环，局部碎块向外翻 | 周围部件按距离依次响应，缺口轮廓留在原地 | 短促低频加材质尾音，镜头轻回弹 |
| 2 等离子切割器，按住拖动 | 窄亮线跟随准星，扫过部件留下热痕 | 连续扫过的构件成条剥落，松手后热痕渐暗 | 音高随接触变化，离开表面立即变轻 |
| 3 引力场发射器，按住再松开 | 场内松脱部件和碎块向一点聚拢 | 松开形成扇形抛散，先短暂失重再落地。空抓只提示范围 | 聚拢时音色收紧，释放时低频展开 |
| 车身有效撞击 | 车头接触处腾起粉尘，大片碎块向前滚动 | 悬挂回弹，持续顶住同一部件不反复结算 | 碰撞声随游戏车速分档，镜头保持地平线 |
| R 复原 | 缺口立即补齐，短暂描边扫过已修复部分 | 一次操作恢复可玩状态，描边不阻塞操作 | 短确认音，低动态模式只更新状态 |

**反馈节奏与验收目标**

- 角色按下发射时立即给出武器动作。有效命中后的首个渲染帧显示材质反应，约 80 至 250 ms 展开大块运动，随后 0.3 至 1.5 秒用少量碎屑和尾音收束。连射优先保住准星周围的可见范围。
- 预热后以 1920 × 1080 内部分辨率在 RTX 4070 Laptop GPU 上测标准档，连续破坏时帧时中位数目标不高于 16.7 ms，P95 不高于 25 ms。低档以 1280 × 720 在实际可用的集显上测，P95 目标不高于 33.3 ms。
- 离散输入事件到第一次提交对应画面，P95 目标不高于 50 ms。复原到碰撞和步行控制均已就绪的完整场景首帧，P95 目标不高于 500 ms。两者都是浏览器侧计时。
- 邀请三名熟悉新校区的体验者。先隐藏楼名，分别从实际出生视角和步行可达的教学区视角辨认两处地标。记录独立回答后再展示制作相机对照图。随后对同一立面试用三种武器，无文字提示时说出三种不同结果。地标辨认和武器辨识各以至少两人通过为目标，同一人可计入两项。单独记录“还想再来一轮”的原因与不适点。

### Key Technical Decisions

- KTD1. **单页静态站点。** 单机游戏可由静态主机直接提供，菜单与准星用原生 DOM 和 CSS 即可。使用 TypeScript 严格模式与 Vite。HUD 只读展示数据，模拟状态由游戏循环持有。Vite 负责[转译](https://vite.dev/guide/features.html#typescript)，类型检查独立执行。版本与检验范围见 [技术选型](../tech-stack.md)。
- KTD2. **Three.js WebGL 2 渲染。** 通过 [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) 分组加载 GLB。建筑按远中近分级，相同几何与材质的窗框、树木用 [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) 合批。水面用简化反射和细波纹，轮廓、遮挡与缺口优先于反射精度。
- KTD3. **独立接入 Rapier 3D。** 直接管理步进，暂停时所有对象同时停下。 [兼容包](https://rapier.rs/docs/user_guides/javascript/getting_started_js/)异步初始化成功后创建一个物理世界。用 1/60 秒固定步处理角色、车辆与碎块，每帧最多补四步，丢弃多余积压。输入保留时间顺序，按下事件只消费一次，显示只对连续位姿插值。
- KTD4. **建筑按稳定部件编号组织。** 每件有本地变换、材质组、网格、简化碰撞以及美术指定的相邻分区。编号跨细节级别保持一致。近景预切块，远景只对完好分区使用合并外壳。受损分区以简化部件按编号显隐。切换远近景或异步载入完成时重读当前状态，避免重新补上缺口。参照 R2、R3 及[五栋建筑资料](../research/xiaoxiang-campus.md)。
- KTD5. **破坏结果统一提交。** 武器和车辆只产生游戏命中事件。同一步内合并同一部件的有效作用，每件最多脱落一次。按预制分区推进连锁解体，保留断面。下一次查询前同步更新显示、碰撞与查询过滤。活动碎块与环境碰撞，普通射线、角色和车辆忽略碎块，引力场可单独选取。清除碎片不改变开口。
- KTD6. **控制权和视角分开。** 同一时刻仅步行或驾驶接收操作。V 只改镜头。用 [Rapier 场景查询](https://rapier.rs/docs/user_guides/javascript/scene_queries/) 对第三人称镜头做球形扫掠，对发射端到准星意向点做遮挡复核。下车先检查胶囊落点，还要从车身出口向该处做胶囊扫掠，忽略本车，拒绝隔墙落点。车辆采用[射线车轮控制器](https://rapier.rs/docs/user_guides/javascript/character_controller/)，在每次世界步进前更新。
- KTD7. **一条命中记录驱动画面与声音。** 记录落点、法线、材质、强度、武器、部件和回合编号。玻璃产生放射裂纹、亮片与脆响，浅色墙板出现崩边、粉尘与闷响，金属扭折、擦出短火花并带回响。Web Audio 限制重复声部。低动态关闭震屏、视场突变和强闪光，保留轮廓、碎裂方向与准星反馈。
- KTD8. **按回合复原。** 载入后保存静态初始清单。会话层直接处理复原，暂停期间也能执行，优先于同一步命中。先切换回合编号，再取消持续动作、旧回调和音源，清空输入、待结算事件、物理积压与插值快照。清除临时刚体并回填初始状态，保留暂停状态和偏好。迟到的旧回合资源只能写入共享缓存。共享模型、材质与声音缓冲保留到场景卸载，届时按 [Three.js 资源管理](https://threejs.org/manual/pages/how-to-dispose-of-objects.html) 释放。

### High-Level Technical Design

**模块与数据所有权**

```mermaid
flowchart TB
  Input[输入与暂停界面] --> Game[主循环与回合]
  Game --> Actor[角色或车辆]
  Game --> Tool[武器]
  Data[校园清单与部件编号] --> Map[场景与部件状态]
  Actor --> Physics[物理世界]
  Tool --> Physics
  Physics --> Damage[命中合并与破坏结算]
  Damage --> Map
  Map --> Physics
  Map --> Scene[渲染与相机]
  Damage --> FX[声音、特效与准星]
```

**物理步与渲染帧的顺序**

```mermaid
sequenceDiagram
  participant C as 主循环
  participant P as 物理世界
  participant D as 破坏状态
  participant V as 画面与声音
  loop 每帧零至四个固定步
  C->>P: 输入、遮挡查询和载具更新
  P->>P: 固定步进
  P->>D: 射线结果与撞击事件
  D->>D: 合并命中并更新部件
  D->>P: 移除失效碰撞并登记活动碎块
  D->>V: 登记部件变化和材质反馈
  end
  C->>V: 汇总当帧反馈并呈现一次
```

**页面生命周期**

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Retry: 核心资源失败
  Retry --> Loading: 手动重试
  Loading --> Ready: 地图与物理均就绪
  Ready --> Playing: 点击并锁定成功
  Ready --> Ready: 拒绝锁定并展示重试
  Playing --> Paused: 解锁或失焦
  Paused --> Playing: 点击继续并锁定成功
  Playing --> Playing: 复原并回到步行
  Paused --> Paused: 复原或继续被拒
```

**视角与载具组合**

```mermaid
flowchart LR
  FP[步行眼位] <-->|V| TP[肩后]
  FP <-->|E| Cab[驾驶座舱]
  TP <-->|E| Chase[车后]
  Cab <-->|V| Chase
```

**下车判断**

```mermaid
flowchart TB
  Exit[申请下车] --> Slow{已停稳}
  Slow -->|否| Stay[保持驾驶并提示]
  Slow -->|是| Try[依次检查左侧、右侧、车后]
  Try --> Floor{脚下可站立}
  Floor -->|是| Free{胶囊无重叠}
  Floor -->|否| Next{还有候选点}
  Free -->|否| Next
  Next -->|有| Try
  Next -->|无| Stay
  Free -->|是| Reach{出口至落点通畅}
  Reach -->|否| Next
  Reach -->|是| Walk[交还步行控制]
```

**部件状态和碎片回收**

```mermaid
flowchart LR
  Intact[完好] --> Worn[出现裂纹]
  Worn --> Gone[部件脱落]
  Intact -->|强命中| Gone
  Gone -->|只在复原时| Intact
  Worn -->|复原| Intact
  Gone -.->|产生| Debris[有限数量的活动碎块]
  Debris -->|引力聚拢| Held[吸附中保留]
  Held -->|抛出或取消| Debris
  Debris -->|未吸附且休眠或超时| Pool[回收]
  Held -->|复原| Pool
```

**从参照图到可加载资源**

```mermaid
flowchart LR
  Photo[公开资料与可信度] --> Block[按比例搭建体块]
  Block --> Eye[对齐参照视角]
  Eye --> Detail[立面、材质与断面]
  Detail --> Export[GLB 与部件清单]
  Export --> Check[验证编号、碰撞与包体]
```

**分区资产组成**

```mermaid
flowchart TB
  Zone[建筑分区] --> Shell[轮廓与远景]
  Zone --> Group[可破坏部件集合]
  Group --> Part[稳定部件编号]
  Part --> Mesh[近景网格与材质]
  Part --> Shape[碰撞代理]
  Part --> Shards[预切碎块与断面]
```

### Sequencing

先交付 U1 至 U4 的短试玩，使用图书馆正面一个可破坏开间，验证射击、切视角和复原。U5 扩展武器，U6 扩大到五栋建筑，U7 让车开遍同一片场地。U8 用完整玩法复测性能与舒适度。U5 和 U6 可独立推进。

### System-Wide Impact

建模与程序共享局部坐标，1 单位对应 1 米，Y 轴向上。每栋楼有独立原点，体量估算记录在资产台账。部件编号变更会同时影响材质响应、碰撞、远景及复原，导出时按同一清单核对。模型、声音与解码器从站内加载，校园资料链接仅供制作参考。

### Risks and Dependencies

| 风险 | 预警信号 | 处理 |
| --- | --- | --- |
| 把不同校区或时期的建筑拼在一起 | 参照角度对齐后轮廓仍冲突 | 按照片题名与日期查证，保留未核实标记 |
| 近景切块过细 | 首击卡顿或连续破坏帧时过高 | 预热共用材质，缩减活动碎块和反射，保留缺口 |
| 模型体积大 | 首次画面等待时间随地标数量增长 | 优先载入可见近区及全区粗模，按需补近景 |
| 视觉与碰撞不同步 | 穿过空洞仍命中旧墙 | 以 KTD5 的部件记录比对查询结果和渲染实例 |
| 复原后越玩越慢 | 控制器、监听器或材质计数持续增长 | 按 KTD8 分开回收回合资源与场景资源 |
| 照片或音效不能用于成品 | 资产来源或发布范围缺失 | 只作参考，使用原创模型、纹理与音效 |
| 设备差异影响观感 | 浏览器实际使用集显或软件渲染 | 写明实际 GPU 与画质档，分开记录性能数据 |

### Deferred Implementation Details

实际碎块上限、连锁节奏、音色层数、反射分辨率、近景切换距离和压缩格式由样板实测决定。楼座实测尺寸与不可见立面仍需补证，不影响第一段试玩。候选引擎、构建要求及各选项的代价见 [技术选型](../tech-stack.md)。

---

## Output Structure

工程已按下列职责划分。图中列的是目录骨架，后续新增文件以各单元为准。

```text
game1229/
  AGENTS.md
  README.md
  package.json
  docs/
    plans/
    research/
    tech-stack.md
  art/
    campus/
    weapons/
    vehicles/
    audio/
  public/assets/
    campus/xiaoxiang/
    weapons/
    vehicles/
    audio/
    fx/
  src/
    core/
    world/
    physics/
    player/
    weapons/
    destruction/
    feedback/
    vehicles/
    ui/
  tests/
    fixtures/
    unit/
    integration/
    e2e/
    manual/
```

---

## Implementation Units

### U1. Browser startup and pause

- **目标与依赖**　建立进入、暂停和恢复流程。覆盖 R1、R11，无前置单元。
- **文件**　补齐 `package.json`、`package-lock.json`、`tsconfig.json`、`index.html`、`src/main.ts`、`src/core/session.ts`、`src/core/loop.ts`、`src/ui/menu.ts`、`playwright.config.ts`。
- **做法**　遵循 KTD1、KTD3。先检测 [WebGL 2](https://threejs.org/docs/pages/WebGLRenderer.html)，再用简单地面验证生产构建。点击开始时申请[鼠标锁定](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API)并独立解锁[音频](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)。暂停清空输入和积压时间。
- **检查**　`tests/e2e/session.spec.ts` 检查页面状态，实际锁鼠授权另用有界面浏览器验证。
  1. 正常进入只启动一个循环。音频被拒仍能静音进入，鼠标被拒可再次点击。
  2. 无 WebGL 2 时显示原因。关键资源失败后连续点击重试，最终只有一套会话。
  3. 按住移动键切出页面 30 秒，再点击继续，无自动移动或时间跳跃。
- **验收**　从静态构建进入占位场景，连续暂停恢复十次，输入监听数保持稳定。

### U2. Library bay and campus asset contract

- **目标与依赖**　在 U1 中放入可近看的图书馆正立面样板。覆盖 R2、R3、R5。
- **文件**　`art/campus/library.blend`、`public/assets/campus/xiaoxiang/library.glb`、`public/assets/campus/xiaoxiang/campus.json`、`src/world/campus.ts`、`src/physics/world.ts`、`tests/fixtures/library-bay.json`。
- **做法**　按 KTD2、KTD4 和资料 L1 建出带玻璃、窗框、浅色饰面和内侧衬面的一个开间。给可拆部件标注所属楼、分区和材质。先校对远景比例，再加窗格细节。
- **检查**　`tests/integration/campus.test.ts` 核对资产映射，照片相似度由固定视角人工判读。
  1. 导入样板，玻璃、框和板件的编号各自唯一，显示与碰撞原点重合。
  2. 清单引用缺失网格或重复编号时指出具体条目，禁止带着错位的碰撞进入。
  3. 靠近再远离样板，窗格分组不变，远景编号可追溯。
- **验收**　样板在首屏可见，窗格比例和竖框阴影可与资料 L1 对照。

### U3. Walking and cameras

- **目标与依赖**　U1、U2 完成后可绕样板行走和切视角。覆盖 R4、R8、R11。
- **文件**　`src/player/input.ts`、`src/player/controller.ts`、`src/player/camera.ts`、`src/player/aim.ts`、`src/ui/reticle.ts`。
- **做法**　按 KTD6 驱动一个运动学胶囊，项目处理重力和朝向。眼位隐藏遮挡视线的角色网格，肩后展示原创角色。将实际命中点交给武器。
- **检查**　`tests/integration/camera.test.ts` 验证几何，`tests/e2e/view.spec.ts` 检查切换与控制权，舒适度另行试玩。
  1. 快速切换十次，观察方向连续，位置、速度和准星意向不漂移。
  2. Covers AE2. 靠墙转身时镜头回缩，准星指向真实遮挡面，离开后平滑恢复。
  3. 暂停中移动鼠标或按 V，恢复后朝向和模式保持暂停前状态。
- **验收**　两种视角能以相同落点指向样板，镜头和角色都不穿过完整墙面。

### U4. First impact and reset

- **目标与依赖**　在 U2、U3 上完成第一段可玩体验。覆盖 R5 至 R8、R10、R11。
- **文件**　`src/weapons/pulse.ts`、`src/destruction/parts.ts`、`src/destruction/debris.ts`、`src/feedback/impact.ts`、`src/feedback/audio.ts`、`src/core/reset.ts`、`public/assets/audio/impacts.json`。
- **做法**　按 KTD5、KTD7、KTD8 先接脉冲炮与三类材质。近处大碎块有短时物理运动，小碎屑只作视觉效果。共用碎片池只限制表现数量。
- **检查**　`tests/unit/parts.test.ts` 验证状态迁移，`tests/integration/reset.test.ts` 连接真实物理世界，听感需实机验证。
  1. Covers AE1. 连续击中同一扇窗，第二发命中后景。扩大开口后角色可穿过。
  2. 两次命中落在同一步同一部件，只产生一次脱落。碎片回收后洞口仍在。
  3. 复原和命中同一步到达，复原生效。之后射线重新命中完整样板。
  4. 同一帧补两个物理步，第一步破窗，第二步命中窗后。大碎块未落地时角色也能通过。
  5. 关闭声音和震屏仍能区分三种材质。射向天空不会出现击中提示。
- **验收**　可从完整样板一路拆到通过开口，再原地重玩。记录首击与持续破坏的首轮帧时。

### U5. Cutting and gravity

- **目标与依赖**　U4 后扩展另外两种操作。覆盖 R5 至 R7、R10、R11。
- **文件**　`src/weapons/loadout.ts`、`src/weapons/cutter.ts`、`src/weapons/gravity.ts`、`src/feedback/weapon-fx.ts`、`src/ui/hud.ts`、`public/assets/weapons/tools.glb`。
- **做法**　按 KTD3、KTD5、KTD7 实现持续命中和范围收放。切割按模拟时间采样并补齐扫过区间。引力场先剥离选中分区再吸附有限碎块。吸附期间仍计入数量上限，暂停休眠及超时回收。松手抛出后重启寿命计时，取消后恢复常规回收，复原立即清除。切武器、上车或失焦时停止持续动作，取消聚拢时释放约束，禁止误抛。
- **检查**　`tests/unit/weapons.test.ts` 覆盖动作时序，`tests/integration/weapon-world.test.ts` 验证空间结果，镜头观感另验。
  1. 同样的拖动在 30、60、144 Hz 下重放，切割路径覆盖相同部件，松手即停。
  2. 引力场面对完整板件、松散碎块和空地时分别产生剥离、聚拢和空抓提示。
  3. Covers AE4. 聚拢中切出并复原，继续后没有旧物体、蓄力声或抛射。
  4. 持续使用时分别换武器、暂停后直接继续，或在松手同一步复原。没有误抛与残音，须重新按下才能启动。
  5. 按住引力场超过普通碎块寿命，已吸附的碎块仍能抛出。反复聚拢不突破数量上限。
- **验收**　同一立面复原三次，分别留下集中缺口、条形缺口和成片剥离三种可辨结果。

### U6. Five buildings and landscape

- **目标与依赖**　U4 样板验收后扩建连续场景。覆盖 R2、R3、R5、R8、R10。
- **文件**　扩展 U2 的图书馆和清单，增加 `art/campus/teaching.blend`、`art/campus/landscape.blend`、`public/assets/campus/xiaoxiang/teaching.glb`、`public/assets/campus/xiaoxiang/landscape.glb`、`src/world/lod.ts`、`src/world/landscape.ts`、`docs/research/xiaoxiang-campus.md`。
- **做法**　按 KTD2、KTD4、KTD5 先完成图书馆与 A 座，再用相同流程制作 B、C、D 座。墙、窗、屋顶和楼板解体后同步更新远景。B、C 间连廊独立编号，任一关联楼座清空时让连廊脱落一次。草坡、道路、桥面和水岸保留可行驶边界。
- **检查**　`tests/integration/district.test.ts` 检查五栋的编号和碰撞，`tests/manual/campus.md` 对照资料 L1、L2、A1、BC1、D1 及全景 P1，截图不证明可通行。
  1. 逐栋使用正常武器输入拆除楼体，清空后地上主体的显示与阻挡碰撞均为零。其他楼的完好部件保持原样。
  2. 远处打穿后靠近再退远。即使近景迟到、旧回调在暂停复原后抵达，缺口和碰撞仍与当前回合一致。
  3. 在图书馆临水侧、A 座正面、B/C 间和 D 座草坡匹配视角，记录偏差和未核实面。
  4. 分别先拆 B、先拆 C、同一步清空两座。连廊均只脱落一次，单独清空连廊不改变两楼状态。
- **验收**　五栋可从同一场景步行到达，水岸与绿地能串起不同视角，五栋分别通过破坏及复原检查。

### U7. Electric rover

- **目标与依赖**　用 U3、U4、U5 的控制和命中接口接入车辆，在 U6 场景验收。覆盖 R4、R7 至 R11。
- **文件**　`src/vehicles/rover.ts`、`src/vehicles/seat.ts`、`src/vehicles/impact.ts`、`public/assets/vehicles/rover.glb`、`src/player/camera.ts`、`src/core/reset.ts`。
- **做法**　按 KTD5、KTD6 挂接动态底盘。车轮过滤自身和装饰碎屑。[接触力事件](https://rapier.rs/docs/user_guides/javascript/advanced_collision_detection_js/)只在有效撞击时生成一次破坏请求，分离后可再触发。上车停用步行碰撞和手持武器。出界时回最近可用地面点，保留已破坏区域。
- **检查**　`tests/integration/rover.test.ts` 验证控制器和碰撞，`tests/e2e/drive.spec.ts` 验证上车、换视角与复原，驾驶手感另验。
  1. Covers AE3. 行驶中禁止下车。停稳后若左右与后方都被挡住，保留驾驶权并提示挪车。
  2. 顶住墙面只触发一次有效撞击，车能开过宽度足够的开口。
  3. 座舱和车后视角切换时不重复加速，驾驶中复原后只有步行控制器响应。
  4. 坠出可玩边界后回到地面，原有缺口仍然存在。
  5. 切割或聚拢过程中上车，松开左键时没有延迟命中、误抛或循环音。
  6. 在薄墙边停车，拒绝隔墙下车。墙上已有足够大的开口时，可从同侧正常下车。
- **验收**　完成 F2，车轮贴地、制动有效，重置后无幽灵车体或悬空玩家。

### U8. Full session and performance

- **目标与依赖**　U5、U6、U7 完成后验证全流程并调节画质。覆盖 R1 至 R11。
- **文件**　`src/core/quality.ts`、`src/feedback/impact.ts`、`src/ui/menu.ts`、`tests/e2e/sandbox.spec.ts`、`tests/manual/playtest.md`、`README.md`。
- **做法**　按 KTD2、KTD7、KTD8 调整远景、反射、装饰性碎片和阴影。不同画质使用同一份命中结果。记录构建体积、首屏等待、帧时和试玩意见。
- **检查**　端到端脚本抓状态与资源计数。真实设备测画面、声音、输入和可辨认度。
  1. 顺序完成 F1、F2，再倒序切换驾驶、步行和武器，无状态串用。
  2. 连续拆除和复原 20 轮，控制器、碰撞体和监听数量回基线，已预热的共享资源计数趋稳。
  3. 切换画质、静音、低动态后重复同一组命中，缺口与通行结果一致。
- **验收**　提交下面的验证记录，清楚列出未通过、未能实测的机型和需调整的效果。

---

## Verification Contract

当前骨架没有可运行的游戏脚本。以下为 U1 起建立的检查入口和后续验收依据。

| 入口 | 范围 | 通过依据 |
| --- | --- | --- |
| `npm run typecheck` | U1 至 U8 | 严格类型检查通过 |
| `npm run build` | U1 至 U8 | U1 经 HTTP 提供静态产物，核心资源和 WASM 就绪。U2 起另验 GLB 加载 |
| `npm test` | U2 至 U7 | Vitest 运行单元及物理集成场景，结果与对应 U 编号的行为一致 |
| `npm run test:e2e` | U1、U3、U7、U8 | Playwright 对生产预览执行，覆盖进入、切视角、驾驶、复原与中断 |
| `tests/manual/campus.md` | U2、U6 | 固定场景图、对应来源和偏差表齐全，照片与推定分开 |
| `tests/manual/playtest.md` | U4 至 U8 | 记录实机 GPU、浏览器、分辨率、画质、帧时与盲测反馈 |

**测量方式**　生产构建预热 15 秒。每档测三轮，每轮 60 秒，分为步行观察、连续破坏、驾车撞击各 20 秒。固定输入序列与碎片随机种子，各轮分段报告中位数和 P95，以连续破坏段的最差一轮对照 Assumptions。每档另采集至少 100 次普通离散输入和 20 次复原，分开统计各自的 P95。后台暂停不计入帧时。把冷启动耗时、下载量与首次发射卡顿单列，保留基线供后续对比。

**证据边界**　浏览器计时取输入事件到首次提交对应渲染帧的时间，无法代表屏幕端到端延迟。无头浏览器结果只证明流程。显卡不可切换、缺少真人体验或某个机位无可靠照片时，逐项标为未验证。

---

## Definition of Done

- 各单元按自身验收项交付。F1、F2 与 AE1 至 AE4 可复现，R1 至 R11 有对应证据。
- 地图、材质、破坏、载具和复原通过手工及自动检查。性能与辨认度按约定目标逐项报告，未测项不得计为通过。
- 资产台账记录来源、作者、用途和发布范围。交付包仅含可发布资源。
- README 提供与实际脚本一致的运行说明、键位和兼容性限制。清除试验代码、废弃模型、临时输出和未使用依赖。
