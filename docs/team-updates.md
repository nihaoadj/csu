# 开工前先看队友更新

[主线提交](https://github.com/nihaoadj/csu/commits/main/) · [进行中的 PR](https://github.com/nihaoadj/csu/pulls) · [认领任务](https://github.com/nihaoadj/csu/issues) · [受阻任务](https://github.com/nihaoadj/csu/issues?q=is%3Aissue+is%3Aopen+label%3Ablocked) · [模型认领](https://github.com/nihaoadj/csu/issues?q=is%3Aissue+is%3Aopen+label%3Aasset-claim) · [近期合并](https://github.com/nihaoadj/csu/pulls?q=is%3Apr+is%3Amerged+sort%3Aupdated-desc)

开发者和 Agent 共用这套流程。每次开工、接手或准备合并时，先确认队友更新影响了哪些文件和接口。

## 读更新

在仓库根目录执行 `npm run updates`。如果已经知道要动哪里，可以直接带上路径。

```sh
npm run updates -- src/player src/physics/world.ts
```

1. **主线变化**　查看当前分支还缺几笔提交、最近作者和改动摘要。没有缺失时仍显示最近主线记录。需要了解某一笔的细节，用 `git show <提交号>`。
2. **并行改动**　看远端其他分支的最新提交和变更文件。脚本把这些路径与自己分支的修改、未提交内容和指定的计划路径比对。看到“重叠路径”时先读对应 PR，确认谁改哪一段，再决定合并顺序。路径重叠只是提醒。
3. **代码之外的依赖**　查看任务和 PR 中的“影响与跟进”。即使路径完全不同，修改事件字段、坐标单位和资源格式也可能影响调用方。

命令刷新远端引用，优先读取 `upstream/main`，其次是 `origin/main`。它保留当前分支和工作区。使用 `npm run updates -- --offline` 可只读上次缓存。已登录 GitHub CLI 时会附最近 15 项开放任务和 PR，其他情况通过页首链接查看。未推送的他人本地改动、私下约定和 fork 上的文件差异需要通过任务或 PR 了解。

## 写更新

| 时机 | 更新哪个地方 | 队友能看到什么 |
| --- | --- | --- |
| 开始共享任务 | Issue 描述或 Draft PR | 谁在做、分支或 PR、准备动的模块和文件 |
| 接口、资源或合并顺序变化 | 原 PR 的“影响与跟进” | 对谁有影响、什么时候生效、对方要做什么 |
| 受阻或换人 | 原任务或 PR，必要时加 `blocked` | 停在哪一笔、缺什么、从哪一步继续 |
| 合入主线 | PR 关联任务，升级有影响时更新 [CHANGELOG](../CHANGELOG.md) | 可用的提交、迁移步骤和复测结果 |

每件事保留一个当前状态。开 PR 后在 Issue 链接它，后续改同一段摘要。技术选择或排障过程值得复用时再链接一篇[开发记录](devlog/README.md)。普通改动写一句“其他模块无需跟进”即可。

## 一次交接示例

假设一人调整命中事件，另一人正在做声音。可在 PR 描述里写下这三行。

> **进度**　碰撞模块已提交，正在等声音模块联调。
>
> **影响**　命中事件增加以米为单位的距离，旧调用保持兼容。
>
> **跟进**　声音模块接入后，用同一扇窗分别近射和远射。两边确认音量衰减后合并。

接手人确认当前分支是否已包含该提交，查看变更和测试后，在原 PR 回复“已接入，近远距离都已复测”或说明具体阻塞。关键变更需要主动提醒时，在任务中指明受影响的成员。希望及时收到提醒的成员可在 GitHub 订阅相关 Issue 或 PR。
