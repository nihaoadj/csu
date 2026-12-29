# CSU 多人协作指南

[领取任务](https://github.com/nihaoadj/csu/issues) → 建立短期分支 → 提交[拉取请求（PR）](https://github.com/nihaoadj/csu/pulls) → 独立复核 → 合并、复测和交接。拼写修正等小改动可直接开 PR。涉及共享接口、模型或多人并行时先在 Issue 对齐范围。

## 第一次参与

使用 Node.js 24、npm 和 Git。仓库成员可以直接克隆。外部贡献者先在 GitHub 创建 fork，把第一行替换成自己 fork 的地址，再用 `git remote add upstream https://github.com/nihaoadj/csu.git` 添加上游。下文涉及同步主线的命令中，外部贡献者用 `upstream/main`，推送仍使用自己的 `origin`。

```sh
git clone https://github.com/nihaoadj/csu.git
cd csu
npm ci
npm run setup:git
npm run dev
```

`setup:git` 在当前仓库启用[推送检查](.githooks/pre-push)、仅快进拉取和同名分支推送。已有自定义钩子时先查看 `git config --get core.hooksPath` 和 `.git/hooks/`，手动整合检查。用 `git var GIT_AUTHOR_IDENT` 确认公开身份，按需在本仓库设置 GitHub 提供的 noreply 邮箱。

## 领取任务与拆分工作

1. 搜索已有 Issue 和开放的 PR。用[任务表单](https://github.com/nihaoadj/csu/issues/new?template=task.yml)说明交付结果、范围、验收方法和依赖。缺陷使用[问题表单](https://github.com/nihaoadj/csu/issues/new?template=bug.yml)，提供最短复现步骤。
2. 每个任务指定一名负责人。无分配权限时留言认领，由维护者确认。负责人协调接口和合并顺序，参与者各自提交可独立验证、可回退的 PR。任务重叠时先确认文件分工。
3. 受阻时标记 `blocked`，写明缺什么、谁能解除、还有哪些事可并行。移交时留下分支、最后验证的提交、改动路径、测试结果、未核实项和下一步。接手方确认后再换负责人。
4. 只有交付最终验收结果的 PR 使用 `Closes #编号`。分步改动用 `Refs #编号`，跨模块依赖用 PR 链接标明先后顺序。

### 按改动选择协作者

| 标签 | 负责范围 | 优先邀请的复核人 |
| --- | --- | --- |
| `area:runtime` | `src/core`、`src/physics`、启动与资源释放 | 受模拟时序或查询影响的玩法开发者 |
| `area:campus` | `art/`、`public/assets/`、`src/world`、校园资料 | 资产导入与碰撞负责人，熟悉对应地标的人 |
| `area:gameplay` | 角色、视角、武器、破坏、载具 | 物理与交互开发者 |
| `area:feedback` | 界面、音效、特效、低动态设置 | 玩法开发者和可实机复测的人 |
| `area:tooling` | 构建、依赖、自动检查、协作规则 | 仓库维护者与受影响的模块开发者 |

跨模块先确定接口的输入、输出、坐标、编号和失败行为，保留一组共同样例。提供方先提交兼容版本和测试，使用方接入，所有调用点迁移后再删除旧接口。变更必须一起生效时，由一名集成人在同一 PR 里验证。

例如两人同时开发破窗和命中反馈，可以先约定部件编号、材质、世界坐标和回合号。负责物理的人验证打穿后射线与通行，负责特效的人用同一命中样例验证静音和低动态。最后一起检查复原时是否残留旧回合效果。

## 并行开发与提交

从最新主线创建短期分支。使用 `feat/`、`fix/`、`docs/`、`test/`、`art/` 或 `chore/` 加小写短横线描述。一个分支对应一件工作。多人共用的分支通过合并更新，保留其他人的历史。

```sh
git fetch origin
git switch --no-track -c fix/camera-offset origin/main
# 修改并验证，逐项 git add 后复核
git diff --cached
git diff --cached --check
git commit -m "fix(camera): 修复贴墙时准星偏移"
git push -u origin HEAD
```

- 提交与 PR 标题采用 `type(scope): 简述改动`。scope 可省略。类型可用 `feat fix docs test art chore refactor perf build ci style revert`。接口不兼容时在冒号前加 `!`，正文写明迁移路径。合并时 PR 标题会成为主线提交标题。
- 同步主线用 `git fetch origin` 和 `git merge origin/main`。解决冲突时涉及双方的逻辑由双方复核。依赖冲突先合并 `package.json` 的意图，再用同一版 npm 重新生成锁文件并执行 `npm ci`。
- 禁止直接推送、强推或删除 `main`。`local/` 只用于本机备份。只推送准备好的分支，避免 `git push --all` 或镜像推送。

### 同一台机器处理两件事

先检查 `git worktree list`。分支已有工作区时直接复用。需要独立目录时，从主仓库根目录执行以下命令。两个工作区的开发服务器和浏览器测试使用不同端口，默认端口相同时串行运行。

```sh
git fetch origin
git worktree add --no-track -b docs/campus-notes .worktrees/campus-notes origin/main
cd .worktrees/campus-notes
npm ci
```

完成后回到主仓库，先用 `git -C .worktrees/campus-notes status --short` 检查改动，并确认忽略目录里没有待交接素材。确认提交、合并和交接后执行 `git worktree remove .worktrees/campus-notes`。保留有未交付工作的目录。

## 模型认领与公开范围

- 编辑 `.blend` 等二进制源文件前，在任务里写明路径、基准提交、负责人和预计交接点，标记 `asset-claim`。先查看同一路径的开放认领。同一源文件同时只安排一名编辑者，标签用于协调，Git 不会自动锁文件。
- 交接时把源文件、生成脚本、运行模型、部件清单和验证结果放进同一个 PR。按[美术约定](art/README.md)登记作者、许可、参考机位和未核实尺寸。复核通过后解除认领。发生冲突时保留双方源文件，由负责人整合并重新导出。
- 密钥、个人配置、依赖、构建缓存、原始参考照片和未获发布许可的素材留在本地。临时资料放入 `art/scratch/`。引用公开网页保留链接。提交前检查截图、日志、导出元数据和历史提交是否含个人信息。

## 审查、合并与回退

1. 作者按[工程规范](CODING_STANDARDS.md)和[审查标准](REVIEW.md)自查。工作未完成时用 Draft PR 公开依赖。就绪后填写[PR 模板](.github/pull_request_template.md)，请相关模块成员复核。审查者按当前提交独立复现，作者回链修复提交和复测结果。
2. [自动检查](.github/workflows/ci.yml)验证 PR 标题、类型、单元与集成测试、生产构建和浏览器流程。本地依次执行 `npm run typecheck`、`npm test`、`npm run build`、`npm run test:e2e`。图形、声音和操作感受另附实机证据或标明未测。
3. [主分支规则](https://github.com/nihaoadj/csu/rules/30769544)要求通过 PR、与最新主线同步、`verify` 成功、解决所有审查对话。按[审查分级](REVIEW.md#审查分级与处理)消除阻塞项，使用 **Squash and merge**。仓库开启合并后自动删除远端功能分支。
4. 合并人检查主线 CI 和关键操作，更新关联任务。发生回归时先通知相关任务负责人。从最新主线新开 `fix/` 分支，执行 `git revert <合并后的提交号>`，验证后发起回退 PR，关联原 PR 并说明影响及再次上线条件。

### 维护者与审批人数

[CODEOWNERS](.github/CODEOWNERS) 当前由仓库所有者兜底。单维护者阶段强制批准数为 0，作者需清楚记录自测范围。第二位有写权限且能承担评审的维护者加入后，按实际分工添加路径负责人，并将 `Main branch` 规则的最低批准数调为 1。多人阶段至少一名非作者复核最新改动。修改审批规则时同步更新本节。涉及关键路径的强制负责人审批，需先确保有不同于作者的可用负责人。

本流程参考 Compound Engineering 的 `ce-setup standards`、`ce-worktree`、`ce-work` 和 `ce-code-review`，分别用于分清规则归属、隔离并行任务、明确验收证据和按影响评审。使用普通 Git、npm 与 GitHub 即可参与。
