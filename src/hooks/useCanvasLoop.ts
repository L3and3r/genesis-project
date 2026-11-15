import { useEffect, useRef, type RefObject } from 'react'

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  /** Seconden sinds vorige frame (geklemd), al vermenigvuldigd met de snelheid */
  dt: number
  time: number
}

interface Options {
  /** Wordt bij (her)schalen aangeroepen; ideaal om scène op te bouwen */
  onResize: (width: number, height: number) => void
  onFrame: (f: CanvasFrame) => void
  /** false = één statisch frame tekenen (reduced motion) */
  animate: boolean
  speed?: RefObject<number>
}

/**
 * Gedeelde canvas-lus: DPR-correct, ResizeObserver, requestAnimationFrame.
 * RAF pauzeert vanzelf in een verborgen tabblad.
 */
export function useCanvasLoop(canvas: RefObject<HTMLCanvasElement | null>, opts: Options) {
  const optsRef = useRef(opts)
  optsRef.current = opts

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')
    if (!ctx) return

    let w = 0
    let h = 0
    let raf = 0
    let last = performance.now()
    let time = 0

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h)
      optsRef.current.onFrame({ ctx, width: w, height: h, dt, time })
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = el.getBoundingClientRect()
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      optsRef.current.onResize(w, h)
      if (!optsRef.current.animate) draw(0)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    const loop = (now: number) => {
      const raw = Math.min((now - last) / 1000, 1 / 20)
      last = now
      const dt = raw * (optsRef.current.speed?.current ?? 1)
      time += dt
      draw(dt)
      raf = requestAnimationFrame(loop)
    }

    if (opts.animate) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
    // animate bepaalt of er een lus loopt; bij wissel opnieuw opzetten
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, opts.animate])
}
