// Lists each clip that has no video or no still. A board game needs only a still. With --launch, it fails while the list is not empty.
import data from '../src/data/projects.json' with { type: 'json' }
import { media } from '../src/lib/media.mjs'
const folder = new URL('../public/', import.meta.url)
const boardGames = data.boardGames.games
let open = 0
for (const clip of [data.reel, ...data.experience, ...data.projects, ...data.ai.projects, ...boardGames, ...data.more]) {
  const { id, name, game = name } = clip, { video, still } = media(id, folder)
  const needs = [!video && !boardGames.includes(clip) && 'a video', !still && 'a still'].filter(Boolean)
  if (!needs.length) continue
  open++; console.log(`${id.padEnd(22)} ${game}: needs ${needs.join(' and ')}`)
}
console.log(`${open} open`)
if (process.argv.includes('--launch') && open) process.exit(1)
