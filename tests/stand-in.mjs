// Builds and serves the page as it will be when the owner has added the files. The Dungball files stand in for the missing ones.
import { cpSync, existsSync, rmSync } from 'node:fs'
import { build, preview } from 'astro'
import data from '../src/data/projects.json' with { type: 'json' }
const media = '.stand-in/public/media'
rmSync('.stand-in', { recursive: true, force: true })
cpSync('public', '.stand-in/public', { recursive: true })
const fill = ({ id }, end) => { if (!existsSync(`${media}/${id}.${end}`)) cpSync(`public/media/dungball.${end}`, `${media}/${id}.${end}`) }
for (const clip of [data.reel, ...data.experience, ...data.projects, ...data.more]) for (const end of ['mp4', 'jpg']) fill(clip, end)
// A board game has only a still.
for (const game of data.boardGames.games) fill(game, 'jpg')
// One game has only a still, so the tests see that case too.
rmSync(`${media}/melee.mp4`)
const config = { publicDir: '.stand-in/public', outDir: '.stand-in/dist', server: { host: '127.0.0.1', port: 4322 } }
await build(config)
if (!process.argv.includes('--build-only')) await preview(config)
