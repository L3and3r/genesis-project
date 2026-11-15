import { expect, test } from './fixtures'

test.describe('Introductie', () => {
  test('START YOUR JOURNEY toont de tijdlijn en de eerste gebeurtenis', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/intro')
    await expect(page.getByRole('heading', { name: /Bitcoin — The Genesis Project/ })).toBeVisible()
    await page.getByRole('button', { name: /Start your journey/i }).click()
    await expect(page.locator('#first-event')).toHaveText('The Whitepaper')
    await expect(page.getByText('Vanaf hier ben jij Satoshi.')).toBeVisible()
    await page.getByRole('button', { name: /Begin bij het probleem/ }).click()
    await expect(page).toHaveURL(/\/before-bitcoin$/)
  })

  test('Enter start de reis', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/intro')
    await page.waitForTimeout(500)
    await page.keyboard.press('Enter')
    await expect(page.locator('#first-event')).toBeVisible()
  })
})

test.describe('Hoofdstuk 00 · Before Bitcoin', () => {
  test('scenario’s doorlopen voltooit het hoofdstuk en dat blijft bewaard', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/before-bitcoin')

    // A: bank als tussenpersoon
    await page.getByRole('button', { name: 'Stuur €100 naar Bob' }).click()
    await expect(page.getByText('Het werkt — zolang je de bank vertrouwt.')).toBeVisible({ timeout: 8000 })
    await expect(page.locator('table')).toContainText('€100')

    // B: zonder grootboek ontstaat geld uit het niets, met bank wordt de tweede betaling geweigerd
    await page.getByRole('button', { name: /Scenario B/ }).click()
    await page.getByRole('button', { name: 'Stuur €100 naar Bob' }).click()
    await page.getByRole('button', { name: 'Stuur €100 naar Charlie' }).click()
    await expect(page.getByText('€300')).toBeVisible()
    await page.getByRole('radio', { name: 'Met centrale bank' }).click()
    await page.getByRole('button', { name: 'Stuur €100 naar Bob' }).click()
    await page.getByRole('button', { name: 'Stuur €100 naar Charlie' }).click()
    await expect(page.getByText('geweigerd: Alice heeft dit geld al uitgegeven')).toBeVisible()

    // C: het alternatief → voltooid
    await page.getByRole('button', { name: /Scenario C/ }).click()
    await expect(page.getByText('Hoofdstuk 00 voltooid')).toBeVisible()

    // herladen: voortgang is bewaard
    await page.goto('/chapters')
    await expect(page.getByRole('link', { name: /Hoofdstuk 00/ })).toContainText('Voltooid')
    await page.goto('/intro')
    await expect(page.getByRole('button', { name: /Continue journey/ })).toContainText('01')
  })
})

test.describe('Historische tijdlijn', () => {
  test('selecteren, toetsenbord en filter werken', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/timeline')
    await page.getByRole('option', { name: /SegWit/ }).click()
    await expect(page.locator('h2').first()).toHaveText('SegWit activation')
    await expect(page.getByText('481.824')).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('h2').first()).toHaveText('Third Halving')
    await page.getByRole('button', { name: /Economisch/ }).click()
    await expect(page.getByText(/^\d+ \/ 5$/)).toBeVisible()
    await expect(page.getByRole('link', { name: /Verder lezen/ })).toHaveAttribute('href', /^https:\/\//)
  })
})

test.describe('Hoofdstukken', () => {
  test('00 en 01 beschikbaar, de rest vergrendeld; 01 opent level 1', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapters')
    await expect(page.getByRole('link', { name: /Hoofdstuk 00/ })).toContainText('Beschikbaar')
    await expect(page.getByRole('link', { name: /Hoofdstuk 01/ })).toContainText('Beschikbaar')
    await expect(page.locator('[aria-disabled]').filter({ hasText: 'The Genesis Block' })).toContainText('Vergrendeld')

    await page.getByRole('link', { name: /Hoofdstuk 01/ }).click()
    await expect(page.getByRole('heading', { name: 'The Whitepaper' })).toBeVisible()

    // leerniveau wisselt de inhoud
    await page.getByRole('radio', { name: /Deep Dive/ }).click()
    await expect(page.getByText(/twaalf secties/)).toBeVisible()
    await page.getByRole('radio', { name: /Beginner/ }).click()

    // hoofdstuk 01 start in de spelvorm bij level 1
    await page.getByRole('button', { name: /Begin hoofdstuk/ }).click()
    await expect(page).toHaveURL(/\/level\/1$/)
  })

  test('vergrendeld hoofdstuk toont wat er eerst moet', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/05')
    await expect(page.getByText(/Voltooi eerst hoofdstuk 04/)).toBeVisible()
    await expect(page.getByRole('button', { name: /Begin hoofdstuk/ })).toHaveCount(0)
  })
})

test.describe('Whitepaper (hoofdstuk 01)', () => {
  test('inhoudsopgave, citaat met bron, niveaus en vergrendelde §12', async ({ page, consoleErrors }) => {
    void consoleErrors
    await page.goto('/chapter/01/play/2')
    await expect(page.locator('#section-title')).toHaveText('Transactions')
    await expect(page.getByText('“We define an electronic coin as a chain of digital signatures.”')).toBeVisible()
    await expect(page.getByRole('link', { name: /lees de PDF/ })).toHaveAttribute('href', 'https://bitcoin.org/bitcoin.pdf')
    await page.getByRole('radio', { name: /Deep Dive/ }).click()
    await expect(page.getByText(/secp256k1/).first()).toBeVisible()
    // §12 is pas open na 1–11
    await page.goto('/chapter/01/play/12')
    await expect(page.getByTestId('assignment')).toContainText('Vergrendeld')
    // via de inhoudsopgave naar §7
    await page.goto('/chapter/01/play/1')
    await page.getByRole('link', { name: /Sectie 7: Reclaiming Disk Space/ }).click()
    await expect(page.locator('#section-title')).toHaveText('Reclaiming Disk Space')
  })
})
