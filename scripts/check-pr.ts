import { readFileSync } from 'node:fs'

export function validTitle(title: string) {
  return /^(feat|fix|docs|test|art|chore|refactor|perf|build|ci|style|revert)(?:\([a-z0-9_./-]+\))?!?: \S.*$/u.test(title)
}

if (import.meta.main) {
  const path = process.env.GITHUB_EVENT_PATH
  if (!path) throw new Error('缺少 GitHub 事件文件')
  const { pull_request: pr } = JSON.parse(readFileSync(path, 'utf8'))
  if (!validTitle(pr.title)) {
    console.error('请按 CONTRIBUTING.md 修改 PR 标题，例如 fix(camera): 修复贴墙时准星偏移')
    process.exitCode = 1
  }
}
