import { expect, test } from './fixtures'

const win = (page: import('@playwright/test').Page, name: string) => page.getByRole('navigation', { name: 'Vensters' }).getByRole('button', { name: new RegExp(`^${name}`) }).click()

test.describe('Proef · de overflow-nacht', () => {
  test('zelf de fout vinden, de regel schrijven en testen, 0.3.10 bouwen en mensen overtuigen', async ({ page, consoleErrors }) => {
    test.setTimeout(240_000)
    void consoleErrors
    await page.goto('/proef/overflow')
    await page.getByRole('button', { name: /Ga zitten/ }).click()
    await page.getByRole('button', { name: 'Snel (2)' }).click()

    // de draad om 18:08 verschijnt als ongelezen op het forum
    await expect(page.getByRole('navigation', { name: 'Vensters' }).getByRole('button', { name: /^forum/ })).toContainText('1')

    // zelf het werk doen: het blok openen en optellen zoals de node
    await win(page, 'node')
    await page.getByRole('button', { name: /open blok/ }).click()
    await page.getByRole('button', { name: /3\. transactie/ }).click()
    await page.getByRole('button', { name: /Tel op zoals je node/ }).click()
    await expect(page.getByText('−0,00997538', { exact: true })).toBeVisible()

    // de verkeerde regel faalt, de juiste slaagt
    await win(page, 'code')
    await page.getByRole('button', { name: 'Grens op de som' }).click()
    await page.getByRole('button', { name: 'Draai tests' }).click()
    await expect(page.getByText(/al overgelopen/)).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: 'Grens op de som' }).click()
    await page.getByRole('button', { name: 'Grens per output' }).click()
    await page.getByRole('button', { name: 'Draai tests' }).click()
    await expect(page.getByRole('button', { name: /Bouw 0\.3\.10/ })).toBeEnabled({ timeout: 15_000 })
    await page.getByRole('button', { name: /Bouw 0\.3\.10/ }).click()
    await expect(page.getByText(/0\.3\.10 staat online/)).toBeVisible({ timeout: 20_000 })

    // overtuigen: verkeerd argument geeft een hint, het juiste werkt
    await win(page, 'mensen')
    const vrijgeld = page.getByRole('listitem').filter({ hasText: 'vrijgeld' })
    await vrijgeld.getByRole('button', { name: 'Je verliest je beloning' }).click()
    await expect(vrijgeld.getByText(/Het gaat hier om de belofte/)).toBeVisible()
    await page.getByRole('listitem').filter({ hasText: 'sjoerd_mint' }).getByRole('button', { name: /Kijk zelf/ }).click()
    await page.getByRole('listitem').filter({ hasText: 'koelkast' }).getByRole('button', { name: 'Je verliest je beloning' }).click()
    await expect(page.getByText(/mail verstuurd/)).toBeVisible()
    await page.getByRole('listitem').filter({ hasText: 'Bitwissel' }).getByRole('button', { name: 'Stop de stortingen' }).click()

    // het forum en het alarm voor de losse miners
    await win(page, 'forum')
    await page.getByRole('button', { name: /Kijk zelf/ }).click()
    await page.getByRole('button', { name: 'Plaats' }).click()
    await win(page, 'node')
    await page.getByRole('button', { name: 'Verstuur alarm' }).click()

    // spelen tot het einde; vrijgeld opnieuw proberen zodra het weer mag
    await win(page, 'mensen')
    const end = page.getByRole('dialog')
    for (let i = 0; i < 1500 && !(await end.count()); i++) {
      const b = vrijgeld.getByRole('button', { name: '21 miljoen is de belofte' })
      if (await b.count()) await b.click({ timeout: 1000 }).catch(() => {})
      await page.waitForTimeout(100)
    }
    await expect(end.getByRole('heading', { name: /Gered/ })).toBeVisible()
    await expect(end.getByText('jouw nacht')).toBeVisible()
    await expect(end.getByText(/bij blok 74\.691/)).toBeVisible()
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
