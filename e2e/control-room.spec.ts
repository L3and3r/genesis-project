import { expect, test } from './fixtures'

test.describe('Control Room', () => {
  test('echte blokken 0–5, in de browser geverifieerd, met de genesis-krantenkop', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/control-room')
    await expect(page.getByRole('button', { name: 'Genesis block (echt)' })).toBeVisible()
    // elk zichtbaar echt blok heeft het ✓ van de header-verificatie
    const real = page.locator('[aria-label$="(echt)"]')
    const n = await real.count()
    expect(n).toBeGreaterThan(0)
    await expect(page.locator('[title="Hash nagerekend in je browser"]')).toHaveCount(n)

    await page.getByRole('button', { name: 'Genesis block (echt)' }).click()
    await expect(page.getByText('“The Times 03/Jan/2009 Chancellor on brink of second bailout for banks”')).toBeVisible()
  })

  test('de keten groeit: de simulatie vindt een blok met echte proof-of-work', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/control-room')
    await expect(page.locator('[aria-label$="(simulatie)"]').first()).toBeVisible({ timeout: 45_000 })
    await expect(page.getByText('simulatie →').first()).toBeVisible()
  })

  test('start eenvoudig en groeit mee met hoofdstukken', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/control-room')
    await expect(page.getByText('Hoe wordt een nieuw blok gevonden')).toBeVisible()
    await expect(page.getByText(/Nog 6 meetwaarden te ontdekken/)).toBeVisible()

    // review-schakelaar: voortgang t/m 03
    await page.getByRole('button', { name: 'Instellingen' }).click()
    await page.locator('select').selectOption('3')
    await page.keyboard.press('Escape')
    await expect(page.getByText('Een blok zoeken')).toBeVisible()
    await expect(page.getByText('Rekenkracht', { exact: true })).toBeVisible()
  })

  test('rondleiding bij eerste bezoek, daarna onthouden', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto('/control-room')
    await expect(page.getByRole('dialog')).toContainText('Dit is de blockchain')
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /Volgende/ }).click()
    await page.getByRole('button', { name: /Begrepen/ }).click()
    await page.reload()
    await page.waitForTimeout(1800)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.close()
  })
})

test.describe('Opslag', () => {
  test('voortgang wissen vraagt bevestiging in de pagina', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/control-room')
    await page.getByRole('button', { name: 'Instellingen' }).click()
    await page.locator('select').selectOption('1')
    await page.getByRole('button', { name: /Voortgang wissen/ }).click()
    await page.getByRole('button', { name: 'Wissen', exact: true }).click()
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('genesis.progress') ?? '{}').state)
    expect(stored.completedChapters).toEqual([])
  })

  test('app werkt ook als de browser opslag blokkeert', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    await ctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked')
        },
      })
    })
    const page = await ctx.newPage()
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/control-room')
    await expect(page.getByText('Opslag niet beschikbaar')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Genesis block (echt)' })).toBeVisible()
    expect(errors).toEqual([])
    await ctx.close()
  })
})
