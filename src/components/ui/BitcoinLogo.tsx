import { cn } from '@/utils/cn'

/**
 * De ₿ uit het originele Bitcoin-logo: de B met de twee streepjes, gekanteld naar rechts,
 * zonder de cirkel. Het logo is vrijgegeven in het publieke domein (CC0).
 *
 * Uitlijning: de romp van de B loopt in de viewBox van y 15,3 tot 46,0 (30,7 eenheden).
 * De streepjes steken uit: 3,7 eenheden boven en 5,8 onder. Bij een hoogte van 0,965em
 * is de romp even hoog als de hoofdletters (JetBrains Mono en Inter: ±0,73em bij leading 0,82).
 * Met top -0,078em staat het geheel gecentreerd, zodat boven en onder evenveel uitsteekt.
 */
export function BitcoinB({ className }: { className?: string }) {
  return (
    <svg viewBox="15.6 11.6 31.8 40.6" aria-hidden className={cn('shrink-0 fill-current', className)}>
      <path d="M46.11 27.441c.636-4.258-2.606-6.547-7.039-8.074l1.438-5.768-3.512-.875-1.4 5.616c-.922-.23-1.87-.447-2.812-.662l1.41-5.653-3.509-.875-1.439 5.766c-.764-.174-1.514-.346-2.242-.527l.004-.018-4.842-1.209-.934 3.75s2.605.597 2.55.634c1.422.355 1.68 1.296 1.636 2.042l-1.638 6.571c.098.025.225.061.365.117l-.37-.092-2.297 9.205c-.174.432-.615 1.08-1.609.834.035.051-2.552-.637-2.552-.637l-1.743 4.019 4.569 1.139c.85.213 1.683.436 2.502.646l-1.453 5.834 3.507.875 1.439-5.772c.958.26 1.888.5 2.798.726l-1.434 5.745 3.511.875 1.453-5.823c5.987 1.133 10.489.676 12.384-4.739 1.527-4.36-.076-6.875-3.226-8.515 2.294-.529 4.022-2.038 4.483-5.155zM38.087 38.69c-1.086 4.36-8.426 2.003-10.806 1.412l1.928-7.729c2.38.594 10.012 1.77 8.878 6.317zm1.086-11.312c-.99 3.966-7.1 1.951-9.082 1.457l1.748-7.01c1.982.494 8.365 1.416 7.334 5.553z" />
    </svg>
  )
}
