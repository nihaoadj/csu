# 角色技能与武器共用破坏计分

2026-12-30 · Codex · 角色、破坏、界面 · 本地验证 · `feat/library-pulse`，基于 [50cef54](https://github.com/nihaoadj/csu/commit/50cef54)

## 结果

角色技能和武器都通过 [Round.advance](../../src/core/reset.ts) 对本步首次脱落的部件计分。连击可到 10 倍，另有按连击数和拆除速度计算的奖励。玩家操作见[怎么冲高分](../../README.md#怎么冲高分)。

## 原因与改动

旧版 40 件就到达倍率上限，大范围冲击的后续拆除缺少目标。一次冲击又可能分几步传递到支承件、连廊和树冠。[部件状态](../../src/destruction/parts.ts)已经负责去重，因此计分只消费新增脱落列表。碎块数量、武器切换和相机画面不影响入账件数。

[Score](../../src/core/score.ts) 逐件计算。材料分加倍率增量构成部件实得分。各档奖励独立累加，速拆队列最多保留 14 个未匹配时间戳。暂停冻结模拟时间。第 150 个无命中物理步结束连击，已得分保留。

- [osu! 的结算实现](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game/Rulesets/Scoring/ScoreProcessor.cs#L248-L273) 分别处理奖励贡献与连击贡献。本项目在暂停菜单分列材料、倍率、连击与速拆，方便核账。
- [Neverball 的计数反馈](https://github.com/Neverball/neverball/blob/536cdb20174099701dc0431b4c179148712343ee/ball/hud.c#L263-L294) 按增量分档放大计数，并在达成目标时单独提示。本项目在[计分界面](../../src/ui/score.ts)合并短间隔跳分，按增量放大数字。升档和破纪录另外提示，减少动态效果时保留文字。阈值与奖励数值为本项目的试玩设定。

## 跳跃、摆荡与响指

- [Insomniac 开发访谈](https://blog.playstation.com/2018/09/06/insomniac-interview-the-tech-behind-marvels-spider-man/)提到在建筑和树木上选取挂点，换点时保留动量。这里用 [Rapier 射线选点](../../src/player/web.ts)，从准星确认的高处或前方扇形范围中选取可见部件。最大射程 92 米。开始时只收掉多余绳长，之后保留切线速度并限制向外位移。落地缓冲、远距离起摆辅助和贴墙转向为项目自行设定。按住方向键才主动向前换点，遮挡或拆掉锚点后长按可重新搜索。
- [通用跳跃](../../src/player/controller.ts)与步行共用胶囊体。起跳速度 7.8 米每秒，重力加速度 18 米每秒平方。落地前缓冲 120 毫秒，离开地面宽限 95 毫秒。固定步下的第 26 步竖直速度接近零，实测极小位移会产生一次 0.44 米的异常修正。该步跳过静止扫掠，测试记录站立时胶囊中心约 0.9 米，最高约 2.525 米。
- [迪士尼 D23 的影片资料](https://d23.com/a-to-z/avengers-infinity-war-film/)提供六颗无限宝石的角色背景。六色标记、三段破坏半径和时间是本项目的玩法设计。[响指](../../src/player/snap.ts)在命中、0.18 秒、0.44 秒按最终半径的 35%、67%、100% 查询，每次只处理场内现存部件。暂停冻结模拟，复原或传送取消剩余冲击。减少动态效果时保留范围标记和文字，关闭镜头摇晃、扩展视野和冲击粒子。

## 高空摆荡

2026-12-30 · Codex · 移动、镜头、反馈 · `feat/library-pulse`，基于 [3ea05ba](https://github.com/nihaoadj/csu/commit/3ea05ba)

前坪按住 `F` 接近立面时，收绳和提前换点会让人只感到向墙面移动。根据 [PlayStation 试玩介绍](https://blog.playstation.com/2018/06/15/playing-marvels-spider-man-made-me-feel-like-spider-man/)对抓引和摆荡的区分，以及 [Ryan Smith 的开发访谈](https://www.gamedeveloper.com/design/don-t-mean-a-thing-if-you-ain-t-got-that-swing-in-i-spider-man-i-)中松手时机对飞行方向的影响，把 `Q` 单独留给长弧线。空中挂点、起跃辅助、速度和自动放丝时机由本项目自行设计。

- [SkySwing](../../src/player/sky-swing.ts) 起跃时用向下射线估计前方屋顶高度，空中接丝时按入射速度的垂线放置挂点。参考 [OpenStax 单摆原理](https://openstax.org/books/university-physics-volume-1/pages/15-4-pendulums)，在绳长固定的一段内分两次积分重力的切向分量，中间让位置与速度沿同一圆弧转过相同角度。默认绳长 32 米，低处按净空缩短。回升到入摆高度自动放丝，手动放丝保留该时刻的切向速度。
- [Abilities](../../src/player/abilities.ts) 只给实体挂点保留可切割目标，空中挂点只用于移动和渲染。角色胶囊按每个固定步的弦位移扫掠，若受阻则取实际速度并断丝。起跃预判只覆盖初始方向，途中转向仍需自行避开高墙。
- 曾在 12 米高、竖直速度为零时两秒内连续挂了 29 次。顶点附近一接上就满足回升条件。改为先积累足够下落速度，低处提前接丝，保留最小下落速度门槛。[动作测试](../../tests/integration/abilities.test.ts)覆盖该场景、连续三段摆动、松手、转向、蹬跳、碰撞与技能互切。[浏览器复测](../../tests/e2e/abilities.spec.ts)从图书馆前坪起跃，操作见[试玩记录](../../tests/manual/playtest.md)。

### 高空摆荡复测

`npm run verify` 的静态检查、类型检查、89 项 Vitest 和构建通过。主包仍有体积提醒。32 项 Playwright 首轮通过 29 项。新用例在同一物理步按了复原和抓引，复原优先清空输入。改为等复原切回第三人称后再抓引。原角色刷新和首帧失败重试用例两次在校园加载时超时，改为先等就绪或报错阶段，保留原控件与错误内容断言。三项用 `npm run test:e2e -- --last-failed` 分批复测通过，测试调整后重新检查 lint 和类型。

## 角色模型交接

[角色骨架](../../src/player/specialists.ts) 内部使用厘米，根节点按 0.01 缩放到米。第一人称沿用对应前臂网格。游戏用代码驱动关节、喷口和手势，独立 GLB 为保留节点层级的站姿。三人身高按游戏镜头与共享碰撞体调整。

美术依据为用户提供的多视图及近照。默认造型按最后一批参考，经典蛛纹、红金战甲和戴盔重甲分别对应不同服装。另有白色蛛徽及无盔战袍。网格、反射、微表面、部分布纹和遮挡区域依据图片重建。关节处有拼接，掌背与甲片纹理的细节受原图限制。仅凭二维图不能核对原始拓扑、背面遮挡或材质参数。

[表面处理](../../src/player/heroes/finish.ts)按金属、清漆、织物和皮肤分别设置反射与微纹理。[局部浮雕](../../src/player/heroes/relief.ts)根据接缝附近的颜色差估算法线，用粗糙度和金属度控制高光。网格负责外轮廓、甲片厚度、镜片和宝石切面。第一人称飞行时，掌心炮的光束起点随手掌移动，命中点沿用物理检测的结果。

| 本地导出 | 参考与重点核对位置 | 回读三角面 |
| --- | --- | ---: |
| `iron-man.glb` | 红金三视图，面罩眼缝、反应堆、背甲、指节护甲 | 125,104 |
| `spider-man.glb` | 经典五视图，镜片、胸背蛛徽、腰带和手套蛛网 | 44,904 |
| `spider-white.glb` | 白徽正侧照和红徽背照，白色指节与胸徽 | 60,664 |
| `thanos.glb` | 重甲三视图，头盔、肩甲、护臂与左手六颗宝石 | 190,682 |
| `thanos-unmasked.glb` | 无盔全身与面部近照，下颌、金色领甲和战袍 | 158,852 |

在同一套参考图可用的本地 Windows 环境，使用 Node.js 24 和已安装的 Chrome 运行以下脚本，再重新构建。脚本按三张指定原图的像素坐标采样，换图后需重新标定。
```powershell
node scripts/bake-heroes.ts iron-1024x895.png spider-1024x594.png thanos-1600x1060.png
npm run build
```

原图位于仓库外。上面的脚本生成 28 张 WebP。另有本地近照的面部明暗采样 `art/characters/projected/face-occlusion.txt`，脚本不生成该文件，缺省时依据五官与下颌几何位置计算阴影。`art/characters/projected/` 的衍生贴图仅用于本地构建，缺省时采用程序化材质。包含贴图的构建、导出文件和衍生数据尚未核实公开分发授权，交付范围限于本地。

## 验证

- [计分单测](../../tests/unit/score.test.ts)覆盖批处理、跨档、连续速拆、超时和复原。[技能集成测试](../../tests/integration/abilities.test.ts)覆盖真实物理碰撞和部件状态。
- 浏览器复测入口为[得分核对](../../tests/e2e/score.spec.ts)、[角色技能](../../tests/e2e/abilities.spec.ts)和[武器测试](../../tests/e2e/weapons.spec.ts)。离线版逐项复核见[试玩记录](../../tests/manual/playtest.md#连击分与速拆奖励)。
- 高空摆荡加入前，静态检查、构建和 82 项 Vitest 通过。主包仍有体积提醒。31 项 Playwright 首轮 30 项通过，音效请求挂起用例在校园仍加载时等候音量控件禁用超时。该用例原样单跑两次通过。按启动顺序先等待首帧就绪再核对控件，保留原禁用、开火和复原断言，改后再单跑两次通过。
- 离线游戏复测了双视角、三人技能和得分明细。用 GLTFLoader 回读五套模型，校验 ZIP 内每个文件，离线图鉴逐套检查正侧背、近景和线框，未发出网络请求。
- 本机浏览器未做真人听感和操作舒适度验收。新增奖励会提升分数，历史最高分沿用 `xiaoxiang.best.v1`。旧版分数只作个人留存。
