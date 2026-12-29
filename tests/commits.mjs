import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const cwd = mkdtempSync(join(tmpdir(), 'ctl-commits-'))
const git = (...args) => execFileSync('git', ['-c', 'user.name=CTL', '-c', 'user.email=test@example.org', ...args], {cwd, encoding:'utf8'}).trim()
const eventPath = join(cwd, 'event.json')
const run = (...args) => spawnSync(process.execPath, [resolve('scripts/commits.mjs'), ...args], {
  cwd, encoding:'utf8', env: {...process.env, GITHUB_EVENT_PATH:eventPath},
})
const commit = message => {
  git('commit','--allow-empty','-m',message)
  return git('rev-parse','HEAD')
}
try {
  git('init','--object-format=sha256','-q')
  const base = commit('old history')
  const wrong = commit('update')
  const head = commit('feat: добавить турнир')
  const result = run(base, head)
  assert.equal(result.status, 1)
  assert(result.stderr.includes(wrong) && !result.stderr.includes(base))
  assert.equal(run(wrong,head).status, 0)
  for (const header of ['fix:','new: stuff','update','fix(): subject','Merge branch main','chore:   ','','v1.0.0']) {
    assert.equal(run('--message',header).status, 1, header)
  }
  for (const header of ['feat: новый турнир','fix(web): keep draft','chore(deps): update vite']) {
    assert.equal(run('--message',header).status, 0, header)
  }
  writeFileSync(eventPath, JSON.stringify({pull_request:{base:{sha:wrong},head:{sha:head},title:'update'}}))
  assert(run('--event').stderr.includes('PR #'))
  writeFileSync(eventPath, JSON.stringify({before:base,after:head}))
  assert(run('--event').stderr.includes(wrong))
  console.log('Commit range, history boundary, PR title and push checks passed.')
} finally {
  rmSync(cwd, {recursive:true,force:true})
}
