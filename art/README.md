# 美术资产约定

`art/` 保存可编辑的自制或已获授权源文件，`public/assets/` 保存可直接发布的运行时资源。资料索引见[潇湘校区参考](../docs/research/xiaoxiang-campus.md)。公开照片仅供对照。临时文件放在已忽略的 `art/scratch/`。

## 交付路径

- `campus/` 保存地标、地形和植被源文件，导出到 `public/assets/campus/xiaoxiang/`。
- `weapons/` 和 `vehicles/` 分别保存手持武器、载具模型，导出到运行目录下的同名子目录。
- `audio/` 保留音效工程和原始录音，发布版音效放在 `public/assets/audio/`。特效图集放在 `public/assets/fx/`。

## 校园资产

- 采用米制，运行时 Y 向上。楼栋用 `library`、`teaching-a` 至 `teaching-d`，B/C 连廊用 `bridge-bc`。每个可破坏部件在清单里有唯一编号。
- 例子 `library.front.window.012` 代表一件游戏窗格。不同细节级别、渲染网格与碰撞沿用同一编号。更换贴图或导出顺序不改变编号。
- 以原始建筑轮廓制作完整网格，同时准备脱落件、破损边缘和简化碰撞。给材质分配可读分组，避免把玻璃与石质墙板合成无法区分的单一表面。
- 每个导出物登记一条可追溯记录，注明文件路径、制作者、来源、日期、使用范围、许可或原创依据、署名、对应镜头编号及推定细节。权属未核实的内容不进入发布目录。

## 图书馆样板

2026-12-29，项目组用 Blender 根据 L1 正面及斜侧照片的可见比例原创建模。照片仅作参照，未嵌入游戏。几何、程序材质、招牌与广场配景可随本项目发布。高度、进深、牌面和未拍到的结构按游戏场景估算，差异见[外观核对](../tests/manual/campus.md)。

- [建模脚本](campus/build_library.py) 生成 [Blender 源文件](campus/library.blend)、[运行模型](../public/assets/campus/xiaoxiang/library.glb) 和[部件清单](../public/assets/campus/xiaoxiang/campus.json)。从根目录使用装有 `bpy==5.3.1` 的 Python 执行 `python art/campus/build_library.py`。脚本会覆盖三份产物，直接修改源文件前请先保存自己的版本。
- Blender 中的每个部件使用单位立方体网格和局部缩放，导出时保留 `partId` 和 `finish`。立面和广场材质由 [surfaces.ts](../src/world/surfaces.ts) 与 [plaza.ts](../src/world/plaza.ts) 生成。
