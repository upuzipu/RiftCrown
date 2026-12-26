import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'

test('extension is standalone and exposes a viewer without credentials', async () => {
  const config = JSON.parse(await readFile(new URL('./extension.json', import.meta.url)))
  assert.equal(config.viewer_path, 'viewer.html')
  assert.deepEqual(config.allowlisted_origins, [])
  assert.match(await readFile(new URL('./viewer.html', import.meta.url), 'utf8'), /viewer\.js/)
  assert.doesNotMatch(await readFile(new URL('./viewer.js', import.meta.url), 'utf8'), /client_secret|password|cookie/i)
})
