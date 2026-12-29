# 本地与 GitHub 共用一条验证命令

2026-12-29 · nihaoadj · 开发工具 · 已完成 · [PR #2](https://github.com/nihaoadj/csu/pull/2)

## 结果

开发者在根目录执行 `npm run verify` 即可按 CI 的次序检查代码。新增 Oxlint 后，旧工作区需要先运行 `npm ci`。

## 影响与跟进

从 [903dcff](https://github.com/nihaoadj/csu/commit/903dcff) 起，原有工作区需要同步锁文件。负责 CI 的成员可以直接复用 `npm run verify`，游戏运行代码和资产格式保持兼容。

## 原因与改动

早期 CI 单独列出四个 npm 命令，开发者需要自行对照执行。增加静态检查时，两个地方容易漏改。现在由 [package.json](../../package.json) 定义执行次序，[GitHub Actions](../../.github/workflows/ci.yml) 负责准备环境并调用同一命令。PR 标题依赖 GitHub 事件数据，仍由工作流单独检查。

## 验证

在 Windows、Node.js 24.14.0 和 Chrome 的独立工作区执行以下命令。

```sh
npm ci
npm run verify
```

启动框架的静态检查、类型检查、2 项 Vitest、生产构建和 3 项 Playwright 均通过。另用临时 TypeScript 文件加入显式 `any` 与 `debugger`，检查工具报告两项问题并返回 1，移除样例后正常通过。对应的 [Linux 主线检查](https://github.com/nihaoadj/csu/actions/runs/52463740602)也已通过。

这次验证覆盖公开启动框架。游戏画面、破坏手感与实际帧时另按[审查场景](../../REVIEW.md#按改动选择证据)验证。
