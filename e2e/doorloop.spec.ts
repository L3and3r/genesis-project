import { expect, test, type Page } from './fixtures'

/**
 * Eén doorloop zoals een nieuwe speler hem doet: opening → level 1 → 2 → 3 → start hoofdstuk 02.
 * Alleen via knoppen in het spel, geen page.goto tussendoor. Draait op desktop en mobiel.
 */
async function doorloop(page: Page) {
  await page.goto('/')

  // opening (hoofdstuk 00)
  await page.getByRole('button', { name: 'Geef de munt aan Bob' }).click()
  await page.getByRole('button', { name: 'Geef de munt aan Charlie' }).click()
  await page.getByRole('button', { name: /Kan het zonder bank/ }).click()
  await page.getByRole('button', { name: /Speel level 1/ }).click({ timeout: 8000 })

  // level 1 · het zegel
  await expect(page).toHaveURL(/\/level\/1$/)
  await page.getByRole('button', { name: 'Verstuur de betaling naar Bob' }).click()
  await page.getByRole('button', { name: /Hoe stop je Mallory/ }).click({ timeout: 6000 })
  await page.getByRole('button', { name: 'Zet het zegel van Alice op de betaling' }).click()
  await page.getByRole('button', { name: 'Verstuur de betaling naar Bob' }).click()
  await expect(page.getByText(/Betrapt!/)).toBeVisible({ timeout: 6000 })
  await page.getByRole('button', { name: /Verder/ }).click()
  await page.getByRole('button', { name: /Level 2 · De keten/ }).click()

  // level 2 · de keten
  await expect(page).toHaveURL(/\/level\/2$/)
  for (const p of ['Alice → Bob 3', 'Bob → Carol 1', 'Carol → Dave 1']) await page.getByRole('button', { name: `Zet ${p} in de rij` }).click()
  await page.getByRole('button', { name: /Verder/ }).click()
  await page.getByRole('button', { name: 'Laat Mallory haar gang gaan' }).click()
  await page.getByRole('button', { name: /Maak het moeilijker/ }).click({ timeout: 5000 })
  await page.getByRole('button', { name: 'Zoek een geldige code' }).click()
  await expect(page.getByText(/Dat heet minen/)).toBeVisible({ timeout: 5000 })
  await page.getByRole('button', { name: /Verder/ }).click()
  await page.getByRole('button', { name: 'Laat Mallory haar gang gaan' }).click()
  await expect(page.getByText(/haalt het nooit in/)).toBeVisible({ timeout: 9000 })
  await page.getByRole('button', { name: /Verder/ }).click()
  await page.getByRole('button', { name: /Level 3 · De race/ }).click()

  // level 3 · de race
  await expect(page).toHaveURL(/\/level\/3$/)
  await page.getByRole('button', { name: 'Zoek het volgende blok' }).click()
  await expect(page.getByText(/Iedereen stapt over/)).toBeVisible()
  await page.getByRole('button', { name: /Verder/ }).click()
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Wacht een blok' }).click()
  await page.getByRole('button', { name: /Verder/ }).click()
  await expect(page.getByText('Hoofdstuk 01 voltooid')).toBeVisible()
  await page.getByRole('button', { name: /Hoofdstuk 02 · Jij bent Satoshi/ }).click()

  // hoofdstuk 02 begint
  await expect(page).toHaveURL(/\/chapter\/02\/play$/)
  await expect(page.getByRole('button', { name: /Mine het genesis block/ })).toBeVisible()
  const { sw, vw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, vw: window.innerWidth }))
  expect(sw).toBeLessThanOrEqual(vw)

  // terug naar start: de titel biedt hoofdstuk 02 aan
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Verder: hoofdstuk 02/ })).toBeVisible({ timeout: 8000 })
}

test.describe('Doorloop van een nieuwe speler', () => {
  test('opening → level 1–3 → hoofdstuk 02, alleen via het spel', async ({ page, consoleErrors }) => {
    void consoleErrors
    await doorloop(page)
  })

  test('dezelfde doorloop op een telefoon @mobile', async ({ page, consoleErrors }) => {
    void consoleErrors
    await doorloop(page)
  })
})
