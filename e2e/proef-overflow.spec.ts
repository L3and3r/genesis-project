import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const win = (page: Page, name: string) => page.getByRole('navigation', { name: 'Vensters' }).getByRole('button', { name: new RegExp(`^${name}`) }).click()
const person = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })
/** Klik zodra je handen vrij zijn (de knop is uit zolang je ergens mee bezig bent) */
async function clickWhenFree(page: Page, locator: ReturnType<Page['getByRole']>) {
  await expect(locator).toBeEnabled({ timeout: 30_000 })
  await locator.click()
}
async function sitDown(page: Page) {
  await page.goto('/proef/overflow')
  await page.getByRole('button', { name: /Ga zitten/ }).click()
  await page.getByRole('button', { name: 'Snel (2)' }).click()
}

test.describe('Proef · de overflow-nacht', () => {
  test('de nette weg: fout vinden, testen, bouwen, mensen overtuigen, en betalen als snelle weg', async ({ page, consoleErrors }) => {
    test.setTimeout(240_000)
    void consoleErrors
    await sitDown(page)
    await expect(page.getByRole('navigation', { name: 'Vensters' }).getByRole('button', { name: /^forum/ })).toContainText('1')

    // zelf het werk doen: het blok openen en narekenen (kost jouw tijd)
    await win(page, 'node')
    await page.getByRole('button', { name: /open blok/ }).click()
    await page.getByRole('button', { name: /3\. transactie/ }).click()
    await page.getByRole('button', { name: /Reken het na/ }).click()
    await expect(page.getByText('−0,00997538', { exact: true })).toBeVisible()
    await expect(page.getByRole('status').filter({ hasText: /bezig: narekenen/ })).toBeVisible()

    // de verkeerde regel faalt in de tests, de juiste slaagt
    await win(page, 'code')
    await page.getByRole('button', { name: 'Grens op de som' }).click()
    await clickWhenFree(page, page.getByRole('button', { name: 'Draai tests' }))
    await expect(page.getByText(/al overgelopen/)).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Grens op de som' }).click()
    await page.getByRole('button', { name: 'Grens per output' }).click()
    await clickWhenFree(page, page.getByRole('button', { name: 'Draai tests' }))
    await expect(page.getByText('○')).toHaveCount(0, { timeout: 15_000 })
    await page.getByRole('button', { name: /Bouw 0\.3\.10/ }).click()

    // tijdens het bouwen heb je je handen vrij: waarschuw de exchange
    await win(page, 'mensen')
    await clickWhenFree(page, person(page, 'Bitwissel').getByRole('button', { name: 'Stop de stortingen' }))
    await expect(person(page, 'Bitwissel').getByText('stortingen staan stil', { exact: true })).toBeVisible()

    // overtuigen: het verkeerde argument geeft een hint
    await clickWhenFree(page, person(page, 'vrijgeld').getByRole('button', { name: 'Je verliest je beloning' }))
    await expect(person(page, 'vrijgeld').getByText(/Het gaat hier om de belofte/)).toBeVisible()
    await clickWhenFree(page, person(page, 'sjoerd_mint').getByRole('button', { name: /Kijk zelf/ }))
    await expect(person(page, 'sjoerd_mint').getByText(/installeert|draait/)).toBeVisible()

    // de snelle weg: koelkast wakker bellen en betalen
    await clickWhenFree(page, page.getByRole('button', { name: /bel hem wakker/ }))
    await clickWhenFree(page, page.getByRole('button', { name: /Betaal 600 BTC/ }))

    await win(page, 'forum')
    await page.getByRole('button', { name: /Kijk zelf/ }).click()
    await clickWhenFree(page, page.getByRole('button', { name: 'Plaats' }))
    await clickWhenFree(page, page.getByRole('button', { name: 'Mail de lijst' }))

    // het betalen komt uit op het forum
    await expect(page.getByText(/wie betaalt, beslist/)).toBeVisible({ timeout: 30_000 })

    await win(page, 'mensen')
    const end = page.getByRole('dialog')
    const belofte = person(page, 'vrijgeld').getByRole('button', { name: '21 miljoen is de belofte' })
    await expect(async () => {
      if ((await belofte.count()) && (await belofte.isEnabled())) await belofte.click({ timeout: 1000 }).catch(() => {})
      expect(await end.count()).toBe(1)
    }).toPass({ timeout: 150_000, intervals: [300] })
    await expect(end.getByRole('heading', { name: 'Gered. Maar je hebt ervoor betaald.' })).toBeVisible()
    await expect(end.getByText(/Je betaalde een miner 600 BTC/)).toBeVisible()
    await expect(end.getByText(/versie 0\.3\.11/)).toBeVisible()
  })

  test('je mag ook het verkeerde uitbrengen: een ongeteste versie die niets tegenhoudt, wordt teruggetrokken', async ({ page, consoleErrors }) => {
    test.setTimeout(120_000)
    void consoleErrors
    await sitDown(page)
    await win(page, 'code')
    await page.getByRole('button', { name: 'Grens op de som' }).click()
    await expect(page.getByText(/Niet getest\. Uitbrengen mag/)).toBeVisible()
    await page.getByRole('button', { name: /Bouw 0\.3\.10/ }).click()
    await expect(page.getByText(/0\.3\.10 staat online/)).toBeVisible({ timeout: 20_000 })
    // 40 minuten later merkt iemand het: de volgende versie heet 0.3.10.1
    await expect(page.getByRole('button', { name: 'Bouw 0.3.10.1' })).toBeVisible({ timeout: 30_000 })
    await win(page, 'chat')
    await expect(page.getByText(/deze versie verandert niets/)).toBeVisible()
    await expect(page.getByText('75%')).toBeVisible() // vertrouwen in jou
  })

  test('past op een telefoon, met de vensters onderin @mobile', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/proef/overflow')
    await page.getByRole('button', { name: /Ga zitten/ }).click()
    await expect(page.getByRole('navigation', { name: 'Vensters' })).toBeInViewport()
    const { sw, vw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth }))
    expect(sw).toBeLessThanOrEqual(vw)
  })
})
