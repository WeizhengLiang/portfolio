import { existsSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import data from '../src/data/projects.json' with { type: 'json' }
const now = 'http://127.0.0.1:4321/', full = 'http://127.0.0.1:4322/'
const clips = [data.reel, ...data.main, ...data.more]
const clip = (page: Page, id: string) => page.locator(`[data-clip="${id}"]`)
const paused = (page: Page, id: string) => clip(page, id).locator('video').evaluate((v: HTMLVideoElement) => v.paused)
const scrollThrough = (page: Page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)) } })

// The page as it is now, and the page with every file in place (tests/stand-in.mjs).
for (const [state, url] of [['now', now], ['with all files', full]]) {
  for (const width of [360, 768, 1440]) {
    test(`${state}: fits ${width}px and loads without errors`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() > 399) errors.push(r.url()) })
      await page.setViewportSize({ width, height: 800 }); await page.goto(url); await scrollThrough(page)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
      expect(errors).toEqual([])
    })
  }
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${state}: passes the accessibility rules in ${colorScheme}`, async ({ browser }) => {
      const page = await (await browser.newContext({ colorScheme, reducedMotion: 'reduce' })).newPage(); await page.goto(url)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' ')}`)).toEqual([])
    })
  }
  test(`${state}: transfers less than 1.5 MB without the video files`, async ({ page }) => {
    const sizes: Promise<number>[] = []
    page.on('response', r => { if (!r.url().endsWith('.mp4')) sizes.push(r.body().then(b => b.length)) })
    await page.setViewportSize({ width: 1440, height: 800 }); await page.goto(url); await scrollThrough(page)
    const bytes = (await Promise.all(sizes)).reduce((a, b) => a + b, 0)
    console.log(`${state}: ${bytes} bytes without the video files`)
    expect(bytes).toBeGreaterThan(50_000); expect(bytes).toBeLessThan(1_500_000)
  })
}
test('each clip place shows the video, else the still, else a box with the name', async ({ page }) => {
  for (const [url, folder] of [[now, 'public'], [full, '.stand-in/public']]) {
    await page.goto(url)
    for (const { id, name } of clips) {
      const [video, still] = ['mp4', 'jpg'].map(end => existsSync(`${folder}/media/${id}.${end}`)), box = clip(page, id)
      await expect(box.locator('video')).toHaveCount(video ? 1 : 0); await expect(box.locator('img')).toHaveCount(!video && still ? 1 : 0)
      if (video && still) await expect(box.locator('video')).toHaveAttribute('poster', `/media/${id}.jpg`)
      if (!video && !still) await expect(box).toHaveText(name)
      if (video || still) await expect(box.locator('video, img')).toHaveAccessibleName(id === 'reel' ? data.reel.alt : `Gameplay of ${name}`)
    }
  }
})
test('the opening video starts to load after the stills, and the other clips only near the screen', async ({ page }) => {
  const log: string[] = []
  page.on('request', r => { if (r.url().endsWith('.mp4')) log.push(r.url().split('/').pop()!) }); page.on('requestfinished', r => { if (/\.(jpg|webp|woff2)$/.test(r.url())) log.push('still or font') })
  await page.route('**/media/*.jpg', async route => { await new Promise(r => setTimeout(r, 400)); await route.fallback() })
  await page.setViewportSize({ width: 1440, height: 800 }); await page.goto(full)
  await expect.poll(() => log).toContain('reel.mp4')
  expect(log.indexOf('reel.mp4')).toBeGreaterThan(log.lastIndexOf('still or font')); expect(log.filter(l => l === 'still or font').length).toBeGreaterThan(clips.length)
  expect(new Set(log.filter(l => l.endsWith('.mp4')))).toEqual(new Set(['reel.mp4']))
  await clip(page, 'last-page').scrollIntoViewIfNeeded(); await expect.poll(() => log).toContain('last-page.mp4'); expect(log).not.toContain('alien.mp4')
})
test('the opening video plays muted in a loop, and its button pauses and plays it', async ({ page }) => {
  await page.goto(full); await expect.poll(() => paused(page, 'reel')).toBe(false)
  expect(await clip(page, 'reel').locator('video').evaluate((v: HTMLVideoElement) => [v.muted, v.loop, v.controls])).toEqual([true, true, false])
  await clip(page, 'reel').getByRole('button', { name: 'Pause', exact: true }).click(); expect(await paused(page, 'reel')).toBe(true)
  await clip(page, 'reel').getByRole('button', { name: 'Play', exact: true }).click(); expect(await paused(page, 'reel')).toBe(false)
})
test('a clip plays only on screen, and stays paused after the visitor pauses it', async ({ page }) => {
  await page.goto(full); expect(await paused(page, 'dungball')).toBe(true)
  await clip(page, 'dungball').scrollIntoViewIfNeeded(); await expect.poll(() => paused(page, 'dungball')).toBe(false); await expect.poll(() => paused(page, 'reel')).toBe(true)
  await page.evaluate(() => scrollTo(0, 0)); await expect.poll(() => paused(page, 'dungball')).toBe(true); await expect.poll(() => paused(page, 'reel')).toBe(false)
  await clip(page, 'reel').getByRole('button', { name: 'Pause' }).click()
  await clip(page, 'dungball').scrollIntoViewIfNeeded(); await expect.poll(() => paused(page, 'dungball')).toBe(false)
  await page.evaluate(() => scrollTo(0, 0)); await expect.poll(() => paused(page, 'dungball')).toBe(true); expect(await paused(page, 'reel')).toBe(true)
})
test('with reduced motion nothing plays by itself, and the button still works', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
  await page.addInitScript(() => addEventListener('play', () => ((window as any).played = true), true))
  await page.goto(full); await scrollThrough(page); expect(await page.evaluate(() => (window as any).played)).toBeUndefined()
  await clip(page, 'dungball').getByRole('button', { name: 'Play' }).click(); expect(await paused(page, 'dungball')).toBe(false)
})
test('without JavaScript the text shows and the videos have the browser controls', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await page.goto(full)
  await expect(page.getByRole('heading', { name: data.text.more })).toBeVisible(); await expect(clip(page, 'reel').locator('video')).toHaveAttribute('controls')
  await expect(clip(page, 'reel').getByRole('button')).toHaveCount(0)
})
