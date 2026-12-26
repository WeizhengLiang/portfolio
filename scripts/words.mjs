// Checks grammar and sentence length in the built pages. Everything runs on this machine.
import { readFileSync } from 'node:fs'
import { glob } from 'node:fs/promises'
import { LocalLinter, Dialect } from 'harper.js'
import { binary } from 'harper.js/binary'
const MAX_WORDS = 32
// Names and game words that the dictionary does not know.
const KNOWN = 'Weizheng Liang Dungball Masterworks Ludum Dare itch Rutgers USC Wwise FishNet Teamfight ARAM Godot autosave roguelike 1v1 v1 p99 I/O PPO OffscreenCanvas pathfinding navmesh playtest playtests Playtest unreviewed ms'.split(' ')
const linter = new LocalLinter({ binary, dialect: Dialect.American })
await linter.setup(); await linter.importWords(KNOWN)
const rules = await linter.getLintConfig()
await linter.setLintConfig({ ...rules, LongSentences: false, OxfordComma: false })
let bad = 0
const seen = new Set()
for await (const file of glob('dist/**/*.html')) {
  const html = readFileSync(file, 'utf8').replace(/<(script|style|svg|head)[\s\S]*?<\/\1>/g, '')
  for (const [, , inner] of html.matchAll(/<(p|h1|h2|h3|dt|dd|legend|label|li)\b[^>]*>((?:(?!<(?:p|h1|h2|h3|dt|dd|li|ul|div)\b)[\s\S])*?)<\/\1>/g)) {
    const text = inner.replace(/<br[^>]*>|<\/strong> (?=[A-Z])|<\/b>|<\/a>(?=<a)/g, '. ').replace(/\.NET\b/g, 'Godot').replace(/ ms\b/g, ' milliseconds').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&#34;|&quot;/g, '"').replace(/\s+/g, ' ').trim()
    if (!text || seen.has(text)) continue
    seen.add(text)
    for (const s of text.split(/(?<=[.?!])\s+/)) if (s.split(' ').length > MAX_WORDS) { bad++; console.log(`${file}: ${s.split(' ').length} words: ${s}`) }
    for (const l of await linter.lint(text)) { bad++; console.log(`${file}: ${l.message()} | ${l.get_problem_text()} | ${text.slice(0, 90)}`) }
  }
}
console.log(`${seen.size} texts, ${bad} findings`)
process.exit(bad ? 1 : 0)
