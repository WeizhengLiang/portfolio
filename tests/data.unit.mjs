import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
const data = JSON.parse(readFileSync('src/data/projects.json', 'utf8'))
const clips = [data.reel, ...data.main, ...data.more]
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).trim().split('\n').filter(f => existsSync(f))

test('each main project has the same parts and three points', () => {
  const parts = ['id', 'name', 'line', 'role', 'team', 'madeWith', 'did', 'links']
  for (const p of data.main) {
    assert.deepEqual(Object.keys(p).filter(k => k !== 'award'), parts, p.id)
    assert.equal(p.did.length, 3, p.id)
  }
})
test('each clip has its own id', () => {
  assert.equal(new Set(clips.map(c => c.id)).size, clips.length)
})
test('the built page shows everything in the agreed order', () => {
  // Reads dist, so run the build first.
  const html = readFileSync('dist/index.html', 'utf8').replace(/<head>[\s\S]*<\/head>/, '').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
  const { text } = data, urls = data.links.map(l => l.url)
  const main = p => [`data-clip="${p.id}"`, `>${p.name}<`, p.line, text.role, p.role, text.team, p.team, text.madeWith, p.madeWith, text.did, ...p.did, ...(p.award ? [text.award, p.award] : []), ...p.links.map(l => l.url)]
  const more = p => [`data-clip="${p.id}"`, ...(p.url ? [p.url] : []), `>${p.name}<`, p.role, p.line]
  let at = -1
  for (const part of [`>${data.name}<`, data.role, ...urls, 'data-clip="reel"', ...data.introduction, `>${text.main}<`, ...data.main.flatMap(main), `>${text.more}<`, ...data.more.flatMap(more), `>${text.contact}<`, ...urls]) {
    const next = html.indexOf(part, at + 1)
    assert.ok(next > at, `"${part}" is missing or too early`)
    at = next
  }
  assert.equal(html.match(/data-clip=/g).length, clips.length)
})
test('todo lists what is missing, and --launch fails until nothing is', () => {
  const dir = mkdtempSync(join(tmpdir(), 'todo-')), media = join(dir, 'public/media')
  for (const f of ['scripts/todo.mjs', 'src/lib/media.mjs', 'src/data/projects.json']) cpSync(f, join(dir, f))
  mkdirSync(media, { recursive: true })
  const todo = (...args) => { const { status, stdout } = spawnSync('node', [join(dir, 'scripts/todo.mjs'), ...args], { encoding: 'utf8' }); return { status, lines: stdout.trim().split('\n') } }
  assert.deepEqual(todo().lines.map(l => l.split(' ')[0]), [...clips.map(c => c.id), String(clips.length)])
  assert.equal(todo().status, 0); assert.equal(todo('--launch').status, 1)
  for (const { id } of clips) for (const end of ['mp4', 'jpg']) writeFileSync(join(media, `${id}.${end}`), '')
  rmSync(join(media, 'melee.jpg')); rmSync(join(media, 'reel.mp4'))
  assert.deepEqual(todo('--launch').lines.slice(0, -1).map(l => l.replace(/ +/g, ' ')), ['reel Gameplay video: needs a video', 'melee Melee Combat System: needs a still'])
  assert.equal(todo('--launch').status, 1)
  for (const f of ['melee.jpg', 'reel.mp4']) writeFileSync(join(media, f), '')
  assert.deepEqual(todo('--launch'), { status: 0, lines: ['0 open'] })
  rmSync(dir, { recursive: true })
})
test('each media file has the id of a clip as its name', () => {
  const names = new Set(clips.flatMap(c => [`public/media/${c.id}.mp4`, `public/media/${c.id}.jpg`]))
  assert.deepEqual(files.filter(f => f.startsWith('public/media/') && !names.has(f)), [])
})
test('the opening video has at most 8 MB, and each other media file stays under 2 MB', () => {
  const fits = f => f === 'public/media/reel.mp4' ? statSync(f).size <= 8e6 : statSync(f).size < 2e6
  assert.deepEqual(files.filter(f => /^(public\/media|src\/assets)\//.test(f) && !fits(f)), [])
})
test('no phone number or private email in the repository', () => {
  const text = files.filter(f => /\.(astro|ts|mjs|json|md|css|yml|html)$/.test(f) && f !== 'package-lock.json').map(f => [f, readFileSync(f, 'utf8')])
  for (const [f, s] of text) {
    assert.doesNotMatch(s, /\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/, f)
    assert.deepEqual((s.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? []).filter(m => !m.endsWith('users.noreply.github.com')), [], f)
  }
})
