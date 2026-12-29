# 中南大学潇湘校区 · 首批建筑参考

**建模范围包括图书馆、A 至 D 座教学楼和它们之间的公共景观。** 新校区现名潇湘校区，南校区现名麓南校区。检索历史照片时保留旧名，归档用 `xiaoxiang`。[湖南日报校区更名报道](https://www.hunantoday.cn/news/xhn/202501/27316742.html) 与 [中南大学图书馆馆舍名录](https://lib.csu.edu.cn/gk/bgjs.htm) 可相互核对。

资料核对日期为 2026-12-29。下文把画面可见内容、根据位置做出的推定和游戏美术选择分开。资料可支持外观重建，尚未取得测绘尺度、完整立面或现成三维资产。

## 图书馆和前坪的米制校准

首个可试玩区域以图书馆西门为主要观察面。[建模脚本](../../art/campus/build_library.py) 和[空间数据转换脚本](../../art/campus/extract_site.py)分别保留尺度和坐标来源。以下参数用于模型校准，现场一比一精度仍待测绘资料核实。

| 项目 | 采用值与证据 | 适用范围与不确定性 |
| --- | --- | --- |
| 建筑外框 | [施工组织设计公开转载](https://max.book118.com/html/2021/1009/6011200033004022.shtm)列出南北 144.6 m、东西 72 m，主馆 7 层、北翼 4 层、南翼 3 层。[同一文档的另一份预览](https://www.studocu.com/row/document/qinghai-university/cas-28578-16-7-ethyl-glycidate-pmk-oil/中南大学新校区图书馆施工组织设计1-中南大学新校区图书馆施工组织设计1/99680774)记载总高 33.6 m | 属于同一历史设计的两个转载。模型用上述三向总尺寸约束外框。楼内分层、塔片突出量、檐高、窗宽和入口进深仍按照片估算 |
| 平面冲突 | [OSM 图书馆轮廓](https://www.openstreetmap.org/way/272333087)投影后南北约 159 m、东西约 75 m，地图高度标签 21 m | 可能存在测绘、取点和附属体量差异。采用文档的建筑尺度，地图用于朝向、退界和临水关系。外框测试只验证模型满足选定数值 |
| 道路与广场 | 提取[天鹅路](https://www.openstreetmap.org/way/382804977)、[致远路](https://www.openstreetmap.org/way/382809343)、[笃行桥](https://www.openstreetmap.org/way/382807524)、[前坪绿地](https://www.openstreetmap.org/way/382796824)及[停车区](https://www.openstreetmap.org/way/601858255) | 保留各自折线、边界和双向道路接点。路面宽度、标线、人行横道、桥面高度、路灯、树池和车辆排布为游戏估计 |
| 水岸与景观 | [水岸一](https://www.openstreetmap.org/way/382863603)、[水岸二](https://www.openstreetmap.org/way/382863560)，结合 P1、L2 对照 | 平面取自地图。岸高、花坛、铺装、树种、远景群山和内部衬墙为简化场景。教学区和西侧体育区的校准见下节 |

[运行数据 site.json](../../src/world/site.json) 由 2026-12-29 的 [OpenStreetMap 区域数据](https://api.openstreetmap.org/api/0.6/map.json?bbox=112.9251,28.149,112.946,28.1665) 投影、裁剪并按厘米取整。原点为 28.152985° N、112.938710° E，X 向南、Y 向上、Z 向西，单位米。坐标的取整精度与地物的定位误差需分开理解。数据含来源、对象编号和版本，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，该派生数据集按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。发布时保留署名和数据获取途径。

## 扩展到校界

按[校界 966198402](https://www.openstreetmap.org/way/966198402)投影得到约 1.161 km²。此数值描述导入范围，不能替代校方用地统计。校内线段按交点分段，当前保留 61 段道路、46 段服务道路、13 段步道、14 段桥面、6 片水面和 57 块绿地。段数不等于道路或桥梁座数。行走范围使用更大的矩形，边界外配景简化。

| 位置 | 校准依据 | 模型选择与未知项 |
| --- | --- | --- |
| 教学区 | [A](https://www.openstreetmap.org/way/382786880)、[B](https://www.openstreetmap.org/way/382796822)、[C](https://www.openstreetmap.org/way/382796818)、[D](https://www.openstreetmap.org/way/381902395) 对照下方 A1、BC1、D1 | 根据折点调整楼翼、凹口和楼间距。暂取层高 4.2 m，A 四层、B/C 六层、D 三至四层。窗格、牌面、层数与内部开间待复测 |
| B/C 与 D 座 | [东廊](https://www.openstreetmap.org/way/1253896188)、[西廊](https://www.openstreetmap.org/way/1253896187)、[情人坡](https://www.openstreetmap.org/way/1026539906) | 根据两个独立轮廓布置廊桥。斜撑节距、桥层、坡高 4.8 m、两段扇形半径 80 m 和 54 m 均为拟合值 |
| 中轴与西侧体育区 | [校方走访记录](https://csup.csu.edu.cn/info/1027/1063.htm)、[体育教研部场地记录](https://sports.csu.edu.cn/info/2710/8134.htm)、[新校体育场内外环](https://www.openstreetmap.org/relation/17880215)、[北侧跑道](https://www.openstreetmap.org/way/1184141286) | 中轴部分路段表现为红色，具体起止点待核。以带内外环的体育场作主场，北侧田径场作副场。按 96 个方向采样轮廓，屋盖高差、座椅、通道和球门均简化 |
| 外围体块 | [综合实验楼](https://www.openstreetmap.org/way/381902397)、[外语网络楼](https://www.openstreetmap.org/way/382786879)、[建筑与艺术学院](https://www.openstreetmap.org/way/382863583)、[体育馆](https://www.openstreetmap.org/way/983556518)等 | 44 条普通建筑轮廓含重叠附属体、平台和体育场西看台。西看台并入体育场。其余按各自周界生成墙窗与屋顶，优先采用地图层数、高度标签，缺失时估算。未逐栋复原入口和内装 |

下图为早期规划示意。游戏地图直接绘制上述投影，当前试玩场地见[模型截图与偏差表](../../tests/manual/campus.md)。

![教学区、图书馆和滨水空间的相对关系示意](./xiaoxiang-layout.svg)

## 如何读这张图

- **楼群顺序。** 从 A 座一端沿楼群依次是 B、C、D 座，B 与 C 之间有架空连廊。图书馆在教学楼群东侧，之间留出前坪、草地和成排树木。可用[校方全景 P1](https://zhaosheng.csu.edu.cn/images/25/05/27/1ef4l85ko7/16.jpg)检查两组建筑之间的留白。
- **地图依据。** [中南大学商学院新生指南](https://bs.csu.edu.cn/bks/info/1066/1316.htm)列出四座教学楼。[学校办公室校园地图](https://office.csu.edu.cn/index/xydt.htm)默认标注第一办公楼，未用它定位本片区。楼序、楼群和水岸关系另与 OpenStreetMap 对象及校方航拍交叉核对。
- **精度边界。** 图中方位、轮廓和留白只用于排布体块。没有标示实测尺度、准确路网或室内构造。不同来源对水体称呼有差异，首批资产按“图书馆水岸”“D 座草坡”命名。
- **空间资料署名。** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL](https://opendatacommons.org/licenses/odbl/1-0/)。核对条目为 [A 座](https://www.openstreetmap.org/way/382786880)、[B 座](https://www.openstreetmap.org/way/382796822)、[C 座](https://www.openstreetmap.org/way/382796818)、[D 座](https://www.openstreetmap.org/way/381902395)、[图书馆](https://www.openstreetmap.org/way/272333087)。示意图自行绘制，未使用在线地图瓦片。

## 建模参考镜头

照片按可复拍的画面命名。校方公开相册见招生网[潇湘校区](https://zhaosheng.csu.edu.cn/xyfc/xxxq.htm)、[校园景观组](https://zhaosheng.csu.edu.cn/xyfc/xxxq/7.htm)、[航拍组](https://zhaosheng.csu.edu.cn/xyfc/xxxq/6.htm)。以下直链对应本次核过的具体图片，若相册换页，可按文件名找回。

| 编号与镜头 | 照片中可见或文字明确的特征 | 制作和比对重点 |
| --- | --- | --- |
| P1 · [全景 16.jpg](https://zhaosheng.csu.edu.cn/images/25/05/27/1ef4l85ko7/16.jpg) | 一侧为长条楼群和两片扇形屋面，另一侧为临水图书馆，中间留出绿地。桥、水面和远山分出前后层次 | 先对齐天际线、两组楼之间的空隙、桥头位置和水岸弯曲方向，再加树 |
| L1 · [图书馆正面 DJI_0133](https://zhaosheng.csu.edu.cn/images/25/05/27/121c72ekn1/DJI_0133.jpg) 与 [斜侧 DJI_0137](https://zhaosheng.csu.edu.cn/images/25/05/27/121c72ekn1/DJI_0137.jpg) | 中间高、两翼低。主楼略偏一侧有高出屋面的竖片，深色玻璃面内凹，另一面以密集竖窗为主。前坪有树池和自行车 | 先做非对称体块和入口阴影。保留顶部横窗带、窗间竖框和竖片高度差。两翼分别建模 |
| L2 · [滨水侧 30.jpg](https://zhaosheng.csu.edu.cn/images/25/05/27/1ef4l85ko7/30.jpg) 与 [另一侧 DJI_0123](https://zhaosheng.csu.edu.cn/images/25/05/27/121c72ekn1/DJI_0123.jpg) | 低翼为通长玻璃窗，浅色栏杆横过水面，桥下有成排投影。高处可见窄窗、格栅和转角玻璃 | 低翼向水边伸出，桥与馆分开处理。水中有建筑、垂柳和桥的不同明暗，避免整面镜子 |
| L3 · [草地对景 18.jpg](https://zhaosheng.csu.edu.cn/images/25/05/27/1ef4l85ko7/18.jpg) 与 [馆方外景两张](https://lib.csu.edu.cn/tsgold/gk/gsfm.htm) | 前景是开阔草地、硬质步道、修剪过的矮篱，树冠遮住部分低楼 | 对照步行高度下的草地占比、两翼遮挡和主楼轮廓，避免把建筑直接放在空地上 |
| A1 · [校方题名的 A 座正面](https://www.csu.edu.cn/info/1533/10647.htm) | 中央入口、浅色连续方柱、细密格栅、上部横向窗带，正面树丛在两侧，入口前留有铺装广场 | 用主入口中心线校正透视，保留外挑柱网形成的纵深和层间暗带。牌面文字另核 |
| BC1 · [物电学院学生媒体照片](https://www.sohu.com/a/248786333_799382) 与 [档案馆实地描述](https://dag.csu.edu.cn/info/1015/1901.htm) | 图注“B、C之间”可见深绿通透廊桥、重复斜向杆件、两侧浅色柱网和树冠。档案馆提到错落的梯段与天井香樟 | 先做桥下可见的透景和杆件节奏。区分玻璃、深色金属和浅墙。旧照不能确定今天的格栅数量 |
| D1 · [扇形屋面 10.jpg](https://zhaosheng.csu.edu.cn/images/25/05/27/1ef4l85ko7/10.jpg)、[近景 DJI_0134](https://zhaosheng.csu.edu.cn/images/25/05/27/121c72ekn1/DJI_0134.jpg) | 两组低矮扇形屋面、深色放射状条带、中央直段与草坡相接，背后是高窗格楼体 | 保留两段外弧的缺口、浅色屋面、坡脚步道和体块高差。楼座归属按下方依据作推定 |

## 两套模型的空间核对

[独立模型](../../art/campus/overview/README.md)的地理原点为东经 112.925°、北纬 28.166°。导出时 X 和 Z 各减 1000 米，X 朝东、Z 朝南。游戏先利用 GLB 元数据还原经纬度，再投影到图书馆坐标系。运行 [overview.test.ts](../../tests/integration/overview.test.ts) 对照两套平面数据中同一对象的顶点。

| 共有对象 | 数量 | 对照点数 | 顶点到同编号最近点的最大距离 |
| --- | ---: | ---: | ---: |
| 建筑及附属轮廓 | 51 | 749 | 0.012 m |
| 道路与桥面 | 131 | 1,319 | 0.013 m |
| 水域 | 6 | 536 | 0.013 m |

数值按毫米向上取整，仅衡量两份同源数据转换的一致性。未对立面、路宽或实际现场做同等精度的测量。两版对校界处道路的选取不同，鸟瞰地面保留外围主次干道的颜色，步行道路与桥面仍取游戏折线。东门、架空的校史馆与商学院塔楼对照[东门片区资料 01](../../art/campus/overview/references.csv)和[鸟瞰建模源码](../../art/campus/overview/architecture.js)。地图旧名“村落研究中心”沿用其原始对象号 983566665，界面称校史馆。

[馆方开放时间](https://lib.csu.edu.cn/info/1006/1002.htm)列出一楼借还书台和二、三楼自然科学图书借阅室，[馆藏分布](https://lib.csu.edu.cn/info/3463/5239.htm)列出五楼自习、研讨空间。借还书台、书架、自习桌和教室只按用途制作，实际柜台方向、柱位、层高、房间边界与陈设数量仍待核实。没有复刻地下室和完整楼梯系统。

## 哪些细节仍需补证

- **D 座与扇形体量。** [校方活动记录](https://cse.csu.edu.cn/info/1042/11140.htm)明确情人坡与 D 座相邻。[D 座地图轮廓](https://www.openstreetmap.org/way/381902395)与 D1 航拍中靠草坡一侧的弧形体量相符。相册没有逐栋标注，暂将扇形部分归入 D 座。背后长条楼的具体分界仍需核实。
- **B、C 的局部差异。** 有连廊近照，缺两栋各自完整的当代正侧立面。先独立编号，各自保存窗格数量与材料参数，不把一栋整楼复制成另一栋。
- **精确尺寸和颜色。** 不把网页楼层标签、总建筑面积或阴影长度直接换算为楼高。先用同一平面上窗宽、檐高、翼楼与主楼的比例校形。颜色在日间中性光下复核，夕阳照片只看轮廓。
- **时间。** 档案馆笔记来自 2009 年，物电图文来自 2018 年。优先采用题名明确且较新的校方照片。未核实的标牌、背立面、器材及植栽品种可用可替换的简化件。

## 模型验收办法

1. 为每个镜头保留独立参照编号。先把体块渲染成统一灰色，校对画幅、相机高度和透视。P1、D1 可用制作相机，不要求玩家飞行。
2. 选定同一立面的三至五个锚点，如主体檐角、竖片顶端、翼楼转角。拟以匹配画面宽度的 5% 作为**投影偏差**初筛线。若机位或遮挡无法匹配，记录原因，不给出虚假的空间精度。
3. 换回日间材质，分别从步行、肩后和车内查看玻璃反射、窗框投影、草地边缘与坡面接缝。质感和比例均以完整建筑为准，再检查破坏与复原后的同一视角。
4. 后续验收记录以“镜头编号、对应照片、游戏截图、主要偏差、依据强弱、处理结果”为一组，写入 `tests/manual/campus.md`。首轮记录已附实际场景图。

## 素材使用

上面链接只用于查证和观察。游戏中使用自行建模的几何、原创建材纹理和具备使用依据的音效。若引入第三方数据或成品资产，按 [美术资产约定](../../art/README.md)登记授权与署名，核对发布条件。
