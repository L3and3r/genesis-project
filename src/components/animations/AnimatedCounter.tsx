import { animate, useMotionValue, useMotionValueEvent } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'

interface AnimatedCounterProps {
  value: number
  /** Opmaak van de getoonde waarde; standaard Nederlands geheel getal */
  format?: (n: number) => string
  duration?: number
  className?: string
}

const defaultFormat = (n: number) => Math.round(n).toLocaleString('nl-NL')

/** Telt soepel naar een nieuwe waarde. Met reduced motion: direct de eindwaarde. */
export function AnimatedCounter({ value, format = defaultFormat, duration = 0.9, className }: AnimatedCounterProps) {
  const motionAllowed = useMotionAllowed()
  const mv = useMotionValue(value)
  const [display, setDisplay] = useState(() => format(value))
  const fmt = useRef(format)
  useLayoutEffect(() => {
    fmt.current = format
  })

  useMotionValueEvent(mv, 'change', (v) => setDisplay(fmt.current(v)))

  useEffect(() => {
    if (!motionAllowed) {
      mv.set(value)
      setDisplay(fmt.current(value))
      return
    }
    const controls = animate(mv, value, { duration, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [value, duration, motionAllowed, mv])

  return (
    <span className={className} aria-live="polite">
      {display}
    </span>
  )
}
