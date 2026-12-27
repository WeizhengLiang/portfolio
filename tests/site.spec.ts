import { existsSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import data from '../src/data/projects.json' with { type: 'json' }
type Clip = { id: string; name: string; game?: string; alt?: string; design?: unknown }
type Job = { name: string; role: string; place: string; dates: string; line?: string; links?: { name: string; url: string }[] }
const now = 'http://127.0.0.1:4321/', full = 'http://127.0.0.1:4322/', none = 'http://127.0.0.1:4323/'
const large: Clip[] = [...data.experience, ...data.projects, ...data.ai.projects], boardGames: Clip[] = data.boardGames.games, more: Clip[] = data.more
const clips: Clip[] = [data.reel, ...large, ...boardGames, ...more]
const has = (folder: string, { id }: Clip, end: string) => existsSync(`${folder}/media/${id}.${end}`)
// The clips that a page shows. The board games show their pictures only when each one has one.
const shown = (folder: string) => clips.filter(c => boardGames.includes(c) ? boardGames.every(g => has(folder, g, 'jpg')) : has(folder, c, 'mp4') || has(folder, c, 'jpg'))
const clip = (page: Page, id: string) => page.locator(`[data-clip="${id}"]`)
const paused = (page: Page, id: string) => clip(page, id).locator('video').evaluate((v: HTMLVideoElement) => v.paused)
const playing = (page: Page) => page.locator('.clip video').evaluateAll(all => (all as HTMLVideoElement[]).filter(v => !v.paused).map(v => v.closest('.clip')!.getAttribute('data-clip')))
const middle = (page: Page, id: string) => clip(page, id).evaluate(e => { const { top, height } = e.getBoundingClientRect(); scrollBy(0, top + height / 2 - innerHeight / 2) })
// The sections with a band, in the order of the page. The last two have the lower band.
const { text } = data, { about } = text
const sections = [['experience', text.experience, about.experience], ['projects', text.projects, about.projects], ['ai', text.ai, about.ai], ['board-games', text.boardGames, about.boardGames], ['more', text.more, about.more]]
const low = ['board-games', 'more']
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
  test(`${state}: a large entry has its name, line and facts first, then the clip beside the text, or a wide lead above two columns`, async ({ page }) => {
    const places = shown(folder)
    for (const width of [1440, 768, 360]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(url)
      await expect(page.locator('article')).toHaveCount(large.length)
      for (const [i, entry] of large.entries()) {
        const at = `${entry.id} at ${width}px`, phone = width === 360
        const { inner, parts } = await page.locator('article').nth(i).evaluate(article => {
          const box = (e: Element) => { const { left, right, top, bottom, width } = e.getBoundingClientRect(); return { left, right, top, bottom, width } }
          const { paddingLeft, paddingRight } = getComputedStyle(article), frame = box(article)
          const inner = { left: frame.left + article.clientLeft + parseFloat(paddingLeft), width: article.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) }
          return { inner, parts: Object.fromEntries(['h3', '.line', '.facts', '.clip', '.lead', 'h4', 'dl', '.links'].map(s => [s, [...article.querySelectorAll(s)].map(box)])) }
        })
        const [name] = parts.h3, [line] = parts['.line'], [facts] = parts['.facts'], [box] = parts['.clip'], [lead] = parts['.lead'], [engineering, design] = parts.h4, [award] = parts.dl, [links] = parts['.links']
        // An entry may have no "Design". "Engineering" is then its last group.
        const groups = design ? [engineering, design] : [engineering], last = groups.at(-1)!
        expect(Boolean(design), at).toBe(Boolean(entry.design))
        for (const b of [name, line, facts]) { expect(b.left, at).toBeCloseTo(inner.left, 0); expect(b.width, at).toBeCloseTo(inner.width, 0) }
        expect(line.top, at).toBeGreaterThanOrEqual(name.bottom); expect(facts.top, at).toBeGreaterThanOrEqual(line.bottom)
        expect(Boolean(box), at).toBe(places.includes(entry))
        const start = box && phone ? box.bottom : facts.bottom
        for (const b of [lead, ...groups, links]) expect(b.top, at).toBeGreaterThan(start)
        expect(engineering.top, at).toBeGreaterThanOrEqual(lead.bottom); expect(links.top, at).toBeGreaterThan(last.bottom)
        if (award) { expect(award.top, at).toBeGreaterThan(last.bottom); expect(links.top, at).toBeGreaterThanOrEqual(award.bottom) }
        if (box) expect(box.left, at).toBeCloseTo(inner.left, 0)
        if (box && !phone) {
          expect(lead.left, at).toBeGreaterThan(box.right); expect(lead.top, at).toBeCloseTo(box.top, 0)
          for (const b of [...groups, links]) expect(b.left, at).toBeCloseTo(lead.left, 0)
          if (width === 1440) expect(box.width, at).toBeGreaterThan(lead.width)
        } else for (const b of [lead, links]) { expect(b.left, at).toBeCloseTo(inner.left, 0); expect(b.width, at).toBeCloseTo(inner.width, 0) }
        // Without a clip, the two groups are columns of equal width, and one group alone keeps the left column. Beside a clip or on a phone, one follows the other.
        if (!box && !phone) { expect(engineering.left, at).toBeCloseTo(inner.left, 0); expect(engineering.width, at).toBeLessThan(inner.width / 2) }
        if (!design) continue
        expect(design.width, at).toBeCloseTo(engineering.width, 0)
        if (!box && !phone) { expect(design.left, at).toBeGreaterThan(engineering.right); expect(design.top, at).toBeCloseTo(engineering.top, 0) }
        else { expect(design.left, at).toBeCloseTo(engineering.left, 0); expect(design.top, at).toBeGreaterThan(engineering.bottom) }
      }
    }
  })
  test(`${state}: the sections and their columns follow the design at each width`, async ({ page }) => {
    const places = shown(folder)
    const lefts = (selector: string) => page.locator(selector).evaluateAll(all => new Set(all.map(e => Math.round(e.getBoundingClientRect().left))).size)
    for (const [width, chart, earlier, board, columns] of [[1440, 2, 1, 3, 3], [768, 2, 1, 3, 3], [360, 1, 1, 1, 2]]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(url)
      expect(await page.getByRole('heading', { level: 2 }).allTextContents()).toEqual([...sections.map(([, title]) => title), text.contact])
      // The introduction follows the opening video or, without one, the header.
      const start = await page.locator('main > :not(script)').evaluateAll(all => all.slice(0, 2).map(e => e.className))
      expect(start).toEqual(places.includes(data.reel) ? ['clip', 'introduction'] : ['introduction', ''])
      // The chart is on the left or, on a phone, above the text.
      expect(await lefts('.frame:has(.chart) > *')).toBe(chart); await expect(page.locator('#ai .frame > .chart:first-child')).toHaveCount(1)
      expect(await lefts('.earlier > li')).toBe(earlier); expect(await lefts('.board > li')).toBe(board); expect(await lefts('.more > li')).toBe(columns)
      // A game starts with its clip or, without one, with its name. Neither has space above it.
      for (const [list, games] of [['.board', boardGames], ['.more', more]] as const) {
        const starts = await page.locator(`${list} > li`).evaluateAll(all => all.map(li => { const e = li.firstElementChild!; return { name: e.matches('h3'), space: e.getBoundingClientRect().top - li.getBoundingClientRect().top > 1 } }))
        expect(starts, `${list} at ${width}px`).toEqual(games.map(g => ({ name: !places.includes(g), space: false })))
      }
    }
    await expect(page.locator('.earlier .clip')).toHaveCount(0)
  })
  test(`${state}: a band stays at the top while its section is on screen, and never covers a link to the section`, async ({ page }) => {
    for (const width of [1440, 768, 360, 320]) {
      await page.setViewportSize({ width, height: 600 }); await page.goto(url)
      for (const [id] of sections) {
        const at = `${id} at ${width}px`
        const look = () => page.locator(`#${id}`).evaluate(section => {
          const band = section.querySelector('.band')!.getBoundingClientRect(), { top, bottom } = section.getBoundingClientRect(), title = section.querySelector('h2')!, t = title.getBoundingClientRect()
          return { top, bottom, band: band.top, height: band.height, title: document.elementFromPoint(t.left + 5, t.top + t.height / 2) === title }
        })
        // A link from another place on the page, and one from deep inside the section.
        for (const from of [0, 0.6]) {
          await page.evaluate(([id, from]) => {
            const section = document.getElementById(id as string)!, { top, height } = section.getBoundingClientRect()
            history.replaceState(null, '', location.pathname); scrollTo(0, from ? scrollY + top + height * (from as number) : 0); location.hash = id as string
          }, [id, from])
          const { top, title } = await look(), end = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1)
          if (!end) expect(Math.abs(top), `link to ${at}`).toBeLessThan(1); expect(title, `link to ${at}`).toBe(true)
        }
        for (const part of [0.1, 0.5, 0.9, 0.99]) {
          await page.evaluate(([id, part]) => { const { top, height } = document.getElementById(id as string)!.getBoundingClientRect(); scrollBy(0, top + height * (part as number)) }, [id, part])
          const { top, bottom, band, height } = await look()
          expect(band, `${at}, ${part}`).toBeCloseTo(Math.max(top, Math.min(0, bottom - height)), 0)
        }
      }
    }
  })
  test(`${state}: a band never covers the target of the keyboard focus`, async ({ page }) => {
    for (const width of [1440, 360]) {
      await page.setViewportSize({ width, height: 600 }); await page.goto(url)
      // Back through the page, so that each target comes in from the top, where the bands are.
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
      const count = await page.locator('a, button:visible').count(); expect(count).toBeGreaterThan(large.length + 2 * data.links.length)
      const covered = () => page.evaluate(() => {
        const e = document.activeElement!, box = e.getBoundingClientRect(), own = e.closest('.band')
        const over = [...document.querySelectorAll('.band')].filter(b => b !== own).map(b => b.getBoundingClientRect()).some(b => b.top < box.bottom && b.bottom > box.top - 6)
        return e === document.body || over || box.top < 0 || box.bottom > innerHeight ? `${e.textContent} at ${box.top}` : ''
      })
      for (let i = 0; i < count; i++) { await page.keyboard.press('Shift+Tab'); expect(await covered(), `target ${i} from the end at ${width}px`).toBe('') }
      // The hardest case: the target is on screen already, but behind the band.
      for (const target of await page.locator('section :is(a, button:not([hidden]))').all()) {
        await target.evaluate((e: HTMLElement) => { e.blur(); scrollBy(0, e.getBoundingClientRect().top - 10); e.focus() }); expect(await covered(), `${width}px`).toBe('')
      }
    }
  })
}
test('each section starts with a band as wide as the window, with its title and one line on its skill', async ({ browser }) => {
  for (const [colorScheme, black, white, box] of [['light', 'rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'rgb(226, 226, 226)'], ['dark', 'rgb(238, 238, 238)', 'rgb(17, 17, 17)', 'rgb(48, 48, 48)']] as const) {
    const page = await (await browser.newContext({ colorScheme })).newPage()
    for (const width of [1440, 768, 360]) {
      await page.setViewportSize({ width, height: 800 }); await page.goto(now)
      const bands = await page.locator('section, footer').evaluateAll(all => all.map(section => {
        const band = section.matches('.band') ? section : section.firstElementChild!, title = band.querySelector('h2')!, line = title.nextElementSibling!
        const box = (e: Element) => { const { left, right, top, bottom, width, height } = e.getBoundingClientRect(); return { left, right, top, bottom, width, height } }
        const { backgroundColor, color } = getComputedStyle(band), look = (e: Element) => getComputedStyle(e)
        return { id: section.id, band: box(band), start: box(section).top, colors: [backgroundColor, color, look(title).color, look(line).color], title: box(title), size: parseFloat(look(title).fontSize), name: title.textContent, line: box(line), text: line.textContent, links: [...band.querySelectorAll('a')].map(a => look(a).color) }
      }))
      expect(bands.map(b => b.id)).toEqual([...sections.map(([id]) => id), 'contact'])
      expect(bands.slice(0, -1).map(b => [b.id, b.name, b.text])).toEqual(sections)
      for (const b of bands) {
        const at = `${b.id} at ${width}px in ${colorScheme}`, isLow = low.includes(b.id)
        expect([b.band.left, b.band.width], at).toEqual([0, width]); expect(b.band.top, at).toBeCloseTo(b.start, 0)
        expect(b.colors, at).toEqual(isLow ? [box, black, black, black] : [black, white, white, white])
        if (width === 360) { expect(b.line.top, at).toBeGreaterThanOrEqual(b.title.bottom); expect(b.line.left, at).toBeCloseTo(b.title.left, 0) }
        else { expect(b.line.left, at).toBeGreaterThan(b.title.right); expect(b.line.top, at).toBeLessThan(b.title.bottom); expect(b.line.bottom, at).toBeGreaterThan(b.title.top) }
      }
      const levels = [bands.filter(b => !low.includes(b.id)), bands.filter(b => low.includes(b.id))]
      expect(Math.max(...levels[1].map(b => b.band.height))).toBeLessThan(Math.min(...levels[0].map(b => b.band.height)))
      expect(Math.max(...levels[1].map(b => b.size))).toBeLessThan(Math.min(...levels[0].map(b => b.size)))
      const contact = bands.at(-1)!; expect(contact.links).toEqual(data.links.map(() => white))
    }
  }
})
test('each large entry, and the chart of AI with its text, stands alone in a frame with a thin gray line on all four sides', async ({ browser }) => {
  for (const [colorScheme, gray] of [['light', 'rgb(184, 184, 184)'], ['dark', 'rgb(74, 74, 74)']] as const) for (const width of [1440, 360]) {
    const page = await (await browser.newContext({ colorScheme, viewport: { width, height: 800 } })).newPage(); await page.goto(now)
    const frames = await page.locator('main *').evaluateAll(all => all.filter(e => { const { borderLeftWidth, borderRightWidth } = getComputedStyle(e); return borderLeftWidth !== '0px' || borderRightWidth !== '0px' }).map(e => {
      const { borderWidth, borderStyle, borderColor, paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(e)
      return { line: [borderWidth, borderStyle, borderColor], space: Math.min(...[paddingTop, paddingRight, paddingBottom, paddingLeft].map(parseFloat)), names: [...e.querySelectorAll('h3')].map(h => h.textContent), chart: e.querySelectorAll('.chart').length, nested: Boolean(e.parentElement!.closest('.frame')) }
    }))
    expect(frames.map(f => f.names)).toEqual([...large.map(e => [e.name]), []]); expect(frames.map(f => f.chart)).toEqual([...large.map(() => 0), 1])
    for (const f of frames) { expect(f.line).toEqual(['1px', 'solid', gray]); expect(f.space).toBeGreaterThanOrEqual(width === 360 ? 16 : 32); expect(f.nested).toBe(false) }
    await expect(page.locator('#ai > :not(.band) > *')).toHaveCount(data.ai.projects.length + 1)
  }
})
test('the facts are one quiet line with dots between them, and no line of facts starts with a dot', async ({ page }) => {
  await page.goto(now); const entries = [...data.experience, ...data.projects, ...data.ai.projects], soft = await page.locator('.entry h4').first().evaluate(e => getComputedStyle(e).color)
  for (const [i, e] of entries.entries()) {
    const facts = page.locator('article .facts').nth(i)
    await expect(facts).toHaveText(e.facts.map(f => f.value).join(' · ')); await expect(facts).toHaveCSS('color', soft)
  }
  let wrapped = 0
  for (const width of [1440, 640, 480, 414, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 800 })
    const lines = await page.locator('article .facts').evaluateAll(all => all.map(facts => {
      // Joins the characters that have the same place from the top.
      const lines = new Map<number, string>(), walker = document.createTreeWalker(facts, NodeFilter.SHOW_TEXT), range = document.createRange()
      for (let node = walker.nextNode(); node; node = walker.nextNode()) for (let n = 0; n < node.textContent!.length; n++) {
        range.setStart(node, n); range.setEnd(node, n + 1); const rect = range.getClientRects()[0]; if (!rect) continue
        const top = Math.round(rect.top); lines.set(top, (lines.get(top) ?? '') + node.textContent![n])
      }
      return [...lines.values()]
    }))
    for (const line of lines.flat()) expect(line.trim(), `${width}px`).not.toMatch(/^·/)
    if (width === 1440) expect(lines.every(l => l.length === 1)).toBe(true); else if (width === 360) wrapped += lines.filter(l => l.length > 1).length
  }
  expect(wrapped).toBeGreaterThan(0)
})
test('the earlier jobs are a list with a thin line between them, with the place and the dates at the right or, on a phone, below the role', async ({ page }) => {
  const jobs: Job[] = data.earlier
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 800 }); await page.goto(now); await expect(page.locator('.earlier > li')).toHaveCount(jobs.length)
    let end = 0
    for (const [i, { name, role, place, dates, line, links = [] }] of jobs.entries()) {
      const job = page.locator('.earlier > li').nth(i), anchors = job.locator('.links a'), at = `${name} at ${width}px`
      await expect(job.locator('h3, p')).toHaveText([name, role, `${place}, ${dates}`, ...(line ? [line] : [])])
      await expect(anchors).toHaveText(links.map(l => l.name)); for (const [n, l] of links.entries()) await expect(anchors.nth(n)).toHaveAttribute('href', l.url)
      const { top, bottom, right, border, parts: [title, work, when, ...rest] } = await job.evaluate(li => {
        const box = (e: Element) => { const range = document.createRange(); range.selectNodeContents(e); const { left, right, top, bottom } = range.getBoundingClientRect(); return { left, right, top, bottom } }
        const { top, bottom, right } = li.getBoundingClientRect(), { borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth } = getComputedStyle(li)
        return { top, bottom, right, border: [borderTopWidth, borderRightWidth, borderBottomWidth, borderLeftWidth], parts: [...li.children].map(box) }
      })
      expect(border, at).toEqual([i ? '1px' : '0px', '0px', '0px', '0px']); if (i) expect(top, at).toBeGreaterThanOrEqual(end); end = bottom
      expect(work.top, at).toBeGreaterThanOrEqual(title.bottom - 1); expect(work.left, at).toBeCloseTo(title.left, 0)
      if (width === 360) { expect(when.top, at).toBeGreaterThanOrEqual(work.bottom - 1); expect(when.left, at).toBeCloseTo(work.left, 0) }
      else { expect(when.right, at).toBeCloseTo(right, 0); expect(when.left, at).toBeGreaterThan(Math.max(title.right, work.right)); expect(when.top, at).toBeLessThan(title.bottom) }
      for (const b of rest) { expect(b.top, at).toBeGreaterThan(work.bottom); expect(b.left, at).toBeCloseTo(title.left, 0) }
    }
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
    await expect(page.locator('#board-games .band + * > :first-child')).toHaveText(note)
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
test('the button of the opening video brings the video back when only the button is on screen', async ({ browser }) => {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    const page = await (await browser.newContext({ reducedMotion })).newPage(); await page.goto(full)
    await clip(page, 'reel').locator('video').evaluate(v => scrollBy(0, v.getBoundingClientRect().bottom + 2))
    // Clicks at a place, because Playwright scrolls to an element before it clicks on it. Over the button alone, nothing plays.
    const { x, y, width, height } = (await clip(page, 'reel').getByRole('button', { name: 'Play' }).boundingBox())!
    await page.mouse.move(x + width - 5, y + height / 2); await page.waitForTimeout(200); expect(await playing(page)).not.toContain('reel')
    await page.mouse.down(); await page.mouse.up(); await expect.poll(() => playing(page)).toEqual(['reel'])
    await expect(clip(page, 'reel').locator('video')).toBeInViewport({ ratio: 0.9 })
  }
})
test('a clip plays only on screen, and stays paused after the visitor pauses it', async ({ page }) => {
  await page.goto(full); expect(await paused(page, 'dungball')).toBe(true)
  await middle(page, 'dungball'); await expect.poll(() => playing(page)).toEqual(['dungball'])
  await page.evaluate(() => scrollTo(0, 0)); await expect.poll(() => playing(page)).toEqual(['reel'])
  await clip(page, 'reel').getByRole('button', { name: 'Pause' }).click(); await page.mouse.move(0, 0)
  await middle(page, 'dungball'); await expect.poll(() => playing(page)).toEqual(['dungball'])
  await page.evaluate(() => scrollTo(0, 0)); await expect.poll(() => playing(page)).toEqual([]); await page.waitForTimeout(200); expect(await playing(page)).toEqual([])
})
test('at most one video plays, and it is the one nearest to the middle of the window', async ({ page }) => {
  for (const width of [1440, 360]) {
    // Counts at each start of a video, so that two at a time cannot hide between two looks.
    await page.addInitScript(() => addEventListener('play', () => { const n = [...document.querySelectorAll('video')].filter(v => !v.paused).length; (window as any).most = Math.max((window as any).most ?? 0, n) }, true))
    await page.setViewportSize({ width, height: 800 }); await page.goto(full)
    const seen = new Set<string>(), bottom = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    for (let y = 0; y < bottom; y += 300) {
      await page.evaluate(y => scrollTo(0, y), y)
      const nearest = await page.locator('.clip:has(video)').evaluateAll(all => all.map(e => ({ id: e.getAttribute('data-clip')!, box: e.querySelector('video')!.getBoundingClientRect() }))
        .filter(({ box }) => box.bottom > 0 && box.top < innerHeight)
        .map(({ id, box }) => ({ id, far: Math.hypot((box.left + box.right - innerWidth) / 2, (box.top + box.bottom - innerHeight) / 2) })).sort((a, b) => a.far - b.far).map(v => v.id).slice(0, 1))
      await expect.poll(() => playing(page), `${width}px, ${y}`).toEqual(nearest); nearest.forEach(id => seen.add(id))
    }
    expect(seen.size).toBeGreaterThan(large.length); expect(await page.evaluate(() => (window as any).most)).toBe(1)
  }
})
test('the video under the pointer plays before the nearest one, and the one that the visitor started before both', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 }); await page.goto(full)
  await middle(page, 'dungball'); await expect.poll(() => playing(page)).toEqual(['dungball'])
  await clip(page, 'alien').hover(); await expect.poll(() => playing(page)).toEqual(['alien'])
  await page.mouse.move(2, 400); await expect.poll(() => playing(page)).toEqual(['dungball'])
  await clip(page, 'polyspell').getByRole('button', { name: 'Play' }).click(); await expect.poll(() => playing(page)).toEqual(['polyspell'])
  await clip(page, 'alien').hover(); await page.waitForTimeout(200); expect(await playing(page)).toEqual(['polyspell'])
  // It keeps its turn when it comes back to the screen.
  await page.mouse.move(2, 400); await page.evaluate(() => scrollTo(0, 0)); await expect.poll(() => playing(page)).toEqual(['reel'])
  await middle(page, 'dungball'); await expect.poll(() => playing(page)).toEqual(['polyspell'])
  // The next one that the visitor starts takes its place.
  await clip(page, 'alien').getByRole('button', { name: 'Play' }).click(); await expect.poll(() => playing(page)).toEqual(['alien'])
  // A paused video stays paused under the pointer and in the middle, and no other video starts in its place.
  await clip(page, 'alien').getByRole('button', { name: 'Pause' }).click(); await page.waitForTimeout(200); expect(await playing(page)).toEqual([])
  await clip(page, 'dungball').hover(); await expect.poll(() => playing(page)).toEqual(['dungball'])
  await clip(page, 'dungball').getByRole('button', { name: 'Pause' }).click(); await page.mouse.move(2, 400); await page.waitForTimeout(200); expect(await playing(page)).toEqual([])
})
test('with reduced motion nothing plays by itself, and the button still works', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
  await page.addInitScript(() => addEventListener('play', () => ((window as any).played = true), true))
  await page.goto(full); await scrollThrough(page); expect(await page.evaluate(() => (window as any).played)).toBeUndefined()
  await clip(page, 'dungball').getByRole('button', { name: 'Play' }).click(); expect(await playing(page)).toEqual(['dungball'])
  await clip(page, 'alien').hover(); await page.waitForTimeout(200); expect(await playing(page)).toEqual(['dungball'])
  await clip(page, 'alien').getByRole('button', { name: 'Play' }).click(); expect(await playing(page)).toEqual(['alien'])
  // A video that comes back to the screen waits for its button again.
  await page.mouse.move(0, 0); await page.evaluate(() => scrollTo(0, 0)); await expect.poll(() => playing(page)).toEqual([])
  await middle(page, 'alien'); await page.waitForTimeout(200); expect(await playing(page)).toEqual([])
})
test('without JavaScript the text shows and the videos have the browser controls', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await page.goto(full)
  await expect(page.getByRole('heading', { name: data.text.more })).toBeVisible(); await expect(clip(page, 'reel').locator('video')).toHaveAttribute('controls')
  await expect(clip(page, 'reel').getByRole('button')).toHaveCount(0)
})
