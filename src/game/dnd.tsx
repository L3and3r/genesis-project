import { motion } from 'framer-motion'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

/**
 * Slepen als extraatje. De hoofdbediening in het spel is tikken op het doel (TapTarget);
 * wie liever sleept, kan een voorwerp ook naar het doel slepen.
 */
interface Zone {
  accepts: (item: string) => boolean
  onDrop: (item: string) => void
}
interface DnDState {
  dragging: string | null
  hover: string | null
  setDragging: (id: string | null) => void
  setHover: (id: string | null) => void
  register: (id: string, z: Zone) => () => void
  zones: React.RefObject<Map<string, Zone>>
}
const Ctx = createContext<DnDState | null>(null)

export function DnDProvider({ children }: { children: ReactNode }) {
  const [dragging, setDragging] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const zones = useRef(new Map<string, Zone>())
  const register = useCallback((id: string, z: Zone) => {
    zones.current.set(id, z)
    return () => {
      zones.current.delete(id)
    }
  }, [])
  const value = useMemo(() => ({ dragging, hover, setDragging, setHover, register, zones }), [dragging, hover, register])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

const useDnD = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('DnDProvider ontbreekt')
  return c
}

function zoneAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const id = (el as HTMLElement).dataset?.drop
    if (id) return id
  }
  return null
}

const pointOf = (e: MouseEvent | TouchEvent | PointerEvent) => {
  if ('changedTouches' in e && e.changedTouches.length) return e.changedTouches[0]
  if ('touches' in e && e.touches.length) return e.touches[0]
  return e as PointerEvent
}

/** Voorwerp dat je kunt slepen. Tikken erop doet hetzelfde als tikken op het doel (`onTap`). */
export function Draggable({
  id,
  label,
  onTap,
  layoutId,
  children,
  className,
}: {
  id: string
  label: string
  onTap?: () => void
  layoutId?: string
  children: ReactNode
  className?: string
}) {
  const { setDragging, setHover, zones } = useDnD()
  const moved = useRef(false)
  return (
    <motion.button
      type="button"
      layoutId={layoutId}
      aria-label={label}
      drag
      dragSnapToOrigin
      dragElastic={0.9}
      dragMomentum={false}
      whileDrag={{ scale: 1.12, zIndex: 50 }}
      onDragStart={() => {
        moved.current = true
        setDragging(id)
      }}
      onDrag={(e) => {
        const p = pointOf(e)
        setHover(zoneAt(p.clientX, p.clientY))
      }}
      onDragEnd={(e) => {
        const p = pointOf(e)
        const zoneId = zoneAt(p.clientX, p.clientY)
        setHover(null)
        setDragging(null)
        const z = zoneId ? zones.current.get(zoneId) : undefined
        if (z && z.accepts(id)) z.onDrop(id)
        setTimeout(() => (moved.current = false), 0)
      }}
      onClick={() => {
        if (!moved.current) onTap?.()
      }}
      className={cn('relative touch-none select-none cursor-grab outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-btc', className)}
    >
      {children}
    </motion.button>
  )
}

/** Gebied waar een gesleept voorwerp kan landen. */
export function DropZone({
  id,
  accepts,
  onDrop,
  children,
  className,
}: {
  id: string
  accepts: (item: string) => boolean
  onDrop: (item: string) => void
  children: ReactNode
  className?: string
}) {
  const { dragging, hover, register } = useDnD()
  const accRef = useRef(accepts)
  const dropRef = useRef(onDrop)
  useEffect(() => {
    accRef.current = accepts
    dropRef.current = onDrop
  })
  useEffect(() => register(id, { accepts: (i) => accRef.current(i), onDrop: (i) => dropRef.current(i) }), [id, register])
  const over = hover === id && dragging !== null && accepts(dragging)
  return (
    <div data-drop={id} className={cn('relative', over && 'scale-105 transition-transform', className)}>
      {children}
    </div>
  )
}
