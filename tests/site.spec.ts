import { existsSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import data from '../src/data/projects.json' with { type: 'json' }
type Clip = { id: string; name: string; game?: string; alt?: string }
type Job = { name: string; role: string; place: string; dates: string; line?: string; links?: { name: string; url: string }[] }
const now = 'http://127.0.0.1:4321/', full = 'http://127.0.0.1:4322/', none = 'http://127.0.0.1:4323/'
const large: Clip[] = [...data.experience, ...data.projects], boardGames: Clip[] = data.boardGames.games, more: Clip[] = data.more
const clips: Clip[] = [data.reel, ...large, ...boardGames, ...more]
const has = (folder: string, { id }: Clip, end: string) => existsSync(`${folder}/media/${id}.${end}`)
// The clips that a page shows. The board games show their pictures only when each one has one.
const shown = (folder: string) => clips.filter(c => boardGames.includes(c) ? boardGames.every(g => has(folder, g, 'jpg')) : has(folder, c, 'mp4') || has(folder, c, 'jpg'))
const clip = (page: Page, id: string) => page.locator(`[data-clip="${id}"]`)
const paused = (page: Page, id: string) => clip(page, id).locator('video').evaluate((v: HTMLVideoElement) => v.paused)
const scrollThrough = (page: Page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)) } })

