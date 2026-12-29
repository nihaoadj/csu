# 工程与团队规范的依据

2026-12-29 通过 GitHub 仓库 API 核对星数、默认分支和提交号，逐项查看技能正文。表中数字是**整个仓库当日的 Star 数**，会随时间变化。原文链接固定到核对的提交。星数帮助筛选候选，采用规则的依据是本项目能否验证它。

## 从技能到实践

| 仓库与 Star 快照 | 核对的技能原文 | 项目如何采用 | 如何验证 |
| --- | --- | --- | --- |
| [obra/superpowers](https://github.com/obra/superpowers) · 345,187 | [测试驱动开发](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development/SKILL.md)、[完成前验证](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion/SKILL.md)、[处理审查意见](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/receiving-code-review/SKILL.md) | 先让与缺陷对应的断言失败，再修复。复核意见时用同一输入检验。交付声明绑定最近一次实际结果 | PR 记录失败原因、修复和复测证据。检查 CI 对应的提交 |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) · 331,218 | [代码规范](https://github.com/affaan-m/ECC/blob/b5aa19e15c8fd370319ea22f8d1104d42aa0af34/skills/coding-standards/SKILL.md)、[Git 流程](https://github.com/affaan-m/ECC/blob/b5aa19e15c8fd370319ea22f8d1104d42aa0af34/skills/git-workflow/SKILL.md) | 用清晰命名、严格类型和局部修改减少歧义。小团队采用短期分支和单一主线，逐项暂存 | `npm run lint`、`npm run typecheck` 和暂存区差异 |
| [anthropics/skills](https://github.com/anthropics/skills) · 213,258 | [Web 应用测试](https://github.com/anthropics/skills/blob/719bc4d770751e89b8937629f83a2f87bcdef070/skills/webapp-testing/SKILL.md) | 先观察浏览器状态，再按可定位控件操作。复用项目的 TypeScript Playwright 与生产预览 | `npm run test:e2e` 验证可观察结果，失败时保留截图 |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) · 127,256 | [代码审查](https://github.com/addyosmani/agent-skills/blob/702dac3bb2282d8c88c003acb15070e21331cd08/skills/code-review-and-quality/SKILL.md)、[决策记录](https://github.com/addyosmani/agent-skills/blob/702dac3bb2282d8c88c003acb15070e21331cd08/skills/documentation-and-adrs/SKILL.md)、[Git 与版本管理](https://github.com/addyosmani/agent-skills/blob/702dac3bb2282d8c88c003acb15070e21331cd08/skills/git-workflow-and-versioning/SKILL.md) | 从行为、可读性、模块边界、公开安全和性能五方面审查。高成本技术决定记录上下文与后果。按可回退结果拆分提交，按版本汇总更新 | [审查维度](../REVIEW.md#复核顺序)、[技术选型](tech-stack.md)、PR 回退说明 |
| [EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin) · 26,577 | [项目规范](https://github.com/EveryInc/compound-engineering-plugin/blob/218571a3e063c4d6129809bf177513b24fd4237f/skills/ce-setup/SKILL.md)、[工作区隔离](https://github.com/EveryInc/compound-engineering-plugin/blob/218571a3e063c4d6129809bf177513b24fd4237f/skills/ce-worktree/SKILL.md)、[代码审查](https://github.com/EveryInc/compound-engineering-plugin/blob/218571a3e063c4d6129809bf177513b24fd4237f/skills/ce-code-review/SKILL.md) | 规则分文件维护，先发现已有工作区，再按需隔离并行修改。问题按影响分级，区分推断和已复现现象 | [职责入口](../AGENTS.md#规范维护)、`git worktree list`、[审查分级](../REVIEW.md#审查分级与处理) |

## 如何感知其他成员的更新

[团队动态](team-updates.md)参考三份技能。ECC 的[团队任务编排](https://github.com/affaan-m/ECC/blob/b5aa19e15c8fd370319ea22f8d1104d42aa0af34/skills/team-agent-orchestration/SKILL.md)强调负责人、范围、状态和交付证据，我们把这些放在任务与 PR。Superpowers 的[并行分工](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/dispatching-parallel-agents/SKILL.md)强调独立工作与集成时核对重复修改，对应 `npm run updates` 的路径交集。Compound Engineering 的[交接](https://github.com/EveryInc/compound-engineering-plugin/blob/218571a3e063c4d6129809bf177513b24fd4237f/skills/ce-handoff/SKILL.md)强调链接真实记录并复查最新状态，因此交接说明保留可核对的提交、影响和下一步。

## 适配本项目的决定

- **游戏循环**　共享配置与输入样例保持可复用。Three.js 向量、Rapier 刚体和对象池由所属模块原地更新，避免按帧深拷贝。用暂停、复原和同帧多步场景检查状态泄漏。
- **浏览器验证**　资源加载完成与进入游戏是两个阶段。以页面阶段、指针锁、按钮和可观察结果作为同步信号。碰撞与通行由集成测试验证，截图只作为画面证据。
- **团队分工**　接口变更和二进制资产需要先约定负责人。小型文档修正可直接发 PR。主分支通过合并规则统一控制，命令行钩子用于提前发现误推。
- **自动检查**　选择 Oxlint 作为开发依赖，限制明显的代码错误、残留调试语句和显式 `any`，由 TypeScript 校验类型。它会增加开发安装体积，不进入浏览器产物。保留现有编辑器约定，避免为了格式调整批量改写场景文件。

执行时以[工程规范](../CODING_STANDARDS.md)、[团队指南](../CONTRIBUTING.md)与[审查要求](../REVIEW.md)为准。贡献者无需安装这些外部技能。后续只在有明确问题、可核验证据或工程决策变化时更新规则，记录采用原因、适用边界和检查方式。
