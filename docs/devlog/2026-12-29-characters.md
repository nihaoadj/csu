# 四名可选角色和表情预览

2026-12-29 · Codex · 玩家、会话、界面 · 已完成 · `feat/library-pulse`，基于 `5bd5978`

## 结果

新增了[选角界面](../../tests/manual/characters.jpg)。蛋小黑默认使用开心表情。栗火走动时尾巴摆动，月芽的脚步和耳朵会弹跳，先锋保留原有动力甲和背包。各角色共用玩家控制器和六把武器。

## 影响与跟进

- [角色目录](../../src/player/characters.ts)管理显示名、稳定标识和本地偏好。已有值无效时回退到默认值，禁用存储仍可在本局切换。
- [会话](../../src/core/session.ts)负责释放锁鼠、暂停和取消持续开火。选角和地图互斥。只有确认时应用预览，进入前处于对局才自动继续。换角色不重建物理世界。
- 新增角色时同步更新[角色装配](../../src/player/armor.ts)，检查待机、双视角握持、肩后遮挡和近墙收镜。[预览](../../src/player/studio.ts)复用同一渲染器及中立姿势的模型副本。预览独立旋转，几何体与材质归场景统一释放。

## 造型依据

- 用户提供了蛋小黑正面笑脸并确认名称。[网易蛋仔派对发布的眼罩短片](https://www.bilibili.com/video/BV1ez421i7Yn/)的标题与简介用于核对名称和眼罩。黑色小球、弧形白眼、腮红、舌头、短臂与白鞋以用户图为依据。
- 参考[拆件展示](https://makerworld.com.cn/zh/models/1356196-dan-zi-pai-dui-you-xi-jiao-se-dan-xiao-hei-chai-ji)的造型及[换脸玩具说明](https://mieviconline.com/en/eggy-party-egg-toy-color-changing-faces-4-colors)的三种表情思路。认真、惊讶由项目绘制。侧背轮廓、持枪位置与动作按玩法估算，未获取官方三视图。
- [角色网格和表情](../../src/player/mascots.ts)由 Three.js 与 Canvas 生成。仓库未收入原截图、第三方贴图、视频或模型。未核实蛋小黑公开分发授权。

## 验证

Windows、Node.js 24.14.0、Chrome 159 下 `npm run verify` 通过，含 65 项逻辑与集成测试、26 项浏览器测试。首次回归发现锁鼠成功和事件通知之间快速解锁可能漏掉暂停，已补充成功时读取锁定状态的处理。换人后未完成的结构脱落会继续结算，测试分别检查暂停时计数不变、恢复后进度未丢失。

参见[角色选择测试](../../tests/e2e/characters.spec.ts)、[偏好测试](../../tests/unit/characters.test.ts)和[试玩记录](../../tests/manual/playtest.md#角色选择)。
