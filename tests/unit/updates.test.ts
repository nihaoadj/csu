import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { expect, it } from 'vitest'

it('从同一基线区分主线更新、其他分支和本地计划，保留本地未提交内容', () => {
  const cwd = mkdtempSync(join(tmpdir(),'csu-updates-'))
  const git = (...args: string[]) => execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
  const put = (name: string, text: string) => writeFileSync(join(cwd,name),text)
  try {
    git('init','--quiet','-b','main')
    git('config','user.name','Teammate')
    git('config','user.email','team@example.invalid')
    git('config','commit.gpgsign','false')
    git('remote','add','origin','.')
    put('shared.ts','start')
    git('add','shared.ts')
    git('commit','-qm','initial')
    git('branch','feature')
    git('branch','peer')
    put('shared.ts','changed upstream')
    git('commit','-qam','update main')
    git('update-ref','refs/remotes/origin/main','HEAD')
    git('switch','-q','peer')
    put('next.ts','team change')
    git('add','next.ts')
    git('commit','-qm','update peer')
    git('update-ref','refs/remotes/origin/peer','HEAD')
    git('switch','-q','feature')
    put('shared.ts','my draft')
    const before=git('diff')
    const output = execFileSync(process.execPath,[resolve('scripts/updates.ts'),'--offline','next.ts'],{cwd,encoding:'utf8'})
    expect(output).toContain('update main')
    expect(output).toContain('Teammate')
    expect(output).toContain('origin/peer')
    expect(output).toContain('update peer')
    expect(output).toContain('重叠路径  shared.ts')
    expect(output).toContain('重叠路径  next.ts')
    expect(git('diff')).toBe(before)
    expect(git('branch','--show-current')).toBe('feature')
  } finally {
    rmSync(cwd,{recursive:true,force:true})
  }
},15000)
