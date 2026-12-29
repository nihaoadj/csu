# 潇湘校区建模覆盖核对 · v0.2.0

本次沿用[潇湘校区参考边界](https://www.openstreetmap.org/way/966198402)。旧版地图提取范围内有 717 条建筑相关轮廓，51 条在校界内，666 条校外轮廓已移除。旧版漏掉的两条地信楼附属轮廓已补建。模型还单独描绘了东门、跑道、球场、湖岸和桥梁，这些设施不计入 51 条。

### 阅读方式

- 47 条轮廓对应三维结构。主楼、裙楼、平台、连廊可能共用一个模型组，不能按轮廓数推算楼栋数量。
- 4 条在原始地图中标为施工，现有资料无法核实它们的完工情况。保留地面色块供后续核实，未生成完工楼体。
- 各项名称和分区仅用于查找模型。地图名称、实拍年代和现实使用单位可能有出入。核对范围限于现有数据，无法据此确认校园里所有在用或新建建筑均已收录。
- [鸟瞰预览](previews/全校鸟瞰.jpg)和[照片来源索引](references.csv)可供对照。点下面的地图编号可查看原始记录。

| 位置或构件 | 模型表达 | 地图编号 |
| --- | --- | --- |
| 地信楼东翼 | 本次补建，东翼高度估算 | [1029393708](https://www.openstreetmap.org/way/1029393708) |
| 地信楼 | 红砖立面、入口门廊与楼梯间 | [660915680](https://www.openstreetmap.org/way/660915680) |
| 地信楼内院附楼 | 本次补建，附楼高度估算 | [1029393709](https://www.openstreetmap.org/way/1029393709) |
| 兵卿楼 | 仅地面轮廓，完工情况待核 | [1029393717](https://www.openstreetmap.org/way/1029393717) |
| 金贵楼 | 内退柱廊、采光格栅与台阶 | [660915679](https://www.openstreetmap.org/way/660915679) |
| 金贵楼旁北连接体 | 仅地面轮廓，完工情况待核 | [1029410057](https://www.openstreetmap.org/way/1029410057) |
| 盖亚楼 | 仅地面轮廓，完工情况待核 | [1029393718](https://www.openstreetmap.org/way/1029393718) |
| 金贵楼旁南连接体 | 仅地面轮廓，完工情况待核 | [1029410058](https://www.openstreetmap.org/way/1029410058) |
| 毓秀楼 | 依轮廓建模，配色和层数待核 | [601681750](https://www.openstreetmap.org/way/601681750) |
| 体育馆群西侧小馆 | 三维构件，外观简化 | [1253865410](https://www.openstreetmap.org/way/1253865410) |
| 体育馆群东侧大馆 | 三维构件，外观简化 | [983556518](https://www.openstreetmap.org/way/983556518) |
| 体育馆间连接平台 | 平台、弧形通道和楼梯 | [1253865411](https://www.openstreetmap.org/way/1253865411) |
| 主体育场西看台 | 悬挑顶棚与阶梯看台 | [1304083515](https://www.openstreetmap.org/way/1304083515) |
| 轻合金研究院 | 厂房主体和采光带 | [382863604](https://www.openstreetmap.org/way/382863604) |
| 校史馆（地图原名为村落研究中心） | 架空底层与白色上部体块 | [983566665](https://www.openstreetmap.org/way/983566665) |
| 西侧厂房 | 按屋面朝向建模，楼名待核 | [382873103](https://www.openstreetmap.org/way/382873103) |
| A座 | 三维构件，外观简化 | [382786880](https://www.openstreetmap.org/way/382786880) |
| 外语网络楼 | 三维构件，外观简化 | [382786879](https://www.openstreetmap.org/way/382786879) |
| 综合实验楼 | 三维构件，外观简化 | [381902397](https://www.openstreetmap.org/way/381902397) |
| 商学院裙楼 | 北侧错层、内院低平台与斜向东翼 | [1257104114](https://www.openstreetmap.org/way/1257104114) |
| 图书馆与中南讲堂 | 主楼、讲堂、入口与前坪 | [272333087](https://www.openstreetmap.org/way/272333087) |
| B座 | 三维构件，外观简化 | [382796822](https://www.openstreetmap.org/way/382796822) |
| 商学院主楼 | 九层主楼与东侧标识 | [1257104115](https://www.openstreetmap.org/way/1257104115) |
| 教学楼西连廊 | 三维构件，外观简化 | [1253896187](https://www.openstreetmap.org/way/1253896187) |
| 教学楼东连廊 | 三维构件，外观简化 | [1253896188](https://www.openstreetmap.org/way/1253896188) |
| C座 | 三维构件，外观简化 | [382796818](https://www.openstreetmap.org/way/382796818) |
| 餐饮楼 | 依据总图近似表达内院与门厅 | [1546451604](https://www.openstreetmap.org/way/1546451604) |
| 建筑与艺术学院 | 三维构件，外观简化 | [382863583](https://www.openstreetmap.org/way/382863583) |
| D座 | 双弧屋面、入口、连廊 | [381902395](https://www.openstreetmap.org/way/381902395) |
| 化学化工学院 | 三维构件，外观简化 | [382873097](https://www.openstreetmap.org/way/382873097) |
| 工程训练中心A栋 | 三维构件，外观简化 | [1051625136](https://www.openstreetmap.org/way/1051625136) |
| 机电工程学院 | 三维构件，外观简化 | [381902403](https://www.openstreetmap.org/way/381902403) |
| 中南大学 保卫科 | 三维构件，外观简化 | [382873118](https://www.openstreetmap.org/way/382873118) |
| 西南附房 | 三维构件，外观简化 | [382988127](https://www.openstreetmap.org/way/382988127) |
| 物理学院 | 三维构件，外观简化 | [382863581](https://www.openstreetmap.org/way/382863581) |
| 南侧低层附房 | 三维构件，外观简化 | [1552365348](https://www.openstreetmap.org/way/1552365348) |
| 机电楼北连廊 | 三维构件，外观简化 | [1051625132](https://www.openstreetmap.org/way/1051625132) |
| 南侧低层附房 | 三维构件，外观简化 | [1552365349](https://www.openstreetmap.org/way/1552365349) |
| 南侧低层附房 | 三维构件，外观简化 | [1552365353](https://www.openstreetmap.org/way/1552365353) |
| 南侧低层附房 | 三维构件，外观简化 | [1552365350](https://www.openstreetmap.org/way/1552365350) |
| 南侧低层附房 | 三维构件，外观简化 | [1552365352](https://www.openstreetmap.org/way/1552365352) |
| 物理学院北连廊 | 三维构件，外观简化 | [1026484198](https://www.openstreetmap.org/way/1026484198) |
| 机电楼中连廊 | 三维构件，外观简化 | [1051625131](https://www.openstreetmap.org/way/1051625131) |
| 南侧低层附房 | 三维构件，外观简化 | [1552365351](https://www.openstreetmap.org/way/1552365351) |
| 自动化学院 | 信息楼临湖立面西段 | [1051625137](https://www.openstreetmap.org/way/1051625137) |
| 计算机学院 | 信息楼入口与东立面 | [1051625138](https://www.openstreetmap.org/way/1051625138) |
| 工程训练中心B栋 | 三维构件，外观简化 | [1051625135](https://www.openstreetmap.org/way/1051625135) |
| 机电楼南连廊 | 三维构件，外观简化 | [1051625130](https://www.openstreetmap.org/way/1051625130) |
| 物理学院南连廊 | 三维构件，外观简化 | [1026484201](https://www.openstreetmap.org/way/1026484201) |
| 数学与统计学院 | 三维构件，外观简化 | [1026484199](https://www.openstreetmap.org/way/1026484199) |
| 数学院连接段 | 三维构件，外观简化 | [1026484200](https://www.openstreetmap.org/way/1026484200) |

### 文件检查

重新导入 GLB 后核对了 50 个组。以一毫米为数值容差检查全部顶点，未发现超出参考边界的顶点。用球场贴图透明度和纹理坐标检查同高平面，没有检出可见的球场贴图互相覆盖。Khronos glTF Validator 报告 0 项错误和 0 项警告。以上检查验证文件及几何关系，不能替代实测。

地图数据 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 ODbL 1.0 使用，提取日期为 2026 年 12 月 28 日。
