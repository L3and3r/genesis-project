import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/** De echte hash van het genesis block, als "handtekening" onder een bericht (decoratief). */
const GENESIS_HASH = '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f'

/**
 * Een bericht in PGP-stijl, zoals op de cypherpunks-mailinglijst.
 * De "handtekening" is de echte genesis-hash; het is vormgeving, geen echte PGP-handtekening.
 */
export function PgpBlock({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('w-full max-w-3xl font-mono text-left text-[11px] leading-relaxed text-fg-3 sm:text-[12px]', className)}>
      <p aria-hidden>-----BEGIN PGP SIGNED MESSAGE-----</p>
      <p aria-hidden>Hash: SHA256</p>
      <div className="py-6 text-center sm:py-8">{children}</div>
      <div aria-hidden>
        <p>-----BEGIN PGP SIGNATURE-----</p>
        <p className="break-all text-fg-3/80">{GENESIS_HASH}</p>
        <p>-----END PGP SIGNATURE-----</p>
      </div>
    </div>
  )
}
