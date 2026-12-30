# 更新记录

## 未发布

### 校园美术

- [潇湘校区三维漫游 v0.10.0](art/campus/overview/README.md)合并校园、B 座和 C 座，开放五层室内、两座楼间天桥和 34 处室外近景。增加西区道路、北三门、问渠长廊、4K 与 8K 图片导出。离线包统一使用 index.html，B、C 键进入室内。游戏入口、存档与既有游戏模型接口不变。
- 新增 16 件[校园道具和组合预览](art/campus/props/README.md)。运行模型提供两档精度和局部碰撞框，尚未接入游戏，无迁移操作。

### 开发与协作

- 新增 `npm run updates`。开工前查看主线新提交、队友并行分支和重叠路径，详见[团队动态](docs/team-updates.md)。
- 补充[文档索引](docs/README.md)和[开发记录示例](docs/devlog/2026-12-29-team-workflow.md)，方便接手和复测历史任务。
- 增加浏览器启动框架，支持 WebGL 2 初始化、鼠标锁定、暂停恢复和音效设置。使用 Node.js 24，在仓库根目录执行 `npm ci`、`npm run dev`。
- 团队通过短期分支和 PR 更新主线。新增任务与缺陷模板、模型认领和跨模块交接流程，见[协作指南](CONTRIBUTING.md)。
- 增加 Oxlint。已有工作区先执行 `npm ci`，再运行 `npm run verify` 完成静态检查、类型检查、测试、生产构建和浏览器验证。
