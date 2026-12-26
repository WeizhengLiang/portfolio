import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
const pages = ['/', '/design/', '/engineering/', '/ai/']

for (const path of pages) {
  for (const width of [360, 768, 1440]) {
    test(`${path} fits ${width}px and loads without errors`, async ({ page }) => {
      const errors: string[] = []; let bytes = 0
      page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() > 399) errors.push(r.url()); bytes += Number(r.headers()['content-length'] ?? 0) })
      await page.setViewportSize({ width, height: 800 }); await page.goto(path, { waitUntil: 'networkidle' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
      expect(errors).toEqual([]); expect(bytes).toBeLessThan(1_500_000)
    })
  }
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${path} passes the accessibility rules in ${colorScheme}`, async ({ browser }) => {
      const page = await (await browser.newContext({ colorScheme, reducedMotion: 'reduce' })).newPage(); await page.goto(path)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(' ')}`)).toEqual([])
    })
  }
}
test('the figure walks the chosen line, then the route opens', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message))
  await page.goto('/'); await page.getByRole('list', { name: 'What do you want to see?' }).getByRole('link', { name: 'Game design' }).click()
  await expect(page).toHaveURL(/\/design\/$/)
  await page.locator('.home').click(); await expect(page).toHaveURL(/:4321\/$/); expect(errors).toEqual([])
})
test('routes work without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await page.goto('/')
  await page.getByRole('list', { name: 'What do you want to see?' }).getByRole('link', { name: 'AI' }).click(); await expect(page).toHaveURL(/\/ai\/$/)
  await expect(page.getByRole('heading', { name: 'Everything on this line' })).toBeVisible()
})
test('the crossing answers a real pair and an unmade pair', async ({ page }) => {
  await page.goto('/design/'); await page.waitForLoadState('networkidle')
  await page.getByRole('radio', { name: 'A space story' }).check(); await expect(page.getByText('Not made yet')).toBeVisible()
  await page.getByRole('radio', { name: 'Photos that reveal hidden things' }).check(); await expect(page.locator('.result')).toContainText('in any order')
})
test('the figure follows the line while the page scrolls', async ({ page }) => {
  await page.goto('/design/'); await page.waitForLoadState('networkidle'); await page.evaluate(() => document.documentElement.style.scrollBehavior = 'auto')
  for (const y of [1500, 4000]) { await page.evaluate(y => scrollTo(0, y), y); await expect(page.locator('#walker')).toBeInViewport() }
})
test('links to other pages of the site exist', async ({ page, request }) => {
  for (const path of pages) {
    await page.goto(path)
    for (const href of await page.locator('a[href^="/"]').evaluateAll(as => [...new Set(as.map(a => a.getAttribute('href')!))])) expect((await request.get(href)).status(), href).toBe(200)
  }
})