// The page as it is now, the page with every file in place, and the page without any file (tests/stand-in.mjs).
for (const [state, url, folder] of [['now', now, 'public'], ['with all files', full, '.stand-in/full/public'], ['without files', none, '.stand-in/none/public']]) {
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
  test(`${state}: a clip place shows the video, else the still, and is not there without both`, async ({ page }) => {
    const places = shown(folder); await page.goto(url)
    if (url !== now) expect(places).toEqual(url === full ? clips : [])
    expect(await page.locator('.clip').evaluateAll(all => all.map(c => c.getAttribute('data-clip')))).toEqual(places.map(c => c.id))
    for (const place of places) {
      const { id, name, game = name, alt = `Gameplay of ${game}` } = place, video = has(folder, place, 'mp4'), still = has(folder, place, 'jpg'), box = clip(page, id)
      await expect(box.locator('video')).toHaveCount(video ? 1 : 0); await expect(box.locator('img')).toHaveCount(video ? 0 : 1)
      if (video && still) await expect(box.locator('video')).toHaveAttribute('poster', `/media/${id}.jpg`)
      await expect(box.locator('video, img')).toHaveAccessibleName(alt)
    }
  })
  test(`${state}: a large entry has all text beside its clip, or two equal columns of text without one`, async ({ page }) => {
    const places = shown(folder)
    for (const width of [1440, 768, 360]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(url)
      await expect(page.locator('article')).toHaveCount(large.length)
      for (const [i, entry] of large.entries()) {
        const at = `${entry.id} at ${width}px`, phone = width === 360
        const [[box], first, second] = await page.locator('article').nth(i).evaluate(article => ['.clip', 'h3, .line, table, .lead', 'h4, .points, dl, .links'].map(selector =>
          [...article.querySelectorAll(selector)].map(e => { const { left, right, top, bottom, width } = e.getBoundingClientRect(); return { left, right, top, bottom, width } })))
        // The name and the links are as wide as their columns.
        const name = first[0], points = second[0], links = second.at(-1)!, firstEnd = Math.max(...first.map(b => b.bottom))
        for (const b of first) expect(b.left, at).toBeCloseTo(name.left, 0)
        for (const b of second) expect(b.left, at).toBeCloseTo(links.left, 0)
        expect(links.width, at).toBeCloseTo(name.width, 0)
        if (phone || box) { expect(links.left, at).toBeCloseTo(name.left, 0); expect(points.top, at).toBeGreaterThanOrEqual(firstEnd) }
        else { expect(links.left, at).toBeGreaterThan(name.right); expect(points.top, at).toBeCloseTo(name.top, 0) }
        expect(Boolean(box), at).toBe(places.includes(entry)); if (!box) continue
        if (phone) expect(name.top, at).toBeGreaterThan(box.bottom)
        else { expect(name.left, at).toBeGreaterThan(box.right); expect(name.top, at).toBeCloseTo(box.top, 0) }
        if (width === 1440) expect(box.width, at).toBeGreaterThan(name.width)
      }
    }
  })
  test(`${state}: the sections and their columns follow the design at each width`, async ({ page }) => {
    const { text } = data, places = shown(folder)
    const lefts = (selector: string) => page.locator(selector).evaluateAll(all => new Set(all.map(e => Math.round(e.getBoundingClientRect().left))).size)
    for (const [width, chart, earlier, board, columns] of [[1440, 2, 2, 3, 3], [768, 2, 2, 3, 3], [360, 1, 1, 1, 2]]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(url)
      expect(await page.getByRole('heading', { level: 2 }).allTextContents()).toEqual([text.experience, text.projects, text.boardGames, text.ai, text.more, text.contact])
      // The introduction follows the opening video or, without one, the header.
      const start = await page.locator('main > :not(script)').evaluateAll(all => all.slice(0, 2).map(e => e.className))
      expect(start).toEqual(places.includes(data.reel) ? ['clip', 'introduction'] : ['introduction', ''])
      // The chart is on the left or, on a phone, above the text.
      expect(await lefts('.entry:has(.chart) > *')).toBe(chart); await expect(page.locator('.entry > .chart:first-child')).toHaveCount(1)
      expect(await lefts('.earlier > li')).toBe(earlier); expect(await lefts('.board > li')).toBe(board); expect(await lefts('.more > li')).toBe(columns)
      // A game starts with its clip or, without one, with its name. Neither has space above it.
      for (const [list, games] of [['.board', boardGames], ['.more', more]] as const) {
        const starts = await page.locator(`${list} > li`).evaluateAll(all => all.map(li => { const e = li.firstElementChild!; return { name: e.matches('h3'), space: e.getBoundingClientRect().top - li.getBoundingClientRect().top > 1 } }))
        expect(starts, `${list} at ${width}px`).toEqual(games.map(g => ({ name: !places.includes(g), space: false })))
      }
    }
    await expect(page.locator('.earlier .clip')).toHaveCount(0)
  })
}
test('an earlier job shows its line and its links below the dates', async ({ page }) => {
  const jobs: Job[] = data.earlier
  await page.goto(now); await expect(page.locator('.earlier > li')).toHaveCount(jobs.length)
  for (const [i, { name, role, place, dates, line, links = [] }] of jobs.entries()) {
    const job = page.locator('.earlier > li').nth(i), anchors = job.locator('.links a')
    await expect(job.locator('h3, p')).toHaveText([name, role, `${place}, ${dates}`, ...(line ? [line] : [])])
    await expect(anchors).toHaveText(links.map(l => l.name)); for (const [n, l] of links.entries()) await expect(anchors.nth(n)).toHaveAttribute('href', l.url)
    const tops = await job.locator(':scope > *').evaluateAll(all => all.map(e => e.getBoundingClientRect().top))
    expect(tops, name).toEqual([...tops].sort((a, b) => a - b))
  }
})
test('the lead is bold and larger than the points, and the labels are quiet', async ({ page }) => {
  await page.goto(now)
  const look = (selector: string) => page.locator(selector).first().evaluate(e => { const { fontWeight, fontSize, color } = getComputedStyle(e); return { weight: fontWeight, size: parseFloat(fontSize), color } })
  const [lead, point, label] = [await look('.entry .lead'), await look('.points li'), await look('.entry h4')]
  expect(lead.weight).toBe('700'); expect(lead.size).toBeGreaterThan(point.size)
  expect(label.weight).toBe('400'); expect(label.color).not.toBe(point.color)
})
test('each board game shows its picture if all have one, name, role, idea and change, and only the role and the change are quiet', async ({ browser }) => {
  const { note, games } = data.boardGames
  for (const [url, colorScheme] of [[full, 'light'], [full, 'dark'], [none, 'light']] as const) {
    const page = await (await browser.newContext({ colorScheme })).newPage(); await page.goto(url)
    const color = (selector: string) => page.locator(selector).first().evaluate(e => getComputedStyle(e).color)
    const text = await color('body'), soft = await color('.entry h4'); expect(soft).not.toBe(text)
    await expect(page.locator('section', { has: page.locator('.board') }).locator('h2 + p')).toHaveText(note)
    await expect(page.locator('.board > li')).toHaveCount(games.length)
    for (const [i, { id, name, role, line, change, alt }] of games.entries()) {
      const parts = await page.locator('.board > li').nth(i).evaluate(li => [...li.children].map(e => ({ text: e.textContent!.trim(), color: getComputedStyle(e).color, top: e.getBoundingClientRect().top })))
      expect(parts.map(p => p.text), id).toEqual([...(url === full ? [''] : []), name, role, line, change]); expect(parts.map(p => p.top), id).toEqual(parts.map(p => p.top).sort((a, b) => a - b))
      expect(parts.slice(-4).map(p => p.color), id).toEqual([text, soft, text, soft])
      if (url === full) await expect(clip(page, id).locator('img')).toHaveAttribute('alt', alt)
    }
  }
})
test('the button of the opening video stands below it at the right, and the other buttons stay inside their clips', async ({ page }) => {
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 800 }); await page.goto(full)
    for (const { id } of clips) {
      const video = clip(page, id).locator('video'); if (!await video.count()) continue
      const v = (await video.boundingBox())!, b = (await clip(page, id).getByRole('button').boundingBox())!
      expect(b.x + b.width, id).toBeCloseTo(v.x + v.width, 0)
      if (id === 'reel') expect(b.y, id).toBeGreaterThanOrEqual(v.y + v.height - .5); else expect(b.y + b.height, id).toBeCloseTo(v.y + v.height, 0)
    }
    const button = (await clip(page, 'reel').getByRole('button').boundingBox())!, next = (await page.locator('.introduction').boundingBox())!
    expect(button.y + button.height).toBeLessThan(next.y)
  }
})
test('each bar of the chart is as long as its value, and a screen reader gets the names and values once', async ({ page }) => {
  const { name, bars } = data.ai.chart
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 800 }); await page.goto(now)
    const full = (await page.locator('.chart').boundingBox())!.width, drawn = await page.locator('.chart .bar').evaluateAll(all => all.map(b => b.getBoundingClientRect().width))
    expect(drawn.length).toBe(bars.length); bars.forEach((b, i) => expect(drawn[i] / full * 100).toBeCloseTo(b.value, 0))
  }
  await expect(page.locator('.chart')).toMatchAriaSnapshot(`
    - figure "${name}":
      - /children: equal
      - text: ${name}
      - list:
        - /children: equal
${bars.map(b => `        - listitem: ${b.name} ${b.value}%`).join('\n')}
  `)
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
