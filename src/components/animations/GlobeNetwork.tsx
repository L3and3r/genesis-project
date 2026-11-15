import { useEffect, useRef } from 'react'
import { useCanvasLoop } from '@/hooks/useCanvasLoop'
import { cn } from '@/utils/cn'

interface GlobeNetworkProps {
  /** Aantal actieve nodes (oplichtende punten) */
  nodes: number
  /** Verandert bij elk nieuw block: start een verspreidingsgolf */
  pulseKey: number
  animate: boolean
  className?: string
}

type V3 = [number, number, number]

const DOTS = 900
const MAX_NODES = 64
const HOP_TIME = 0.28 // s per sprong in de verspreidingsgolf

/** Fibonacci-bol: gelijkmatig verdeelde punten op een eenheidsbol. */
function fibSphere(n: number): V3[] {
  const pts: V3[] = []
  const phi = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = phi * i
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r])
  }
  return pts
}

/** Deterministische pseudo-random, zodat nodes niet springen tussen renders. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/**
 * Wereldbol van nodes. Elk nieuw block verspreidt zich als golf over de
 * verbindingen: zo ontstaat het beeld van één gedeelde administratie
 * die over de hele wereld wordt bijgehouden.
 */
export function GlobeNetwork({ nodes, pulseKey, animate, className }: GlobeNetworkProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const nodesRef = useRef(nodes)
  nodesRef.current = nodes

  const scene = useRef(
    (() => {
      const dots = fibSphere(DOTS)
      const r = rng(21_000_000)
      // kies node-posities verspreid over de bol
      const picked: number[] = []
      let tries = 0
      while (picked.length < MAX_NODES) {
        const i = Math.floor(r() * DOTS)
        const minD = tries++ > 5000 ? 0 : 0.22 // vangnet tegen eindeloze lus
        if (!picked.includes(i) && picked.every((p) => dist(dots[p], dots[i]) > minD)) picked.push(i)
      }
      return {
        dots,
        nodeIdx: picked,
        rot: 0.6,
        wave: { origin: -1, start: -10, hops: [] as number[] },
        time: 0,
        size: { w: 0, h: 0 },
        edgeCache: { n: -1, edges: [] as Array<[number, number]> },
      }
    })(),
  )

  // verbindingen: elke actieve node met zijn 2 dichtstbijzijnde actieve buren
  const edgesFor = (n: number) => {
    const s = scene.current
    if (s.edgeCache.n === n) return s.edgeCache.edges
    const pts = s.nodeIdx.slice(0, n).map((i) => s.dots[i])
    const edges: Array<[number, number]> = []
    pts.forEach((p, i) => {
      pts
        .map((q, j) => [j, dist(p, q)] as const)
        .filter(([j]) => j !== i)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 2)
        .forEach(([j]) => {
          if (!edges.some(([a, b]) => (a === j && b === i) || (a === i && b === j))) edges.push([i, j])
        })
    })
    s.edgeCache = { n, edges }
    return edges
  }

  // nieuwe golf bij nieuw block: BFS over de verbindingen
  useEffect(() => {
    if (pulseKey === 0) return
    const s = scene.current
    const n = nodesRef.current
    const edges = edgesFor(n)
    const origin = Math.floor(Math.random() * n)
    const hops = Array(n).fill(Infinity)
    hops[origin] = 0
    const q = [origin]
    while (q.length) {
      const cur = q.shift()!
      for (const [a, b] of edges) {
        const nb = a === cur ? b : b === cur ? a : -1
        if (nb >= 0 && hops[nb] === Infinity) {
          hops[nb] = hops[cur] + 1
          q.push(nb)
        }
      }
    }
    s.wave = { origin, start: s.time, hops }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pulseKey])

  useCanvasLoop(canvas, {
    animate,
    onResize: (w, h) => {
      scene.current.size = { w, h }
    },
    onFrame: ({ ctx, width: w, height: h, dt }) => {
      const s = scene.current
      s.time += dt
      s.rot += dt * 0.08
      const R = Math.min(w, h) * 0.44
      const cx = w / 2
      const cy = h / 2
      const tilt = 0.38
      const cosR = Math.cos(s.rot), sinR = Math.sin(s.rot)
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt)

      const project = (p: V3) => {
        const x = p[0] * cosR + p[2] * sinR
        const z0 = -p[0] * sinR + p[2] * cosR
        const y = p[1] * cosT - z0 * sinT
        const z = p[1] * sinT + z0 * cosT
        return { x: cx + x * R, y: cy + y * R, z }
      }

      // atmosfeerrand
      ctx.strokeStyle = 'rgba(255,255,255,0.09)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.stroke()

      // stippen van de bol
      for (const d of s.dots) {
        const p = project(d)
        const a = p.z > 0 ? 0.16 + p.z * 0.4 : 0.05
        ctx.fillStyle = `rgba(160,160,160,${a})`
        ctx.fillRect(p.x - 0.6, p.y - 0.6, 1.3, 1.3)
      }

      const n = Math.min(nodesRef.current, MAX_NODES)
      const pts = s.nodeIdx.slice(0, n).map((i) => s.dots[i])
      const proj = pts.map(project)
      const edges = edgesFor(n)
      const waveT = s.time - s.wave.start
      const reached = (i: number) => (s.wave.hops[i] ?? Infinity) * HOP_TIME <= waveT
      const glowOf = (i: number) => {
        const t = waveT - (s.wave.hops[i] ?? Infinity) * HOP_TIME
        return t >= 0 && t < 1.4 ? 1 - t / 1.4 : 0
      }

      // bogen tussen nodes (licht opgetild boven het oppervlak)
      for (const [a, b] of edges) {
        const A = pts[a], B = pts[b]
        const mid: V3 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]
        const len = Math.hypot(...mid) || 1
        const lift = 1 + dist(A, B) * 0.35
        const M = project([(mid[0] / len) * lift, (mid[1] / len) * lift, (mid[2] / len) * lift])
        const pa = proj[a], pb = proj[b]
        const front = (pa.z + pb.z) / 2
        const active = reached(a) && reached(b) && Math.max(glowOf(a), glowOf(b)) > 0
        ctx.strokeStyle = active
          ? `rgba(247,147,26,${0.25 + Math.max(glowOf(a), glowOf(b)) * 0.6})`
          : `rgba(247,147,26,${front > 0 ? 0.12 + front * 0.12 : 0.04})`
        ctx.lineWidth = active ? 1.4 : 1
        ctx.beginPath()
        ctx.moveTo(pa.x, pa.y)
        ctx.quadraticCurveTo(M.x, M.y, pb.x, pb.y)
        ctx.stroke()
      }

      // nodes
      proj.forEach((p, i) => {
        const g = glowOf(i)
        const front = p.z > 0
        const base = front ? 0.55 + p.z * 0.45 : 0.18
        ctx.fillStyle = `rgba(247,147,26,${Math.min(1, base + g)})`
        if (front) {
          ctx.shadowColor = 'rgba(247,147,26,0.8)'
          ctx.shadowBlur = 6 + g * 10
        }
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4)
        ctx.shadowBlur = 0
        if (g > 0) {
          ctx.strokeStyle = `rgba(247,147,26,${g * 0.7})`
          const r = 4 + (1 - g) * 14
          ctx.strokeRect(p.x - r, p.y - r, r * 2, r * 2)
        }
      })
    },
  })

  return <canvas ref={canvas} aria-hidden className={cn('h-full w-full', className)} />
}
