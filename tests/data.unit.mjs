import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
const data = JSON.parse(readFileSync('src/data/projects.json', 'utf8'))
const entries = [...data.experience, ...data.projects, ...data.ai.projects], boardGames = data.boardGames.games, clips = [data.reel, ...entries, ...boardGames, ...data.more]
// A board game has only a still. Every other clip has a video too.
const ends = clip => boardGames.includes(clip) ? ['jpg'] : ['mp4', 'jpg']
// The page has a clip place only for a clip with a file. The board games show their pictures only when each one has one.
const has = clip => ends(clip).some(end => existsSync(`public/media/${clip.id}.${end}`))
const shown = clip => boardGames.includes(clip) ? boardGames.every(has) : has(clip)
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).trim().split('\n').filter(f => existsSync(f))

test('each entry has the parts that the page needs, and one to three points in a group', () => {
  const needed = ['id', 'name', 'line', 'facts', 'links'], optional = ['game', 'lang', 'lead', 'engineering', 'design', 'award']
  const named = (list, value) => list.length > 0 && list.every(i => Object.keys(i).join() === `name,${value}` && i.name && i[value])
  for (const e of entries) {
    assert.deepEqual(Object.keys(e).filter(k => !optional.includes(k)), needed, e.id)
    assert.ok(named(e.facts, 'value') && named(e.links, 'url'), e.id)
    for (const points of [e.engineering, e.design]) if (points) assert.ok(named(points, 'text') && points.length <= 3, e.id)
  }
  for (const job of data.earlier) {
    assert.deepEqual(Object.keys(job).filter(k => !['line', 'links', 'lang'].includes(k)), ['name', 'role', 'place', 'dates'], job.name)
    if (job.links) assert.ok(named(job.links, 'url'), job.name)
  }
})
test('AI has its parts in the order of the page', () => {
  assert.deepEqual(Object.keys(data.ai), ['projects', 'chart', 'points', 'links'])
})
test('the board games have a note, and each one has the parts that the page needs', () => {
  assert.deepEqual(Object.keys(data.boardGames), ['note', 'games']); assert.ok(data.boardGames.note)
  for (const g of boardGames) {
    assert.deepEqual(Object.keys(g), ['id', 'name', 'role', 'line', 'change', 'alt'], g.id)
    assert.ok(Object.values(g).every(Boolean), g.id)
  }
})
test('each section with a line on its skill has that line, and no other section', () => {
  assert.deepEqual(Object.keys(data.text.about), ['experience', 'projects', 'ai', 'boardGames', 'more'])
  for (const [section, line] of Object.entries(data.text.about)) assert.ok(line && data.text[section], section)
})
test('each clip has its own id', () => {
  assert.equal(new Set(clips.map(c => c.id)).size, clips.length)
})
// Reads dist, so run the build first.
const built = () => readFileSync('dist/index.html', 'utf8').replace(/<head>[\s\S]*<\/head>/, '').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
test('the built page shows everything in the agreed order', () => {
  const html = built().replace(/<span lang="zh-Hans">(.*?)<\/span>/g, '$1')
  const { text, ai } = data, urls = data.links.map(l => l.url)
  const points = list => list.map(p => `<li><strong>${p.name}.</strong> ${p.text}</li>`), group = (label, list) => list ? [`>${label}<`, ...points(list)] : []
  const clip = c => shown(c) ? [`data-clip="${c.id}"`] : []
  // The dot belongs to the fact before it, so no line can start with a dot. The labels of the facts stay in the data.
  const entry = e => [
    `>${e.name}<`, e.line, ...e.facts.map((f, i) => `>${f.value}${i < e.facts.length - 1 ? '\u00a0·' : ''}<`), ...clip(e), ...(e.lead ? [`>${e.lead}<`] : []),
    ...group(text.engineering, e.engineering), ...group(text.design, e.design), ...(e.award ? [`>${text.award}<`, e.award] : []), ...e.links.map(l => l.url)
  ]
  const job = j => [`>${j.name}<`, j.role, j.place, j.dates, ...(j.line ? [`>${j.line}<`] : []), ...(j.links ?? []).map(l => l.url)]
  const boardGame = g => [...clip(g), `>${g.name}</h3>`, `>${g.role}<`, `>${g.line}<`, `>${g.change}<`]
  const more = p => [...clip(p), ...(p.url ? [p.url] : []), `>${p.name}<`, p.role, p.line]
  const band = section => [`>${text[section]}<`, `>${text.about[section]}<`]
  const parts = [
    `>${data.name}<`, data.role, ...urls, ...clip(data.reel), ...data.introduction,
    ...band('experience'), ...data.experience.flatMap(entry), ...data.earlier.flatMap(job),
    ...band('projects'), ...data.projects.flatMap(entry),
    ...band('ai'), ...ai.projects.flatMap(entry), ai.chart.name, ...ai.chart.bars.flatMap(b => [b.name, `${b.value}%`]), ...points(ai.points), ...ai.links.map(l => l.url),
    ...band('boardGames'), `>${data.boardGames.note}<`, ...boardGames.flatMap(boardGame),
    ...band('more'), ...data.more.flatMap(more), `>${text.contact}<`, ...urls
  ]
  let at = -1
  for (const part of parts) {
    const next = html.indexOf(part, at + 1)
    assert.ok(next > at, `"${part}" is missing or too early`)
    at = next
  }
  assert.deepEqual([...html.matchAll(/data-clip="(.*?)"/g)].map(m => m[1]), clips.filter(shown).map(c => c.id))
})
test('a part that an entry does not have leaves no label and no empty element', () => {
  const { text } = data, articles = built().split('<article').slice(1).map(a => a.split('</article>')[0])
  assert.equal(articles.length, entries.length)
  for (const [i, e] of entries.entries()) {
    const labels = { [text.engineering]: e.engineering, [text.design]: e.design, [text.award]: e.award }
    for (const [label, part] of Object.entries(labels)) assert.equal(articles[i].includes(`>${label}<`), Boolean(part), `${e.id}: ${label}`)
    for (const { name } of e.facts) assert.ok(!articles[i].includes(`>${name}<`), `${e.id}: ${name}`)
  }
  assert.doesNotMatch(built(), /<(div|p|ul|dl|h4)\b[^>]*>\s*<\/\1>/)
})
test('all Chinese text on the page is marked as Chinese', () => {
  const html = built(), marked = /<(\w+)[^>]* lang="zh-Hans"[^>]*>[^<]*<\/\1>/g
  assert.match(html, /\p{Script=Han}/u)
  // The accessible name of a clip mixes both languages in one attribute, where no part can have its own language.
  assert.doesNotMatch(html.replace(marked, '').replace(/ (aria-label|alt)="[^"]*"/g, ''), /\p{Script=Han}/u)
})
test('todo lists what is missing, and --launch fails until nothing is', () => {
  const dir = mkdtempSync(join(tmpdir(), 'todo-')), media = join(dir, 'public/media')
  for (const f of ['scripts/todo.mjs', 'src/lib/media.mjs', 'src/data/projects.json']) cpSync(f, join(dir, f))
  mkdirSync(media, { recursive: true })
  const todo = (...args) => { const { status, stdout } = spawnSync('node', [join(dir, 'scripts/todo.mjs'), ...args], { encoding: 'utf8' }); return { status, lines: stdout.trim().split('\n') } }
  assert.deepEqual(todo().lines.map(l => l.split(' ')[0]), [...clips.map(c => c.id), String(clips.length)])
  for (const { id, name, game } of data.experience) assert.ok(todo().lines.some(l => l.startsWith(id) && l.includes(` ${game ?? name}: `)), id)
  for (const { id, name } of boardGames) assert.ok(todo().lines.some(l => l.replace(/ +/g, ' ') === `${id} ${name}: needs a still`), id)
  assert.equal(todo().status, 0); assert.equal(todo('--launch').status, 1)
  for (const c of clips) for (const end of ends(c)) writeFileSync(join(media, `${c.id}.${end}`), '')
  rmSync(join(media, 'melee.jpg')); rmSync(join(media, 'reel.mp4'))
  assert.deepEqual(todo('--launch').lines.slice(0, -1).map(l => l.replace(/ +/g, ' ')), ['reel Gameplay video: needs a video', 'melee Melee Combat System: needs a still'])
  assert.equal(todo('--launch').status, 1)
  for (const f of ['melee.jpg', 'reel.mp4']) writeFileSync(join(media, f), '')
  assert.deepEqual(todo('--launch'), { status: 0, lines: ['0 open'] })
  rmSync(dir, { recursive: true })
})
test('each media file has the id of a clip as its name', () => {
  const names = new Set(clips.flatMap(c => ends(c).map(end => `public/media/${c.id}.${end}`)))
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
