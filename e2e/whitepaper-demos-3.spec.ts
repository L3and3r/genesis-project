import { expect, test, type Page } from './fixtures'

const done = (page: Page) => expect(page.getByTestId('assignment')).toContainText('Afgerond')

test.describe('Whitepaper · demo’s secties 9–12 en de lancering', () => {
  test('§9 samenvoegen: twee munten zijn te weinig, drie geven betaling + wisselgeld', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/9')
    await page.getByRole('button', { name: /^0,8 BTC/ }).click()
    await page.getByRole('button', { name: /^0,6 BTC/ }).click()
    await expect(page.getByText('nog niet genoeg')).toBeVisible()
    await page.getByRole('button', { name: /^0,5 BTC/ }).click()
    await expect(page.getByText('1,7 → winkel')).toBeVisible()
    await expect(page.getByText('0,19999 → jij')).toBeVisible()
    await page.getByRole('button', { name: /Onderteken en verstuur/ }).click()
    await expect(page.getByText(/3 inputs zijn samengevoegd/)).toBeVisible()
    await done(page)
  })

  test('§10 privacy: fout koppelen wordt uitgelegd, juiste set rondt af', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/10')
    await page.getByRole('button', { name: 'Adres 5dnc' }).click()
    await page.getByRole('button', { name: /Controleer/ }).click()
    await expect(page.getByText(/5dnc is niet zeker te koppelen/)).toBeVisible()
    await page.getByRole('button', { name: 'Adres 5dnc' }).click()
    await page.getByRole('button', { name: 'Adres 3fz2' }).first().click()
    await page.getByRole('button', { name: 'Adres 8hmu' }).click()
    await page.getByRole('button', { name: /Controleer/ }).click()
    await expect(page.getByText(/Eén bekend adres verraadt er zo drie/)).toBeVisible()
    await done(page)
  })

  test('§11 berekeningen: tabel klopt met de paper en de opdracht vraagt 24', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/11')
    await expect(page.getByRole('cell', { name: '0,0009137' })).toBeVisible()
    await page.getByRole('radio', { name: '30%' }).click()
    await page.getByLabel('Aantal bevestigingen', { exact: true }).fill('10')
    await page.getByRole('button', { name: /Controleer/ }).click()
    await expect(page.getByText(/Te weinig: bij z = 10/)).toBeVisible()
    await page.getByLabel('Aantal bevestigingen', { exact: true }).fill('24')
    await page.getByRole('button', { name: /Controleer/ }).click()
    await expect(page.getByText(/Klopt: 24 bevestigingen/)).toBeVisible()
    await done(page)
  })

  test('§12 lancering: besluit voltooit 01, opent 02 en blokdetails, en blijft bewaard', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.addInitScript(() => {
      if (!localStorage.getItem('genesis.progress'))
        localStorage.setItem(
          'genesis.progress',
          JSON.stringify({ state: { completedChapters: [], startedChapters: ['01'], completedSections: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, version: 1 }),
        )
    })
    await page.goto('/chapter/01/play/12')
    await expect(page.getByText('De filosofie')).toBeVisible()
    await page.getByRole('button', { name: /Launch the network/ }).click()
    await expect(page.getByText('netwerk live')).toBeVisible()
    await done(page)
    await expect(page.getByText(/Hoofdstuk 02 · The Genesis Block is ontgrendeld/)).toBeVisible()

    await page.reload()
    await expect(page.getByText('Gevolgen van je besluit')).toBeVisible()

    await page.goto('/chapters')
    await expect(page.getByRole('link', { name: /The Whitepaper/ }).first()).toContainText(/Completed|Voltooid/i)
    await page.goto('/chapter/02')
    await expect(page.getByText(/Voltooi eerst hoofdstuk/)).toHaveCount(0)
  })
})
