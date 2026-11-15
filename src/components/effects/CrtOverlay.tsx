import { useMotionAllowed } from '@/hooks/useMotionAllowed'

/**
 * De "monitor" over het hele scherm: scanlines, vignet en (alleen als beweging mag)
 * een langzame rolbalk en lichte flikkering. Puur decoratief, vangt geen klikken.
 */
export function CrtOverlay() {
  const motion = useMotionAllowed()
  return (
    <div aria-hidden className="crt" data-motion={motion ? 'on' : 'off'} data-testid="crt">
      <div className="crt-scanlines" />
      <div className="crt-vignette" />
      <div className="crt-roll" />
    </div>
  )
}
