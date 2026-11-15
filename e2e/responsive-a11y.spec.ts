import { expect, test } from './fixtures'

const ROUTES = ['/', '/level/1', '/level/2', '/level/3', '/level/4', '/level/5', '/level/6', '/chapter/02/play', '/before-bitcoin', '/timeline', '/control-room', '/chapters', '/chapter/00', '/chapter/01', '/chapter/05', '/chapter/01/play/1', '/chapter/01/play/2', '/chapter/01/play/3', '/chapter/01/play/4', '/chapter/01/play/5', '/chapter/01/play/6', '/chapter/01/play/7', '/chapter/01/play/8', '/chapter/01/play/9', '/chapter/01/play/10', '/chapter/01/play/11', '/sandbox']

test.describe('Responsive @mobile', () => {
  for (const route of ROUTES) {
    test(`geen horizontale scroll op ${route} @mobile`, async ({ page, consoleErrors }) => {
      void consoleErrors
      await page.goto(route)
      await page.waitForTimeout(800)
      const { sw, vw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth }))
      expect(sw).toBeLessThanOrEqual(vw)
    })
  }

  test('mobiele navigatie onderaan werkt @mobile', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/control-room')
    await page.getByRole('navigation', { name: 'Hoofdnavigatie' }).getByRole('link', { name: /Chapters/ }).click()
    await expect(page).toHaveURL(/\/chapters$/)
  })
})

test.describe('Minder beweging', () => {
  test.use({ reducedMotion: 'reduce' })

  test('respecteert prefers-reduced-motion; opening en tycoon blijven werken', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/')
    await expect(page.getByTitle('Beweging is beperkt door je systeeminstelling')).toBeDisabled()
    // de CRT-laag staat stil: geen flikkering of rolbalk
    await expect(page.getByTestId('crt')).toHaveAttribute('data-motion', 'off')
    await page.getByRole('button', { name: 'Geef de munt aan Bob' }).click()
    await expect(page.getByText(/Maar Alice ook nog/)).toBeVisible()
    await page.goto('/chapter/02/play')
    await expect(page.getByTitle('Beweging is beperkt door je systeeminstelling')).toBeDisabled()
  })
})

test.describe('Niet-gebouwde onderdelen zijn eerlijk gemarkeerd', () => {
  test('Sandbox en Knowledge Base zijn "soon" en niet klikbaar', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/control-room')
    await expect(page.locator('[aria-disabled][title^="Sandbox"]')).toBeVisible()
    await page.goto('/sandbox')
    await expect(page.getByText('Coming soon')).toBeVisible()
  })
})
