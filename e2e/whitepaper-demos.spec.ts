import { expect, test, type Page } from './fixtures'

const done = (page: Page) => expect(page.getByTestId('assignment')).toContainText('Afgerond')

test.describe('Whitepaper · demo’s secties 1–4', () => {
  test('§1 risico: fout antwoord geeft hint, drie goede ronden de sectie af', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/1')
    const g1 = page.getByRole('radiogroup', { name: /Online, omkeerbaar/ })
    await g1.getByRole('radio', { name: 'Koper', exact: true }).click()
    await expect(page.getByText(/Nog niet\./)).toBeVisible()
    await g1.getByRole('radio', { name: 'Verkoper' }).click()
    await page.getByRole('radiogroup', { name: /Online, onomkeerbaar/ }).getByRole('radio', { name: 'Koper', exact: true }).click()
    await page.getByRole('radiogroup', { name: /Contant/ }).getByRole('radio', { name: 'Niemand extra' }).click()
    await done(page)
    // kostenmodel reageert op het bedrag
    await page.getByRole('slider').fill('0')
    await expect(page.getByText(/eten de vaste kosten de betaling op/)).toBeVisible()
  })

  test('§2 transactie: vergeten wisselgeld, ondertekenen, knoeien en dubbel uitgeven', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/2')
    await page.getByRole('button', { name: /1,00000000 BTC/ }).click()
    await expect(page.getByText(/gaat als fee naar de miner: hier 0,7 BTC/)).toBeVisible()
    await page.getByRole('button', { name: 'Bereken' }).click()
    await expect(page.getByText(/Klopt: 1 BTC erin, 0,3 naar Bob, 0,69999 terug/)).toBeVisible()

    await page.getByRole('button', { name: /^\W*Onderteken\W*$/ }).click()
    await expect(page.getByText('Handtekening geldig voor precies deze transactie.')).toBeVisible()

    // wijzigen na ondertekenen maakt de handtekening ongeldig
    await page.getByLabel('Naar Bob (BTC)').fill('0,31')
    await expect(page.getByText(/gewijzigd na het ondertekenen/)).toBeVisible()
    await page.getByLabel('Naar Bob (BTC)').fill('0,3')
    await expect(page.getByText('Handtekening geldig voor precies deze transactie.')).toBeVisible()

    await page.getByRole('button', { name: 'Vervang Bob door Mallory' }).click()
    await expect(page.getByText(/Zonder Alice’s geheime sleutel/)).toBeVisible()

    await page.getByRole('button', { name: 'Onderteken tx naar Charlie' }).click()
    await expect(page.getByText(/Beide transacties zijn op zichzelf volledig geldig/)).toBeVisible()
    await page.getByRole('button', { name: /Eerst B/ }).click()
    await expect(page.getByText(/Charlie krijgt 0,3 BTC/)).toBeVisible()
    await expect(page.getByText(/Transactie naar Bob geweigerd/)).toBeVisible()
    await done(page)
  })

  test('§3 tijdstempels: een oud item wijzigen breekt alles erna', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/3')
    await page.getByLabel('Inhoud van tijdstempel 1').fill('Bob → Carol 9 BTC')
    await expect(page.getByText(/kloppen 4 van de 5 gepubliceerde hashes niet meer/)).toBeVisible()
    await done(page)
    await page.getByRole('button', { name: 'Herstel', exact: true }).click()
    await expect(page.getByText('Alle hashes komen overeen met wat gepubliceerd is.')).toBeVisible()
  })

  test('§4 proof-of-work: minen en daarna blok 2 herschrijven', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/4')
    await page.getByRole('radio', { name: /^8 bits/ }).click()
    await page.getByRole('button', { name: /Start mining/ }).click()
    await expect(page.getByText(/Gevonden na/)).toBeVisible({ timeout: 15_000 })

    await page.getByLabel('Inhoud van blok 2').fill('Blok 2 · Bob → Mallory 0,1')
    await expect(page.getByText('nonce past niet').or(page.getByText('verwijst naar oude hash')).first()).toBeVisible()
    await page.getByRole('button', { name: /Herschrijf vanaf blok 2/ }).click()
    await expect(page.getByText(/De keten is weer geldig/)).toBeVisible({ timeout: 20_000 })
    await done(page)
  })

  test('voortgang van de secties blijft bewaard na herladen', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/3')
    await page.getByLabel('Inhoud van tijdstempel 0').fill('Alice → Bob 30 BTC')
    await done(page)
    await page.reload()
    await done(page)
  })
})
