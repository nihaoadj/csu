# 主游戏使用 v0.3.2 的图书馆、教学楼和六座连廊

2026-12-29 · nihaoadj · 校园模型与交互 · [feat/library-pulse](https://github.com/nihaoadj/csu/tree/feat/library-pulse) · [模型来源 a25cd0d](https://github.com/nihaoadj/csu/commit/a25cd0d68381cac8a84c4d1e6eac908a8985c6b3)

## 结果与适用范围

以 [v0.3.2 的 xiaoxiang.glb](../../public/assets/campus/xiaoxiang/overview/xiaoxiang.glb) 作为图书馆与中南讲堂、A 至 D 座、六座连廊和教学楼庭院的共同来源。主游戏直接取出 12 个图层。远近视角及三维鸟瞰均使用切分后的网格。旧版图书馆 GLB、清单和参数化教学楼保留作回归样本。外围楼群沿用[前次整合](2026-12-29-campus-integration.md)的近远景方案。

[外观对照](../../tests/manual/campus.md)与[资料索引](../../art/campus/overview/coverage.md)记录各机位和依据。图书馆参考 02 组照片，教学楼参考 03 组。B-C 双桥保留单层桁架、斜撑和栏杆。A-B、C-D 短廊位置及桥脚、约 7.35 米的桥面标高和约 3.74 米的桥宽沿用模型推定。室内隔墙、书架和桌椅按可玩空间补齐。实际楼层用途、道路高差和支承尺寸仍待现场核对。

## 影响与跟进

- 美术重新导出后，核对[投影](../../src/world/projection.ts)与[图层名和桥头坐标](../../src/world/landmarks.ts)。如桥位改变，同步检查建模脚本、净空检查、地图落点和室内楼板。旧版样板导出不会改变当前主游戏外墙。
- 填充三角形的窗墙会跨越多个开间。按空间格子裁切并插值 UV、法线和顶点色，保留原材质。12 层共生成 22,912 个可拆部件。每块三角形在渲染索引和 Rapier 中共用编号。命中时隐藏对应索引并停用碰撞，复原恢复两者。格子和材质分类服务于玩法，不能据此推断实际建筑构造或受力。
- 大厅、教室和桥头使用相同坐标系。桥面有单独的地图高度。拆完主体外部件后，相邻连廊随之拆除，共用连廊只计一次。旧版 A 座和 C 座室内布局已调整，回归时注意走廊和楼间缺口。

## 验证

- Windows、Node.js 24、Chrome 159。运行 `node art/campus/overview/check-bridges.cjs` 核对原始 GLB 的六座连廊净空，6/6 通过。
- [几何与移动测试](../../tests/integration/travel.test.ts)逐层在同一投影下比较原始网格和切分网格。实测各层包围盒角点差小于 0.02 毫米，表面积最大相对差约 0.00044%。该误差只描述模型转换。测试另覆盖逐栋拆除、27 个站位、六桥双向步行和桥面破坏后的渲染与物理射线。
- [浏览器流程](../../tests/e2e/campus-integration.spec.ts)覆盖单一模型来源、室内得分、跨区、六座桥面落点及复原。静态检查、类型检查、生产构建及 68 项 Vitest 均通过。Playwright 全量 26 项通过，余下 1 项更正复原后的视角预期后单独复测通过。断网单文件实测见[试玩记录](../../tests/manual/playtest.md)。未做低端设备帧率和长时间内存测试。
