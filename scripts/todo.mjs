// Lists each clip that has no video or no still. With --launch, it fails while the list is not empty.
import data from '../src/data/projects.json' with { type: 'json' }
import { media } from '../src/lib/media.mjs'
const folder = new URL('../public/', import.meta.url)
let open = 0
for (const { id, name, game = name } of [data.reel, ...data.experience, ...data.projects, ...data.more]) {
  const { video, still } = media(id, folder)
  if (video && still) continue
  open++; console.log(`${id.padEnd(22)} ${game}: needs ${[!video && 'a video', !still && 'a still'].filter(Boolean).join(' and ')}`)
}
console.log(`${open} open`)
if (process.argv.includes('--launch') && open) process.exit(1)
