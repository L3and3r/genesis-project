import { expect, test, type Page } from './fixtures'

/** Speelt tot het eerste bericht met dit onderwerp, en klikt onderweg de berichten weg (crisis: alles inzetten). */
async function playUntil(page: Page, subject: RegExp, max = 600) {
  for (let i = 0; i < max; i++) {
    const dialog = page.getByRole('dialog')
    if (await dialog.count()) {
      const subj = await dialog.locator('#msg-subject').innerText()
      if (subject.test(subj)) return dialog
      if (/184 miljard/.test(subj)) {
        await dialog.getByRole('button', { name: /Naar de crisis/ }).click()
        await page.getByRole('button', { name: /Schrijf de reparatie/ }).click()
        await expect(page.getByRole('button', { name: /Post op het forum/ })).toBeEnabled({ timeout: 15_000 })
        for (const name of [/Post op het forum/, /Mail de mailinglijst/, /Spreek de grootste miners aan/, /bitcoin\.org/]) await page.getByRole('button', { name }).click()
      } else if (/Ik huur/.test(subj)) await dialog.getByRole('button', { name: /6 bevestigingen/ }).click()
      else if (/Eén pool nadert/.test(subj)) await dialog.getByRole('button', { name: /Deel de oproep/ }).click()
      else await dialog.getByRole('button').first().click()
    }
    await page.waitForTimeout(100)
  }
  throw new Error(`Bericht ${subject} niet bereikt`)
}

test.describe('Tijdperk 1 · Wapenwedloop', () => {
  test('intro, ring, Pizza Day, de overflow-crisis en Satoshi’s vertrek', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/03/play')
    await expect(page.getByRole('heading', { name: 'Wapenwedloop' })).toBeVisible()
    await page.getByRole('button', { name: /Begin in januari 2010/ }).click()

    // het bord: ring, jouw stand en acties
    await expect(page.getByRole('figure', { name: /Verdeling van de rekenkracht/ })).toBeVisible()
    await expect(page.getByText('jij bent satoshi')).toBeVisible()
    await expect(page.getByRole('button', { name: /koop gpu/ })).toBeDisabled()
    await page.getByRole('button', { name: 'Zeer snel (3)' }).click()

    // Pizza Day komt als bericht en zet de koers
    const pizza = await playUntil(page, /Pizza Day/)
    await expect(pizza.getByText(/10.000 BTC voor twee pizza/)).toBeVisible()
    await pizza.getByRole('button', { name: 'Verder' }).click()

    // de overflow-bug: aftelklok en twee ketens
    const bug = await playUntil(page, /184 miljard/)
    await bug.getByRole('button', { name: /Naar de crisis/ }).click()
    await expect(page.getByRole('heading', { name: /De goede keten moet de foute inhalen/ })).toBeVisible()
    await expect(page.getByText('uur over')).toBeVisible()
    await page.keyboard.press('r') // sneltoets: schrijf de reparatie
    await expect(page.getByText(/klaar over|klaar: versie/)).toBeVisible()
    await expect(page.getByRole('button', { name: /Post op het forum/ })).toBeEnabled({ timeout: 15_000 })
    for (const name of [/Post op het forum/, /Mail de mailinglijst/, /Spreek de grootste miners aan/, /bitcoin\.org/]) await page.getByRole('button', { name }).click()
    const saved = await playUntil(page, /Gered na/)
    await expect(saved.getByText(/74\.691/)).toBeVisible()
    await saved.getByRole('button', { name: 'Verder' }).click()

    // aha: de reparatie was een soft fork
    const fork = page.getByRole('dialog')
    await expect(fork.locator('#msg-subject')).toContainText('soft fork')
    await expect(fork.getByRole('img', { name: /nieuwe regels liggen binnen de oude/ })).toBeVisible()
    await fork.getByRole('button', { name: 'Verder spelen' }).click()

    // GPU's komen beschikbaar
    const gpu = await playUntil(page, /videokaart/)
    await gpu.getByRole('button', { name: 'Verder' }).click()
    await expect(page.getByRole('button', { name: /koop gpu/ })).toBeEnabled()

    // Satoshi vertrekt: rolwissel
    const leave = await playUntil(page, /andere dingen/)
    await expect(leave.getByText('wat je achterlaat')).toBeVisible()
    await expect(leave.getByText('je eigen node')).toBeVisible()
    await leave.getByRole('button', { name: /Ga verder zonder Satoshi/ }).click()
    await expect(page.getByText('jij draait een node')).toBeVisible()
  })

  test('aha: solo of samen, met 60 dagen solo naast 60 dagen in een pool', async ({ page, consoleErrors }) => {
    test.setTimeout(150_000)
    void consoleErrors
    await page.goto('/chapter/03/play')
    await page.getByRole('button', { name: /Begin in januari 2010/ }).click()
    await page.getByRole('button', { name: 'Zeer snel (3)' }).click()
    const pools = await playUntil(page, /Solo of samen/, 1500)
    await expect(pools.getByText(/60 dagen solo/)).toBeVisible()
    await expect(pools.getByText(/60 dagen in een pool/)).toBeVisible()
    await expect(pools.getByText(/Het addertje/)).toBeVisible()
  })

  test('Mallory: kansen per aantal bevestigingen, gelabeld als wat als', async ({ page, consoleErrors }) => {
    test.setTimeout(150_000)
    void consoleErrors
    await page.goto('/chapter/03/play')
    await page.getByRole('button', { name: /Begin in januari 2010/ }).click()
    await page.getByRole('button', { name: 'Zeer snel (3)' }).click()
    const m = await playUntil(page, /Ik huur/, 1200)
    await expect(m.getByText(/wat als/)).toBeVisible()
    await expect(m.getByRole('button', { name: /1 bevestiging/ })).toBeVisible()
    await expect(m.getByText(/§11 van de whitepaper/)).toBeVisible()
    await m.getByRole('button', { name: /6 bevestigingen/ }).click()
    await expect(page.getByRole('dialog').getByText(/Mallory (gaf het op|is ermee weggekomen)/)).toBeVisible()
  })

  test('hoofdstuk 03 stuurt naar het spel en past op een telefoon @mobile', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/03')
    await expect(page).toHaveURL(/\/chapter\/03\/play$/)
    await page.getByRole('button', { name: /Begin in januari 2010/ }).click()
    await expect(page.getByRole('figure', { name: /Verdeling van de rekenkracht/ })).toBeVisible()
    const { sw, vw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth }))
    expect(sw).toBeLessThanOrEqual(vw)
  })
})
