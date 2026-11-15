import { useRef, type RefObject } from 'react'
import { useCanvasLoop } from '@/hooks/useCanvasLoop'
import { cn } from '@/utils/cn'

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  z: number // diepte 0.3–1, voor parallax en helderheid
  hub: boolean
  pulse: number
}

interface Packet {
  a: number
  b: number
  t: number
  v: number
}

interface Stream {
  y: number
  x: number
  v: number
  text: string
  alpha: number
}

const HEX = '0123456789abcdef'
const randHex = (n: number) => Array.from({ length: n }, () => HEX[(Math.random() * 16) | 0]).join('')

interface NodeNetworkProps {
  animate: boolean
  /** Snelheidsfactor (1 = rust). Ref, zodat het zonder re-render kan versnellen. */
  speed?: RefObject<number>
  /** Muispositie -1..1, voor subtiele parallax */
  pointer?: RefObject<{ x: number; y: number }>
  className?: string
}

/**
 * Achtergrondnetwerk: zwevende nodes, verbindingen op afstand,
 * oranje datapakketjes die over de verbindingen reizen en trage hex-datastromen.
 * Alles op één canvas om ook met veel beweging een stabiele framerate te houden.
 */
export function NodeNetwork({ animate, speed, pointer, className }: NodeNetworkProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<{ nodes: Node[]; packets: Packet[]; streams: Stream[]; linkDist: number; spawn: number }>({
    nodes: [],
    packets: [],
    streams: [],
    linkDist: 150,
    spawn: 0,
  })
  const parallax = useRef({ x: 0, y: 0 })

  useCanvasLoop(canvas, {
    animate,
    speed,
    onResize: (w, h) => {
      const s = scene.current
      const count = Math.round(Math.min(130, Math.max(40, (w * h) / 15000)))
      s.linkDist = Math.max(110, Math.min(170, Math.sqrt((w * h) / count) * 1.35))
      s.nodes = Array.from({ length: count }, () => {
        const z = 0.3 + Math.random() * 0.7
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 9 * z,
          vy: (Math.random() - 0.5) * 9 * z,
          r: 0.8 + z * 1.4,
          z,
          hub: Math.random() < 0.07,
          pulse: Math.random() * Math.PI * 2,
        }
      })
      s.packets = []
      s.streams = Array.from({ length: Math.max(4, Math.round(h / 130)) }, () => ({
        y: Math.random() * h,
        x: Math.random() * w,
        v: 6 + Math.random() * 14,
        text: randHex(48 + ((Math.random() * 40) | 0)),
        alpha: 0.05 + Math.random() * 0.07,
      }))
      // statisch frame: alvast pakketjes neerzetten zodat het netwerk "aan" oogt
      if (!animate) {
        const ld2 = s.linkDist * s.linkDist
        for (let i = 0; i < count && s.packets.length < 16; i++) {
          for (let j = i + 1; j < count; j++) {
            const dx = s.nodes[i].x - s.nodes[j].x
            const dy = s.nodes[i].y - s.nodes[j].y
            if (dx * dx + dy * dy < ld2 * 0.5 && Math.random() < 0.25) {
              s.packets.push({ a: i, b: j, t: 0.3 + Math.random() * 0.6, v: 0 })
              break
            }
          }
        }
      }
    },
    onFrame: ({ ctx, width: w, height: h, dt, time }) => {
      const s = scene.current
      const { nodes, packets, streams, linkDist } = s
      const sp = speed?.current ?? 1

      // parallax volgt muis traag
      const target = pointer?.current ?? { x: 0, y: 0 }
      parallax.current.x += (target.x - parallax.current.x) * 0.04
      parallax.current.y += (target.y - parallax.current.y) * 0.04
      const px = parallax.current.x * 18
      const py = parallax.current.y * 12

      // --- datastromen (hex) ---
      ctx.font = '10px "JetBrains Mono Variable", ui-monospace, monospace'
      ctx.textBaseline = 'middle'
      for (const st of streams) {
        st.x -= st.v * dt
        const tw = st.text.length * 6.1
        if (st.x < -tw) {
          st.x = w + Math.random() * 200
          st.y = Math.random() * h
          st.text = randHex(48 + ((Math.random() * 40) | 0))
        }
        ctx.fillStyle = `rgba(160,160,160,${st.alpha})`
        ctx.fillText(st.text, st.x + px * 0.3, st.y + py * 0.3)
      }

      // --- nodes bewegen ---
      for (const n of nodes) {
        n.x += n.vx * dt
        n.y += n.vy * dt
        if (n.x < -20) n.x = w + 20
        if (n.x > w + 20) n.x = -20
        if (n.y < -20) n.y = h + 20
        if (n.y > h + 20) n.y = -20
        n.pulse += dt * 2
      }

      const pos = (n: Node) => [n.x + px * n.z, n.y + py * n.z] as const

      // --- verbindingen ---
      ctx.lineWidth = 1
      const ld2 = linkDist * linkDist
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        const [ax, ay] = pos(a)
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d2 = dx * dx + dy * dy
          if (d2 > ld2) continue
          const [bx, by] = pos(b)
          const k = 1 - Math.sqrt(d2) / linkDist
          const depth = (a.z + b.z) / 2
          ctx.strokeStyle = `rgba(255,255,255,${0.07 * k * depth + 0.012})`
          ctx.beginPath()
          ctx.moveTo(ax, ay)
          ctx.lineTo(bx, by)
          ctx.stroke()

          // nieuwe pakketjes over bestaande verbindingen
          if (animate && Math.random() < 0.0009 * sp * k && packets.length < 70) {
            packets.push(Math.random() < 0.5 ? { a: i, b: j, t: 0, v: 0.35 + Math.random() * 0.5 } : { a: j, b: i, t: 0, v: 0.35 + Math.random() * 0.5 })
          }
        }
      }

      // --- pakketjes (oranje lichtpunten met staart) ---
      for (let p = packets.length - 1; p >= 0; p--) {
        const pk = packets[p]
        const A = nodes[pk.a]
        const B = nodes[pk.b]
        pk.t += pk.v * dt
        if (!A || !B || pk.t >= 1) {
          if (B && pk.t >= 1) B.pulse = 0 // aankomst laat node oplichten
          packets.splice(p, 1)
          continue
        }
        const [ax, ay] = pos(A)
        const [bx, by] = pos(B)
        const x = ax + (bx - ax) * pk.t
        const y = ay + (by - ay) * pk.t
        const tt = Math.max(0, pk.t - 0.18)
        const tx = ax + (bx - ax) * tt
        const ty = ay + (by - ay) * tt
        const grad = ctx.createLinearGradient(tx, ty, x, y)
        grad.addColorStop(0, 'rgba(247,147,26,0)')
        grad.addColorStop(1, 'rgba(247,147,26,0.75)')
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(x, y)
        ctx.stroke()
        ctx.fillStyle = '#F7931A'
        ctx.shadowColor = 'rgba(247,147,26,0.9)'
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(x, y, 1.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      // --- nodes tekenen ---
      for (const n of nodes) {
        const [x, y] = pos(n)
        const glow = Math.max(0, 1 - n.pulse / 2.2) // kort oplichten na aankomst pakket
        if (n.hub) {
          ctx.fillStyle = `rgba(247,147,26,${0.55 + 0.35 * Math.sin(time * 1.4 + n.pulse * 0.1) * 0.5 + glow * 0.4})`
          ctx.shadowColor = 'rgba(247,147,26,0.8)'
          ctx.shadowBlur = 10
          ctx.beginPath()
          ctx.arc(x, y, n.r + 0.8, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
          ctx.strokeStyle = 'rgba(247,147,26,0.18)'
          ctx.beginPath()
          ctx.arc(x, y, n.r + 5 + glow * 6, 0, Math.PI * 2)
          ctx.stroke()
        } else {
          ctx.fillStyle = glow > 0 ? `rgba(247,147,26,${0.3 + glow * 0.7})` : `rgba(255,255,255,${0.18 + n.z * 0.32})`
          ctx.beginPath()
          ctx.arc(x, y, n.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    },
  })

  return <canvas ref={canvas} aria-hidden className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} />
}
