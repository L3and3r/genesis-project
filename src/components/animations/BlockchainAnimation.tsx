import { useRef, type RefObject } from 'react'
import { useCanvasLoop } from '@/hooks/useCanvasLoop'
import { cn } from '@/utils/cn'

interface Block {
  lines: string[]
  /** 0..1 voor het block dat nog "gevonden" wordt; 1 = in de keten */
  progress: number
  flash: number
}

const HEX = '0123456789abcdef'
const randHex = (n: number) => Array.from({ length: n }, () => HEX[(Math.random() * 16) | 0]).join('')
const newBlock = (progress = 1): Block => ({
  lines: Array.from({ length: 6 }, (_, i) => randHex(i === 0 ? 8 : 16 + ((Math.random() * 10) | 0))),
  progress,
  flash: 0,
})

interface BlockchainAnimationProps {
  animate: boolean
  speed?: RefObject<number>
  pointer?: RefObject<{ x: number; y: number }>
  /** Seconden per nieuw block bij snelheid 1 (abstract, geen echte blocktijd) */
  blockInterval?: number
  className?: string
}

/**
 * Grote, abstracte blockchain op de achtergrond. Het voorste block wordt
 * "gevonden": de rand wordt rondom getekend, daarna licht de verbinding met
 * het vorige block op en schuift de keten door. Bewust zonder getallen:
 * dit is sfeer, geen data.
 */
export function BlockchainAnimation({ animate, speed, pointer, blockInterval = 6, className }: BlockchainAnimationProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const st = useRef({ blocks: [] as Block[], offset: 0, size: 160, gap: 70, frontX: 0, px: 0 })

  useCanvasLoop(canvas, {
    animate,
    speed,
    onResize: (w, h) => {
      const s = st.current
      s.size = Math.max(96, Math.min(210, Math.min(w * 0.17, h * 0.24)))
      s.gap = s.size * 0.42
      s.frontX = w * (w < 640 ? 0.62 : 0.74)
      const step = s.size + s.gap
      const behind = Math.ceil(s.frontX / step) + 1
      s.blocks = Array.from({ length: behind }, () => newBlock(1))
      s.blocks.push(newBlock(animate ? 0 : 0.62))
      s.offset = 0
    },
    onFrame: ({ ctx, width: w, height: h, dt, time }) => {
      const s = st.current
      const { size, gap } = s
      const step = size + gap
      const front = s.blocks[s.blocks.length - 1]

      // voortgang voorste block; keten schuift gelijkmatig zodat de voorkant stil lijkt te staan
      front.progress = Math.min(1, front.progress + dt / blockInterval)
      s.offset += (step / blockInterval) * dt
      if (front.progress >= 1 && s.offset >= step) {
        s.offset -= step
        s.blocks[s.blocks.length - 1].flash = 1
        s.blocks.push(newBlock(0))
        if (s.blocks.length > 40) s.blocks.shift()
      }

      const target = pointer?.current?.x ?? 0
      s.px += (target * 10 - s.px) * 0.03

      const cy = h * 0.5 - size / 2
      const n = s.blocks.length
      ctx.font = `${Math.round(size * 0.062)}px "JetBrains Mono Variable", ui-monospace, monospace`
      ctx.textBaseline = 'top'

      for (let i = 0; i < n; i++) {
        const b = s.blocks[i]
        const x = s.frontX - (n - 1 - i) * step - s.offset + step + s.px
        if (x > w + size || x < -size - gap) continue
        b.flash = Math.max(0, b.flash - dt * 0.7)

        // verbinding naar vorig block
        if (i > 0) {
          const lx = x - gap
          const ly = cy + size / 2
          ctx.strokeStyle = b.flash > 0 ? `rgba(247,147,26,${0.15 + b.flash * 0.65})` : 'rgba(255,255,255,0.07)'
          ctx.lineWidth = b.flash > 0 ? 1.5 : 1
          ctx.beginPath()
          ctx.moveTo(lx, ly)
          ctx.lineTo(x, ly)
          ctx.stroke()
          // klein "prev hash"-knooppunt
          ctx.fillStyle = b.flash > 0 ? `rgba(247,147,26,${0.3 + b.flash * 0.7})` : 'rgba(255,255,255,0.12)'
          ctx.fillRect(lx + gap / 2 - 2, ly - 2, 4, 4)
        }

        const isFront = i === n - 1 && b.progress < 1
        // vulling
        ctx.fillStyle = isFront ? 'rgba(247,147,26,0.025)' : b.flash > 0 ? `rgba(247,147,26,${0.05 * b.flash})` : 'rgba(24,24,24,0.35)'
        ctx.fillRect(x, cy, size, size)

        // hex-inhoud
        const pad = size * 0.11
        const lh = size * 0.12
        b.lines.forEach((line, li) => {
          const a = isFront ? 0.05 + 0.12 * (li / b.lines.length < b.progress ? 1 : 0) : 0.07
          ctx.fillStyle = li === 0 ? `rgba(247,147,26,${a + 0.04})` : `rgba(255,255,255,${a})`
          ctx.fillText(line, x + pad, cy + pad + li * lh, size - pad * 2)
        })

        // rand
        if (isFront) {
          ctx.strokeStyle = 'rgba(255,255,255,0.05)'
          ctx.lineWidth = 1
          ctx.strokeRect(x + 0.5, cy + 0.5, size - 1, size - 1)
          tracePerimeter(ctx, x + 0.5, cy + 0.5, size - 1, b.progress)
          // scanlijn: "zoekt" naar een geldig block
          const scan = cy + ((time * 0.6) % 1) * size
          ctx.fillStyle = 'rgba(247,147,26,0.08)'
          ctx.fillRect(x, scan, size, 1)
        } else {
          ctx.strokeStyle = b.flash > 0 ? `rgba(247,147,26,${0.2 + b.flash * 0.6})` : 'rgba(255,255,255,0.085)'
          ctx.lineWidth = 1
          ctx.strokeRect(x + 0.5, cy + 0.5, size - 1, size - 1)
        }
      }
    },
  })

  return <canvas ref={canvas} aria-hidden className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} />
}

/** Tekent de rand van een vierkant met de klok mee, tot `p` (0..1). */
function tracePerimeter(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, p: number) {
  const total = s * 4
  let left = total * p
  const pts: Array<[number, number]> = [
    [x + s, y],
    [x + s, y + s],
    [x, y + s],
    [x, y],
  ]
  ctx.strokeStyle = 'rgba(247,147,26,0.7)'
  ctx.lineWidth = 1.5
  ctx.shadowColor = 'rgba(247,147,26,0.6)'
  ctx.shadowBlur = 6
  ctx.beginPath()
  ctx.moveTo(x, y)
  let cx = x
  let cy = y
  for (const [nx, ny] of pts) {
    const seg = Math.hypot(nx - cx, ny - cy)
    if (left >= seg) {
      ctx.lineTo(nx, ny)
      left -= seg
      cx = nx
      cy = ny
    } else {
      const k = left / seg
      ctx.lineTo(cx + (nx - cx) * k, cy + (ny - cy) * k)
      break
    }
  }
  ctx.stroke()
  ctx.shadowBlur = 0
}
