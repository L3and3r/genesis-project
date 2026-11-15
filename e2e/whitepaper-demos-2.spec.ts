import { expect, test, type Page } from './fixtures'

const done = (page: Page) => expect(page.getByTestId('assignment')).toContainText('Afgerond')

test.describe('Whitepaper · demo’s secties 5–8', () => {
  test('§5 netwerk: zes stappen en een splitsing die zichzelf oplost', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/5')
    for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Volgende stap' }).click()
    await expect(page.getByText('Stap 6 / 6')).toBeVisible()
    await page.getByRole('button', { name: /Mine het volgende blok/ }).click()
    await expect(page.getByText(/stappen over, zonder overleg/)).toBeVisible()
    await expect(page.getByText('gewisseld').first()).toBeVisible()
    await page.getByRole('radio', { name: /Beide blokken blijven geldig/ }).click()
    await expect(page.getByText(/Er is maar één geschiedenis/)).toBeVisible()
    await page.getByRole('radio', { name: /Het blok verdwijnt uit de keten/ }).click()
    await done(page)
  })

  test('§6 incentive: alleen bij 30% telt het antwoord', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/6')
    await page.getByRole('radio', { name: 'Eerlijk minen' }).click()
    await expect(page.getByText(/Zet het aandeel nog op 30%/)).toBeVisible()
    await page.getByLabel('Aandeel rekenkracht').fill('30')
    await page.getByRole('radio', { name: 'Aanvallen' }).click()
    await expect(page.getByText('Kijk nog eens naar de twee balken.')).toBeVisible()
    await page.getByRole('radio', { name: 'Eerlijk minen' }).click()
    await expect(page.getByText(/Eerlijk minen levert verwacht/)).toBeVisible()
    await done(page)
    // boven 50% is de modeluitkomst anders, met kanttekening
    await page.getByLabel('Aandeel rekenkracht').fill('55')
    await expect(page.getByText('100%').first()).toBeVisible()
  })

  test('§7 snoeien: eigen tak weigert, root blijft gelijk, minimum is 3 hashes', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/7')
    await page.getByRole('button', { name: /^Bob → jou/ }).click()
    await expect(page.getByText(/bevat jouw transactie/)).toBeVisible()
    // linker helft (tx 0–3), tx 4 en de rechter twee (tx 6–7)
    await page.getByRole('button', { name: 'Knoop niveau 2, 1' }).click()
    await page.getByRole('button', { name: /^Grace → Heidi/ }).click()
    await page.getByRole('button', { name: 'Knoop niveau 1, 4' }).click()
    await expect(page.getByText(/is gelijk aan de root in de header/)).toBeVisible()
    await expect(page.getByText(/Minimaler kan niet/)).toBeVisible()
    await done(page)
  })

  test('§8 SPV: echt bewijs klopt, vals bewijs wordt geweigerd', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/8')
    for (let i = 1; i <= 3; i++) await page.getByRole('button', { name: new RegExp(`Hash stap ${i} van 3`) }).click()
    await expect(page.getByText(/Uitkomst = merkle root van blok #201/)).toBeVisible()
    for (let i = 1; i <= 3; i++) await page.getByRole('button', { name: new RegExp(`Hash stap ${i} van 3`) }).click()
    await expect(page.getByText(/Deze transactie zit niet in het blok/)).toBeVisible()
    await done(page)
  })
})
