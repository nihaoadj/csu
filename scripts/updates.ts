import { execFileSync } from 'node:child_process'

function git(...args: string[]) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    timeout: 15_000,
    maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'Never' },
  }).trimEnd()
}

const args = process.argv.slice(2)
const intended = args.filter(p => p !== '--offline').map(p => p.replaceAll('\\','/').replace(/^\.\//,'').replace(/\/$/,''))
const remotes = git('remote').split('\n')
const remote = remotes.includes('upstream') ? 'upstream' : 'origin'
const branch = git('branch','--show-current')
const main = remote + '/main'
const summary = '--format=%cs · %an · %h · %s'

if (remotes.includes(remote) && !args.includes('--offline')) {
  try {
    git('fetch','--quiet','--prune','--no-tags',remote)
  } catch {
    console.warn('远端刷新失败，以下为本地缓存，请核对更新时间。')
  }
} else {
  console.log('离线查看，使用本地已有记录。')
}

const refs = git('for-each-ref','--sort=-committerdate','--format=%(refname:short)','refs/remotes/'+remote).split('\n')
const base = refs.includes(main) ? main : 'main'
if (base !== main) console.warn('没有远端主线记录，仅对照本地 main。')

function changed(...refs: string[]) {
  return git('diff','--name-only','--no-renames','-z',...refs,'--').split('\0').filter(Boolean)
}

const fork = git('merge-base',base,'HEAD')
const mine = new Set([
  ...changed(fork),
  ...git('ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean),
])

function paths(files: string[]) {
  const overlap = files.filter(path => mine.has(path) ||
    intended.some(prefix => path === prefix || path.startsWith(prefix+'/')))
  if (files.length) console.log('  变更文件 ',files.slice(0,6).join(' · '),files.length > 6 ? '等 '+files.length+' 项' : '')
  if (overlap.length) console.log('  重叠路径 ',overlap.join(' · '))
}

const behind = Number(git('rev-list','--count','HEAD..'+base))
console.log('当前分支 ',branch || '分离的 HEAD',' · ',base,'有',behind,'条尚未合入的提交')
console.log(behind ? '尚未合入的主线更新（最近 8 条）' : '已同步，近期主线记录')
console.log(git('log',summary,'-8',behind ? 'HEAD..'+base : base))
if (behind) paths(changed(fork,base))

console.log('\n远端分支动态')
let shown = 0
for (const ref of refs) {
  if (!ref || ref === base || ref === remote+'/HEAD') continue
  const sameBranch = ref === remote+'/'+branch
  const from = sameBranch ? 'HEAD' : base
  const latest = git('log',summary,'-1',from+'..'+ref)
  if (!latest) continue
  shown++
  console.log(ref,sameBranch ? '（当前分支有远端更新）' : '',latest)
  try {
    paths(changed(from+'...'+ref))
  } catch {
    console.warn('  历史不完整，无法计算此分支的重叠路径。')
  }
}
if (!shown) console.log('没有发现其他待合入的分支更新。')
if (!args.includes('--offline')) {
  try {
    // One GitHub request covers both issues and pull requests, including forks.
    const items = execFileSync('gh',[
      'api','repos/nihaoadj/csu/issues?state=open&sort=updated&per_page=15',
      '--jq','.[] | [.number, (if .pull_request then "PR" else "任务" end), .user.login, ([.assignees[].login] | join(",")), .title] | @tsv',
    ],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','pipe'],env:{...process.env,GH_PROMPT_DISABLED:'1'}})
    console.log('\n最近更新的开放任务与 PR（最多 15 项）')
    for (const item of items.trimEnd().split('\n').filter(Boolean)) {
      const [number,kind,author,assignees,title] = item.split('\t')
      console.log(`${kind} #${number} · ${title} · 发起 ${author}${assignees ? ' · 负责 '+assignees : ''}`)
    }
    if (!items.trim()) console.log('目前没有开放任务或 PR。')
  } catch {
    console.log('\nGitHub 列表不可用，可用下面的链接查看。')
  }
}
console.log('\n查看任务与依赖  https://github.com/nihaoadj/csu/issues')
console.log('查看开放 PR     https://github.com/nihaoadj/csu/pulls')
