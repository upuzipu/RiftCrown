import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import lint from '@commitlint/lint'

const types = ['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'style', 'build', 'ci', 'chore', 'revert']
const git = (...args) => execFileSync('git', args, {encoding: 'utf8', maxBuffer: 64 * 1024 * 1024})
const resolve = ref => git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim()
const example = 'fix(account): сохранить выбранный Riot ID'

async function check(id, header) {
  const {errors} = await lint(header, {
    'type-enum': [2, 'always', types],
    'type-empty': [2, 'never'],
    'subject-empty': [2, 'never'],
  }, {
    defaultIgnores: false,
    parserOpts: {headerPattern: /^([a-z]+)(?:\(([^\s()]+)\))?!?: (\S.*)$/u},
  })
  if (!header.trim() || errors.length || header !== header.trim()) {
    const rules = errors.map(e => e.name).join(', ') || 'header-format'
    console.error(id + ' — ' + rules + '. Нужен формат «тип(область): описание», например «' + example + '».')
    process.exitCode = 1
  }
}

async function range(base, head) {
  // Read every message, including merges and intermediate commits, without parsing a shell command.
  const log = git('log', '-z', '--format=%H%x00%B', resolve(base) + '..' + resolve(head))
  const fields = log.split('\0')
  for (let i = 0; i + 1 < fields.length; i += 2) await check(fields[i], fields[i + 1].split('\n')[0])
  console.log('Проверено коммитов — ' + Math.floor(fields.length / 2))
}

const [mode, value] = process.argv.slice(2)
if (mode === '--event') {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  if (event.pull_request) {
    const {base, head, title} = event.pull_request
    await check('PR #' + event.number, title)
    await range(base.sha, head.sha)
  } else {
    await range(/^0+$/.test(event.before) ? 'refs/remotes/origin/main' : event.before, event.after)
  }
} else if (mode === '--message') {
  await check('Сообщение', value || '')
} else if (mode) {
  await range(mode, value || 'HEAD')
} else {
  const [id, message] = git('log', '-1', '--format=%H%x00%B').split('\0')
  await check(id, message.split('\n')[0])
}
