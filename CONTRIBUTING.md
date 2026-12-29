# CSU 更新与协作

**一件事开一个分支，一个 PR 交付一个能复测的结果。** 小修直接开分支。多人要动同一处、改公共接口或编辑同一个模型时，先约好分工。

## 第一次参与

安装 Node.js 24。仓库成员按下面的步骤开始。外部贡献者先 fork，克隆自己的仓库后用 `git remote add upstream https://github.com/nihaoadj/csu.git` 添加上游。同步主线时把下文的 `origin/main` 换成 `upstream/main`，先执行 `git fetch upstream`。

```sh
git clone https://github.com/nihaoadj/csu.git
cd csu
npm ci
npm run dev
```

可选的 `npm run setup:git` 为本仓库启用[防误推钩子](.githooks/pre-push)、仅快进拉取和同名推送。已有自定义钩子时先检查 `core.hooksPath`。`local/` 前缀留给本机备份。

## 每天怎么更新

先运行 `npm run updates`，确认主线和其他分支的影响。准备修改的路径也可以传给命令，例如 `npm run updates -- src/world`。按[团队动态](docs/team-updates.md)核对队友的接口变化并更新自己的交接说明。
| 场景 | 在当前仓库执行 |
| --- | --- |
| 开始新任务 | `git fetch origin`，然后 `git switch --no-track -c fix/camera-offset origin/main` |
| 接着改自己的分支 | `git status` 查看本地进度。提交当前修改后用 `git fetch origin`、`git merge origin/main` 同步队友已合入的改动 |
| 依赖有变化 | `package-lock.json` 更新后运行 `npm ci`。主动改依赖时同时提交 `package.json` 和锁文件 |
| 提交并开 PR | 逐项 `git add`，用 `git diff --cached` 看本次内容。执行 `git commit -m "fix(camera): 修复贴墙时准星偏移"` 和 `git push -u origin HEAD`，向 `main` 发起 PR |
| 根据反馈修改 | 在原分支补提交，运行受影响的测试，`git push` 后在原 PR 说明复测结果 |
| 合并后继续 | `git switch main`、`git pull --ff-only`，从新主线开始下一件事。远端功能分支合并后自动清理 |

分支名用 `feat/`、`fix/`、`art/`、`docs/`、`test/` 或 `chore/` 加简短描述。提交与 PR 标题用 `type(scope): 做了什么`，跨模块可省略 scope。常用类型为 `feat fix art docs test refactor perf chore build ci style revert`。接口不兼容时加 `!` 并说明调用方怎么迁移。

## 两个人怎么分工

- **先认领。** 用[任务](https://github.com/nihaoadj/csu/issues/new?template=task.yml)或[问题](https://github.com/nihaoadj/csu/issues/new?template=bug.yml)记录目标、负责人和验收方式。分步 PR 写 `Refs #编号`，完成整件事的 PR 写 `Closes #编号`。
- **约接口。** 先对齐输入、输出、单位和一个样例。接口提供方先合入兼容版本，调用方再接入。必须同步改动的内容由一人整合到同一 PR。
- **分文件。** 同一个 `.blend` 同时由一人编辑，在任务里标记 `asset-claim`、路径和基准提交。交接时带上源文件、脚本、运行模型、清单和对照图。按[美术约定](art/README.md)记录来源、许可和未核实尺寸。
- **留进度。** 受阻时用 `blocked` 标记。接手人只需知道分支与提交号、已完成部分、复测命令和下一步。共享分支用合并同步，发生冲突时双方核对各自的行为。

例如一起做破窗，一人负责碰撞与通行，一人负责粒子和声音。先约定部件编号、材质、命中坐标及回合号。两个人用同一扇窗测试，合入后一起复查复原。

| 模块标签 | 主要范围 | 适合找谁复核 |
| --- | --- | --- |
| `area:runtime` | 会话、主循环、物理 | 使用相关时序或碰撞的开发者 |
| `area:campus` | 建筑、地图、资产清单 | 模型导入、碰撞或熟悉地标的成员 |
| `area:gameplay` | 角色、镜头、武器、破坏、载具 | 物理和交互开发者 |
| `area:feedback` | UI、音效、特效 | 玩法开发者和实机体验者 |
| `area:tooling` | 构建、测试、工程文档 | 工具维护者和受影响模块的成员 |

同一台电脑并行处理任务时，先用 `git worktree list` 查已有工作区。需要第二个目录时用 `git worktree add --no-track -b docs/campus-notes .worktrees/campus-notes origin/main`，在新目录执行 `npm ci`。确认交接完成且目录干净后回主目录执行 `git worktree remove .worktrees/campus-notes`。

## 怎样交付更新

1. 对照[工程规范](CODING_STANDARDS.md)和[审查标准](REVIEW.md)。PR 只需讲清改了什么、如何验证、队友要配合什么。画面变化附机位和截图。涉及公开内容时核对授权、提交邮箱和日志。
2. 日常运行受影响的测试。完整检查用 `npm run verify`，GitHub 使用相同命令。跨模块改动请另一位成员重点看接口和共同样例。[CODEOWNERS](.github/CODEOWNERS) 提供默认复核人。
3. `main` 通过 [PR 和自动检查](https://github.com/nihaoadj/csu/rules/30769544) 合入。同步最新主线，解决审查对话。零散修改用 **Squash and merge**，需要保留独立提交或多位作者时用 **Rebase and merge**。
4. 合并人确认主线 CI 和关键操作。出现回归时从最新主线开修复分支，用 `git revert <提交号>` 撤销对应改动。多笔依赖按从新到旧的顺序处理，复测后发起 PR。

## 版本和更新记录

按[文档规范](docs/README.md)同步受影响的说明。遇到关键决定、排障或交接，按[开发记录规范](docs/devlog/README.md)保留一篇可复现记录，在 PR 里链接即可。
玩家能感知的变化、开发方式调整和不兼容改动写入[更新记录](CHANGELOG.md)的“未发布”部分。同一任务合并成一条，注明使用变化与迁移步骤。内部重构无需逐笔登记。

准备发布时统一更新 `package.json` 和锁文件版本，把“未发布”条目移到对应日期与版本下。修复递增补丁号，兼容新功能递增次版本，不兼容变更递增主版本。发布标签使用 `v主.次.补丁`。

有关采用哪些开源技能及取舍，见[规范依据](docs/engineering-sources.md)。
