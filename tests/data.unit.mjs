import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
const json = f => JSON.parse(readFileSync(`src/data/${f}.json`, 'utf8'))
const facts = json('facts'), routes = json('routes'), todo = json('todo')
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).trim().split('\n')

test('facts carry only the fields that may be public', () => {
  for (const f of facts) assert.deepEqual(Object.keys(f), ['id', 'project', 'role', 'date', 'link', 'part', 'skills', 'text'])
})
test('every route entry names a fact, and every fact has a route', () => {
  const ids = new Set(facts.map(f => f.id)), used = new Set(Object.values(routes).flat())
  assert.deepEqual([...used].filter(i => !ids.has(i)), [])
  // These facts repeat another fact or belong to a team page.
  assert.deepEqual([...ids].filter(i => !used.has(i)), ['dance.award', 'doodle.simulator', 'horror.invitation'])
})
test('every open todo shows on a built page', () => {
  // Reads dist, so run the build first.
  const pages = readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html')).map(f => readFileSync(`dist/${f}`, 'utf8')).join('\n')
  assert.deepEqual(todo.filter(t => !pages.includes(`data-todo="${t.id}"`)).map(t => t.id), [])
  assert.equal(new Set(pages.match(/data-todo="[^"]+"/g)).size, todo.length)
})
test('no phone number or private email in the repository', () => {
  const text = files.filter(f => /\.(astro|ts|svelte|mjs|json|md|css|py|yml|html)$/.test(f) && f !== 'package-lock.json').map(f => [f, readFileSync(f, 'utf8')])
  for (const [f, s] of text) {
    assert.doesNotMatch(s, /\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/, f)
    assert.deepEqual((s.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? []).filter(m => !m.endsWith('users.noreply.github.com')), [], f)
  }
})
test('each media file stays under 1 MB', () => {
  assert.deepEqual(files.filter(f => /^(public\/media|src\/assets)\//.test(f) && statSync(f).size > 1e6), [])
})
