import { expect, test } from './fixtures'

test.describe('Spelmodus · opening', () => {
  test('de app opent met één zin en één actie; drie tikken tot de titel', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/')
    await expect(page.getByText('Alice heeft één munt.')).toBeVisible()
    await expect(page.getByTestId('crt')).toHaveAttribute('data-motion', 'on')
    await page.getByRole('button', { name: 'Geef de munt aan Bob' }).click()
    await expect(page.getByText(/Maar Alice ook nog/)).toBeVisible()
    await page.getByRole('button', { name: 'Geef de munt aan Charlie' }).click()
    await expect(page.getByText('Drie eigenaren.')).toBeVisible()
    await page.getByRole('button', { name: /Kan het zonder bank/ }).click()
    await expect(page.getByRole('button', { name: /Speel level 1/ })).toBeVisible({ timeout: 8000 })
    await expect(page.getByText('-----BEGIN PGP SIGNED MESSAGE-----')).toBeVisible()
    await expect(page.getByText('Cypherpunks write code.', { exact: false })).toBeVisible()

    // hoofdstuk 00 is voltooid; bij terugkomst staat de titel er meteen
    await page.reload()
    await expect(page.getByRole('button', { name: /Speel level 1/ })).toBeVisible({ timeout: 8000 })
    await page.goto('/chapters')
    await expect(page.getByRole('link', { name: /Hoofdstuk 00/ })).toContainText('Voltooid')
  })

  test('tikken op de munt zelf of slepen werkt ook', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/')
    await page.getByRole('button', { name: 'Munt van Alice' }).click()
    await expect(page.getByText(/Maar Alice ook nog/)).toBeVisible()
    await page.getByRole('button', { name: 'Munt van Alice' }).dragTo(page.locator('[data-drop="charlie"]'))
    await expect(page.getByText('Drie eigenaren.')).toBeVisible()
  })
})

test.describe('Spelmodus · level 1', () => {
  test('Mallory verandert de betaling; het zegel verraadt haar', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/1')
    await page.getByRole('button', { name: 'Verstuur de betaling naar Bob' }).click()
    await expect(page.getByText(/Bob merkt niets/)).toBeVisible({ timeout: 6000 })
    await page.getByRole('button', { name: /Hoe stop je Mallory/ }).click()
    await page.getByRole('button', { name: 'Zet het zegel van Alice op de betaling' }).click()
    await page.getByRole('button', { name: 'Verstuur de betaling naar Bob' }).click()
    await expect(page.getByText(/Betrapt!/)).toBeVisible({ timeout: 6000 })
    await expect(page.getByText('nep! geweigerd')).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText('Je betrapte Mallory.')).toBeVisible()

    await page.goto('/chapter/01/play/2')
    await expect(page.getByTestId('assignment')).toContainText('Afgerond')
  })
})

test.describe('Spelmodus · level 2', () => {
  test('keten bouwen, Mallory knoeit, zelf minen, Mallory verliest de race', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/2')
    for (const p of ['Alice → Bob 3', 'Bob → Carol 1', 'Carol → Dave 1']) await page.getByRole('button', { name: `Zet ${p} in de rij` }).click()
    await expect(page.getByText(/code van het blok ervóór/)).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()

    await page.getByRole('button', { name: 'Laat Mallory haar gang gaan' }).click()
    await expect(page.getByText(/kloppen niet meer/)).toBeVisible()
    await expect(page.getByText(/Te makkelijk/)).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: /Maak het moeilijker/ }).click()

    await page.getByRole('button', { name: 'Zoek een geldige code' }).click()
    await expect(page.getByText(/Dat heet minen/)).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: /Verder/ }).click()

    await page.getByRole('button', { name: 'Laat Mallory haar gang gaan' }).click()
    await expect(page.getByText(/haalt het nooit in/)).toBeVisible({ timeout: 9000 })
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText('Je bouwde een blockchain.')).toBeVisible()

    // terug op de start: volgende stap wordt aangeboden
    await page.goto('/chapter/01/play/4')
    await expect(page.getByTestId('assignment')).toContainText('Afgerond')
  })
})

