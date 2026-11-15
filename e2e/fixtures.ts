import { test as base, expect } from '@playwright/test'

/**
 * Gedeelde fixture:
 * - faalt de test bij elke console-error of onafgevangen exceptie (acceptatiecriterium 11);
 * - slaat de rondleiding over, behalve als de test `tour: true` zet.
 */
export const test = base.extend<{ tour: boolean; consoleErrors: string[] }>({
  tour: [false, { option: true }],
  consoleErrors: async ({ page }, provide) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await provide(errors)
    expect(errors, 'console-errors op de pagina').toEqual([])
  },
  page: async ({ page, tour }, provide) => {
    if (!tour) {
      await page.addInitScript(() => {
        try {
          if (!localStorage.getItem('genesis.settings'))
            localStorage.setItem(
              'genesis.settings',
              JSON.stringify({
                state: { soundEnabled: false, animationsEnabled: true, reducedMotion: false, learningLevel: 'beginner', tourSeen: true },
                version: 1,
              }),
            )
        } catch {
          /* opslag geblokkeerd in die test */
        }
      })
    }
    await provide(page)
  },
})

export { expect }
