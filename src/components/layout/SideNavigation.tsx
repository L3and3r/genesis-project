import { BookOpen, FlaskConical, History, LayoutDashboard, Library, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Nog niet gebouwd: zichtbaar, maar niet klikbaar */
  soon?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/control-room', label: 'Overview', icon: LayoutDashboard },
  { to: '/timeline', label: 'Timeline', icon: History },
  { to: '/chapters', label: 'Chapters', icon: BookOpen },
  { to: '/sandbox', label: 'Sandbox', icon: FlaskConical, soon: true },
  { to: '/knowledge', label: 'Knowledge Base', icon: Library, soon: true },
]

/** Linker navigatie (desktop) en onderbalk (mobiel). */
export function SideNavigation() {
  return (
    <>
      <nav
        aria-label="Hoofdnavigatie"
        className="hidden w-[68px] shrink-0 flex-col border-r border-line bg-bg md:flex xl:w-[196px]"
      >
        <ul className="flex flex-col gap-0.5 p-2 pt-4">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <SideLink item={item} />
            </li>
          ))}
        </ul>
        <div className="mt-auto hidden border-t border-line p-4 xl:block">
          <div className="font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.16em] text-fg-3">
            v0.3 · sprint 02
            <br />
            cypherpunks write code
          </div>
        </div>
      </nav>

      <nav
        aria-label="Hoofdnavigatie"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-bg/95 backdrop-blur md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <MobileLink key={item.to} item={item} />
        ))}
      </nav>
    </>
  )
}

function SideLink({ item }: { item: NavItem }) {
  const Icon = item.icon
  if (item.soon) {
    return (
      <span
        title={`${item.label} — coming soon`}
        aria-disabled
        className="flex h-10 cursor-not-allowed items-center justify-center gap-3 px-3 text-fg-3/60 xl:justify-start"
      >
        <Icon size={17} strokeWidth={1.6} />
        <span className="hidden flex-1 text-[13px] xl:inline">{item.label}</span>
        <span className="hidden border border-line px-1 font-mono text-[8.5px] uppercase tracking-[0.12em] xl:inline">
          soon
        </span>
      </span>
    )
  }
  return (
    <NavLink
      to={item.to}
      title={item.label}
      className={({ isActive }) =>
        cn(
          'relative flex h-10 items-center justify-center gap-3 px-3 transition-colors xl:justify-start',
          isActive ? 'bg-bg-2 text-fg' : 'text-fg-2 hover:bg-bg-2/60 hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute inset-y-2 left-0 w-px bg-btc" />}
          <Icon size={17} strokeWidth={1.6} className={isActive ? 'text-btc' : undefined} />
          <span className="hidden text-[13px] xl:inline">{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

function MobileLink({ item }: { item: NavItem }) {
  const Icon = item.icon
  const base = 'flex flex-1 flex-col items-center gap-1 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.1em]'
  if (item.soon)
    return (
      <span aria-disabled className={cn(base, 'text-fg-3/50')}>
        <Icon size={16} strokeWidth={1.6} />
        Soon
      </span>
    )
  return (
    <NavLink to={item.to} className={({ isActive }) => cn(base, isActive ? 'text-btc' : 'text-fg-2')}>
      <Icon size={16} strokeWidth={1.6} />
      {item.label.split(' ')[0]}
    </NavLink>
  )
}
