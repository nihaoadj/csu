# 美术资产约定

`art/` 保存可编辑的自制或已获授权源文件，`public/assets/` 保存可直接发布的运行时资源。资料索引见[潇湘校区参考](../docs/research/xiaoxiang-campus.md)。公开照片仅供对照。临时文件放在已忽略的 `art/scratch/`。

## 交付路径

- `campus/` 保存地标、地形和植被源文件，导出到 `public/assets/campus/xiaoxiang/`。
- `weapons/` 和 `vehicles/` 分别保存手持武器、载具模型，导出到运行目录下的同名子目录。
- `audio/` 保留音效工程和原始录音，发布版音效放在 `public/assets/audio/`。特效图集放在 `public/assets/fx/`。

## 角色造型

2026-12-30，Codex 依据用户提供的正侧背视图和近照生成[角色网格和材质](../src/player/heroes/)。本地 `art/characters/projected/` 的 28 张 WebP 和对应模型仅用于本地试玩和对照。原图、衍生图及含这些贴图的 GLB 均未核实公开分发许可。各套造型的参考、重建范围、文件名和回读结果见[角色模型交接](../docs/devlog/2026-12-30-heroes-and-scoring.md#角色模型交接)。

## 校园资产

- 采用米制，运行时 Y 向上。当前图书馆与教学区使用[鸟瞰 v0.3.2](campus/overview/README.md) 的 GLB。[地标切分](../src/world/landmarks.ts)按图层、材质类别和空间格子分配编号，渲染、碰撞和复原共用编号。每次重新导出核对图层名、原点和坡道、桥头衔接。
- 以原始建筑轮廓制作完整网格，同时准备脱落件、破损边缘和简化碰撞。给材质分配可读分组，避免把玻璃与石质墙板合成无法区分的单一表面。
- 每个导出物登记一条可追溯记录，注明文件路径、制作者、来源、日期、使用范围、许可或原创依据、署名、对应镜头编号及推定细节。权属未核实的内容不进入发布目录。

## 旧版图书馆样板（仅用于资产回归测试）

2026-12-29，项目组用 Blender 根据 L1 正面及斜侧照片的可见比例原创建模。照片仅作参照，未嵌入游戏。几何、程序材质、招牌与广场配景可随本项目发布。外框采用[历史设计尺度](../docs/research/xiaoxiang-campus.md#图书馆和前坪的米制校准)，局部进深、牌面和未拍到的结构按照片估算，差异见[外观核对](../tests/manual/campus.md)。

- [建模脚本](campus/build_library.py) 生成 [Blender 源文件](campus/library.blend)、[旧版模型](../public/assets/campus/xiaoxiang/library.glb) 和[部件清单](../public/assets/campus/xiaoxiang/campus.json)。从根目录使用装有 `bpy==5.3.1` 的 Python 执行 `python art/campus/build_library.py`。脚本会覆盖三份产物，直接修改源文件前请先保存自己的版本。
- Blender 中的每个部件使用单位立方体网格和局部缩放，导出时保留 `partId` 和 `finish`。立面和广场材质由 [surfaces.ts](../src/world/surfaces.ts) 与 [plaza.ts](../src/world/plaza.ts) 生成。
- 场地采用[转换脚本](campus/extract_site.py)和[地图数据](../src/world/site.json)。原版来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，派生数据集使用 ODbL 1.0。Python 安装 `shapely==2.1.2` 后，可执行 `python art/campus/extract_site.py 路径/区域.json`。省略参数会读取实时数据，版本可能改变，需复查道路接点与水岸。
- 角色和三把武器由 [armor.ts](../src/player/armor.ts) 构造，冲击特效与[材质参数](../public/assets/audio/impacts.json)由 [feedback](../src/feedback) 在运行时生成。均为项目自制，未使用第三方角色、游戏资产或音乐。

## 教学区和外围

2026-12-29，项目组依据[参考镜头与地图记录](../docs/research/xiaoxiang-campus.md)编写参数模型，运行时生成几何与贴图。项目自制部分随项目发布，地图派生数据沿用上述来源和许可。无校方照片或在线底图随游戏分发。

- 教学区按 A 至 D 四座、AB、BC、CD 各两座连廊和教学楼庭院分组。旧版[参数化教学楼](../src/world/teaching.ts)仅保留作对照和回归测试。
- [外围建筑](../src/world/district.ts)按地图 way 编号分组。[体育场](../src/world/stadium.ts)按内外环生成独立看台，西看台已包含在内。立面、层高和座席采用简化参数。[植被与坡面](../src/world/landscape.ts)不代表实测清单。

## 独立预览与素材包

[校园道具库](campus/props/README.md)包含 16 件静态道具、近远景 GLB 和离线样景。[潇湘校区鸟瞰](campus/overview/README.md)保留独立查看器。主游戏按[图层绑定](../src/world/overview.ts)选取静态地面、场馆配景、东门和远景楼栋，按[道具摆放](../src/world/props.ts)实例化道具和碰撞框。重新导出后运行 `npm run verify`，并按[整合记录](../docs/devlog/2026-12-29-campus-integration.md)核对坐标和缺口。