test.describe('Spelmodus · level 3', () => {
  test('splitsing lost zichzelf op; wachten maakt de betaling zeker', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/3')
    await expect(page.getByText(/tegelijk/)).toBeVisible()
    await page.getByRole('button', { name: 'Zoek het volgende blok' }).click()
    await expect(page.getByText(/Iedereen stapt over/)).toBeVisible()
    await expect(page.getByText('stapt over').first()).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()

    await expect(page.getByText('100%')).toBeVisible() // zonder wachten kan Mallory het altijd proberen
    await page.getByRole('button', { name: 'Wacht een blok' }).click()
    await expect(page.getByText('20%')).toBeVisible() // formule uit de whitepaper, q = 0,1, z = 1
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Wacht een blok' }).click()
    await expect(page.getByText(/Na 4 blokken/)).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText('Niemand hoeft te stemmen.')).toBeVisible()
    await expect(page.getByText('Hoofdstuk 01 voltooid')).toBeVisible()
    await page.goto('/chapters')
    await expect(page.getByRole('link', { name: /The Whitepaper/ }).first()).toContainText('Voltooid')
  })
})

test.describe('Spelmodus · level 4', () => {
  test('beloning, Mallory’s aanbod en de vergelijking', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/4')
    await page.getByRole('button', { name: 'Zoek een blok' }).click()
    await expect(page.getByText(/nieuwe munten/).first()).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText(/Jij mag alles houden/)).toBeVisible()
    await page.getByRole('button', { name: /Mallory helpen/ }).click()
    await expect(page.getByText(/5× minder/)).toBeVisible()
    await expect(page.getByText('2.160 BTC')).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText('Eerlijk loont.')).toBeVisible()
  })
})

test.describe('Spelmodus · level 5', () => {
  test('snoeien, zelf controleren, Mallory’s nepbetaling valt door de mand', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/5')
    await expect(page.getByText('2.000 B')).toBeVisible()
    await page.getByRole('button', { name: 'Snoei het blok' }).click()
    await expect(page.getByText('346 B')).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Controleer' }).click()
    await expect(page.getByText(/Klopt! Zonder het/)).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await page.getByRole('button', { name: 'Controleer' }).click()
    await expect(page.getByText(/Mallory liegt/)).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText('Je reist licht.')).toBeVisible()
  })
})

test.describe('Spelmodus · level 6', () => {
  test('munten samenvoegen met wisselgeld; Mallory ziet een spoor', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/6')
    await page.getByRole('button', { name: 'Munt van 2 BTC' }).click()
    await page.getByRole('button', { name: 'Munt van 5 BTC' }).click()
    await expect(page.getByText(/wisselgeld/).first()).toBeVisible()
    await expect(page.getByLabel('Wisselgeld 1 BTC')).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await page.getByRole('button', { name: 'Jouw naam' }).click()
    await expect(page.getByText(/geen namen/)).toBeVisible()
    await page.getByRole('button', { name: /bij elkaar horen/ }).click()
    await expect(page.getByText(/wel een spoor/)).toBeVisible()
    await page.getByRole('button', { name: /Verder/ }).click()
    await expect(page.getByText('Munten zonder naam.')).toBeVisible()
  })

  test('extra level 6 eindigt met de weg naar hoofdstuk 02', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/level/6')
    await page.getByRole('button', { name: 'Munt van 3 BTC' }).click()
    await page.getByRole('button', { name: 'Munt van 5 BTC' }).click()
    await page.getByRole('button', { name: /Verder/ }).click()
    await page.getByRole('button', { name: /bij elkaar horen/ }).click()
    await page.getByRole('button', { name: /Verder/ }).click()
    await page.getByRole('button', { name: /Hoofdstuk 02/ }).click()
    await expect(page).toHaveURL(/\/chapter\/02\/play$/)
  })
})

