// Builds and serves two pages: one with every file in place, as it will be when the owner has added them, and one without any file.
import { cpSync, existsSync, rmSync } from 'node:fs'
import { build, preview } from 'astro'
import data from '../src/data/projects.json' with { type: 'json' }
// Playwright waits for the port of the last page.
const configs = [['none', 4323], ['full', 4322]].map(([page, port]) => ({ publicDir: `.stand-in/${page}/public`, outDir: `.stand-in/${page}/dist`, server: { host: '127.0.0.1', port } }))
rmSync('.stand-in', { recursive: true, force: true })
for (const { publicDir } of configs) cpSync('public', publicDir, { recursive: true })
rmSync('.stand-in/none/public/media', { recursive: true })
// The Dungball files stand in for the missing ones.
const media = '.stand-in/full/public/media'
const fill = ({ id }, end) => { if (!existsSync(`${media}/${id}.${end}`)) cpSync(`public/media/dungball.${end}`, `${media}/${id}.${end}`) }
for (const clip of [data.reel, ...data.experience, ...data.projects, ...data.ai.projects, ...data.more]) for (const end of ['mp4', 'jpg']) fill(clip, end)
// A board game has only a still.
for (const game of data.boardGames.games) fill(game, 'jpg')
// One game has only a still, so the tests see that case too.
rmSync(`${media}/melee.mp4`)
for (const config of configs) await build(config)
if (!process.argv.includes('--build-only')) for (const config of configs) {
  // Astro takes the next free port when another program has this one.
  const { port } = await preview(config); if (port !== config.server.port) throw new Error(`Port ${config.server.port} is in use`)
}
