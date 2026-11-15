import type { ReactNode } from 'react'
import { SideNavigation } from './SideNavigation'
import { TopNavigation } from './TopNavigation'

/** Schil van de "game"-schermen: bovenbalk, linker navigatie, inhoud. */
export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg">
      <TopNavigation />
      <div className="flex min-h-0 flex-1">
        <SideNavigation />
        {children}
      </div>
    </div>
  )
}

/** Scrollbaar inhoudsvlak naast de navigatie. */
export function MainContent({ children }: { children: ReactNode }) {
  return (
    <main className="hud-grid relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden pb-20 md:pb-0">{children}</main>
  )
}