test.describe('Hoofdstuk 02 · Genesis Tycoon', () => {
  test('genesis block, Hal betalen, netwerk laten groeien tot de eerste wisselkoers', async ({ page, consoleErrors }) => {
    // speelt negen maanden spel op "zeer snel"; onder volle testbelasting tikt de klok trager
    test.setTimeout(300_000)
    void consoleErrors
    await page.goto('/chapter/02')
    await expect(page).toHaveURL(/\/chapter\/02\/play$/)
    await page.getByRole('button', { name: /Mine het genesis block/ }).click()
    // aha 1: minen = gokken tot de echte genesis-hash verschijnt
    await expect(page.getByText('000000000019d6689c', { exact: false })).toBeVisible({ timeout: 10_000 })
    await page.getByRole('button', { name: /Start het netwerk/ }).click()
    await expect(page.getByRole('img', { name: /Netwerk met 1 computers/ })).toBeVisible()

    // 11 januari 2009: Hal Finney (echt gebeurd)
    await page.getByRole('button', { name: 'Stuur 10 BTC' }).click({ timeout: 20_000 })
    await expect(page.getByRole('img', { name: /Netwerk met 2 computers/ })).toBeVisible()

    // aha 3: met een extra CPU heb jij meer dan de helft en kun je de betaling terugdraaien
    await page.getByRole('button', { name: /Koop een CPU/ }).click()
    await expect(page.getByText(/Wat als/)).toBeVisible({ timeout: 5000 })
    await page.getByRole('button', { name: 'Niet doen' }).click()
    await expect(page.getByText('Je kúnt het wel. Dat is het probleem.')).toBeVisible()
    await page.getByRole('button', { name: 'Verder' }).click()

    // weggeven heeft een wachttijd
    const gift = page.getByRole('button', { name: /Geef 50 BTC weg/ })
    await gift.click()
    await expect(gift).toBeDisabled()
    await expect(gift).toContainText(/nog 3 dagen/)

    await page.getByRole('button', { name: 'Zeer snel' }).click()
    const quiz = page.getByText(/Snelle check · vraag 1/)
    let sawDifficulty = false
    const deadline = Date.now() + 200_000
    while (Date.now() < deadline && !(await quiz.isVisible())) {
      for (const label of [/^\W*Houden\W*$/, /^\W*Verder\W*$/]) {
        const b = page.getByRole('button', { name: label })
        if (!(await b.isVisible())) continue
        // het spel staat stil zolang er een knop is; kijk dus vlak voor het klikken wat er staat
        if (await page.getByText(/Blokken kwamen/).isVisible()) sawDifficulty = true
        await b.click({ timeout: 2000 }).catch(() => {})
      }
      const grown = /\b(1[0-9]|[2-9]\d|\d{3,})\/10\b/.test((await page.getByText(/\/10 computers/).textContent()) ?? '')
      if (!grown && (await gift.isEnabled())) await gift.click({ timeout: 2000 }).catch(() => {})
      await page.waitForTimeout(200)
    }
    expect(sawDifficulty).toBe(true) // aha 2: de eerste difficulty-aanpassing

    // aha 4: drie snelle vragen
    await page.getByRole('button', { name: /Gokken tot de hash/ }).click()
    await expect(page.getByText('Goed!')).toBeVisible()
    await page.getByRole('button', { name: /Volgende vraag/ }).click()
    await page.getByRole('button', { name: /Satoshi besloot het/ }).click()
    await expect(page.getByText(/Het is: meer rekenkracht/)).toBeVisible()
    await page.getByRole('button', { name: /Volgende vraag/ }).click()
    await page.getByRole('button', { name: /betalingen terugdraaien/ }).click()
    await page.getByRole('button', { name: /Bekijk resultaat/ }).click()
    await expect(page.getByText('Snelle check: 2 van 3 goed')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Een netwerk zonder baas.' })).toBeVisible()
    await expect(page.getByText('Hoofdstuk 02 voltooid')).toBeVisible()
  })
})
