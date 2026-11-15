import { useEffect, useRef, useState } from 'react'

const GLYPHS = '#%&@$*+=<>/\\0123456789abcdef'

/** Laat tekst zichtbaar "omkrassen" naar een nieuwe waarde (Mallory die een bericht wijzigt). */
export function ScrambleText({ text, duration = 600 }: { text: string; duration?: number }) {
  const [shown, setShown] = useState(text)
  const prev = useRef(text)
  useEffect(() => {
    if (prev.current === text) return
    const from = prev.current
    prev.current = text
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    if (reduce) {
      raf = requestAnimationFrame(() => setShown(text))
      return () => cancelAnimationFrame(raf)
    }
    const t0 = performance.now()
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / duration)
      const len = Math.max(from.length, text.length)
      let out = ''
      for (let i = 0; i < len; i++) {
        if (i / len < k) out += text[i] ?? ''
        else out += from[i] === text[i] ? (text[i] ?? '') : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      }
      setShown(out)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, duration])
  return <>{shown}</>
}
