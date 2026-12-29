# CSU 协作流程

本仓库公开可读。提交前检查文件内容、提交邮箱和素材来源。维护者通过 Pull Request（PR）将改动合并到 `main`。

## 第一次参与

使用 Node.js 24 和 npm。克隆后在项目根目录执行以下命令。

```sh
git clone https://github.com/nihaoadj/csu.git
cd csu
npm ci
npm run setup:git
npm run dev
```

`setup:git` 仅配置当前仓库，启用[推送检查](.githooks/pre-push)、仅快进拉取和同名分支推送。如果已有自定义钩子，请先检查 `git config --get core.hooksPath`，手动整合检查。可用 `git var GIT_AUTHOR_IDENT` 确认公开身份，按需在本仓库设置 GitHub 提供的 noreply 邮箱。

## 分支和提交

1. 从最新 `main` 创建短期分支。使用 `feat/`、`fix/`、`docs/`、`test/`、`art/` 或 `chore/` 加小写短横线描述。无写入权限时从自己的 fork 提交 PR。
2. 一次提交围绕一项可验证的修改。标题采用 `type(scope): 简述改动`，例如 `fix(camera): 修复贴墙时准星偏移`。跨模块改动可省略 scope。PR 标题沿用此格式，合并时会成为主线提交标题。
3. 逐项暂存，检查 `git diff --cached` 与 `git diff --cached --check`。推送当前分支，向 `main` 发起 PR。禁止直接推送、强推或删除 `main`。共享分支保持可追溯历史，合并主线时用 `git fetch origin` 和 `git merge origin/main`。
4. `local/` 前缀留给本机备份。只推送准备好的分支，不使用 `git push --all` 或镜像推送。

```sh
git switch main
git pull --ff-only
git switch -c fix/camera-offset
# 修改并检查后，逐项 git add
git diff --cached --check
git commit -m "fix(camera): 修复贴墙时准星偏移"
git push -u origin HEAD
```

## 合并前检查

- 阅读[工程规范](CODING_STANDARDS.md)与[审查标准](REVIEW.md)。PR 说明复现方法、影响、验证结果及未验证项。涉及立面、道路或交互的改动附对应机位、操作或截图。
- [自动检查](.github/workflows/ci.yml)在提交 PR 和更新 `main` 时运行。依次执行 `npm run typecheck`、`npm test`、`npm run build`、`npm run test:e2e`。浏览器测试使用生产构建。无头测试不能确认手感。
- 等待 `verify` 通过并解决所有审查对话。多人协作时请相关模块维护者复核。采用 **Squash and merge**，合并后自动清理远端功能分支。回退已合并改动时在新分支使用 `git revert`，通过 PR 合入。

## 可以提交的文件

源代码、测试、锁文件、规划和工程文档随代码提交。模型改动同时核对导出件和清单，记录作者、来源、许可、估算与未核实项，详见[美术资产约定](art/README.md)。二进制源文件修改前先在 Issue 或 PR 标明负责范围，避免多人同时覆盖同一文件。

密钥、个人配置、依赖目录、构建产物、测试缓存、抓取的原始参考资料和未获发布许可的素材留在本地。临时资料放入 `art/scratch/`。公开网页引用保留链接。提交依赖改动时一并更新 `package-lock.json`。
