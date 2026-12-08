import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import { BrowserRouter, HashRouter, MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'

/** Demo-build (gehoste artifact) gebruikt een router zonder URL-paden. */
// 'memory' voor de ingesloten demo, 'hash' voor GitHub Pages (werkt onder elk pad, zonder serverinstellingen)
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter
import { PageTransition } from '@/components/animations/PageTransition'
import { CrtOverlay } from '@/components/effects/CrtOverlay'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'
import { useGameStore } from '@/store/gameStore'
import { BeforeBitcoinPage } from '@/pages/BeforeBitcoinPage'
import { ChapterIntroPage } from '@/pages/ChapterIntroPage'
import { ChaptersPage } from '@/pages/ChaptersPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { ControlRoomPage } from '@/pages/ControlRoomPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { Level1Page } from '@/pages/levels/Level1Page'
import { Level2Page } from '@/pages/levels/Level2Page'
import { Level3Page } from '@/pages/levels/Level3Page'
import { Level4Page } from '@/pages/levels/Level4Page'
import { Level5Page } from '@/pages/levels/Level5Page'
import { Level6Page } from '@/pages/levels/Level6Page'
import { TycoonPage } from '@/pages/chapters/TycoonPage'
import { Era1Page } from '@/pages/eras/Era1Page'
import { OverflowPage } from '@/pages/proef/OverflowPage'
import { OpeningPage } from '@/pages/OpeningPage'
import { TimelinePage } from '@/pages/TimelinePage'
import { WhitepaperPage } from '@/pages/WhitepaperPage'

const PLANNED: Array<{ path: string; title: string; plannedIn: string }> = [
  { path: '/sandbox', title: 'Sandbox', plannedIn: 'fase 7' },
  { path: '/knowledge', title: 'Knowledge Base', plannedIn: 'een latere sprint' },
]

function AnimatedRoutes() {
  const location = useLocation()
  const setCurrentScreen = useGameStore((s) => s.setCurrentScreen)
  // laatst bezochte spelscherm onthouden voor "Ga verder"
  useEffect(() => {
    if (location.pathname !== '/' && location.pathname !== '/design-system') setCurrentScreen(location.pathname)
  }, [location.pathname, setCurrentScreen])
  // nieuwe pagina begint bovenaan (na de uitfade van de vorige)
  useEffect(() => {
    const t = window.setTimeout(() => window.scrollTo(0, 0), 360)
    return () => clearTimeout(t)
  }, [location.pathname])
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname.startsWith('/chapter/01/play') ? '/chapter/01/play' : location.pathname}>
        <Route path="/" element={<PageTransition><OpeningPage /></PageTransition>} />
        {/* oude introductie (sprint 1) is vervangen door de opening */}
        <Route path="/intro" element={<Navigate to="/" replace />} />
        <Route path="/level/1" element={<PageTransition><Level1Page /></PageTransition>} />
        <Route path="/level/2" element={<PageTransition><Level2Page /></PageTransition>} />
        <Route path="/level/3" element={<PageTransition><Level3Page /></PageTransition>} />
        <Route path="/level/4" element={<PageTransition><Level4Page /></PageTransition>} />
        <Route path="/level/5" element={<PageTransition><Level5Page /></PageTransition>} />
        <Route path="/level/6" element={<PageTransition><Level6Page /></PageTransition>} />
        <Route path="/chapter/02/play" element={<PageTransition><TycoonPage /></PageTransition>} />
        <Route path="/chapter/02/verhaal" element={<Navigate to="/chapter/02/play" replace />} />
        <Route path="/before-bitcoin" element={<PageTransition><BeforeBitcoinPage /></PageTransition>} />
        <Route path="/timeline" element={<PageTransition><TimelinePage /></PageTransition>} />
        <Route path="/control-room" element={<PageTransition><ControlRoomPage /></PageTransition>} />
        <Route path="/chapters" element={<PageTransition><ChaptersPage /></PageTransition>} />
        <Route path="/chapter/01/play/:n?" element={<PageTransition><WhitepaperPage /></PageTransition>} />
        <Route path="/chapter/02" element={<Navigate to="/chapter/02/play" replace />} />
        <Route path="/chapter/03/play" element={<PageTransition><Era1Page /></PageTransition>} />
        <Route path="/proef/overflow" element={<OverflowPage />} />
        <Route path="/chapter/03" element={<Navigate to="/chapter/03/play" replace />} />
        <Route path="/chapter/:id" element={<PageTransition><ChapterIntroPage /></PageTransition>} />
        <Route path="/design-system" element={<PageTransition><DesignSystemPage /></PageTransition>} />
        {PLANNED.map((r) => (
          <Route
            key={r.path}
            path={r.path}
            element={<PageTransition><ComingSoonPage title={r.title} plannedIn={r.plannedIn} /></PageTransition>}
          />
        ))}
        <Route path="*" element={<PageTransition><ComingSoonPage title="Pagina niet gevonden" plannedIn="—" /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  const motionAllowed = useMotionAllowed()
  return (
    <MotionConfig reducedMotion={motionAllowed ? 'never' : 'always'}>
      <Router>
        <AnimatedRoutes />
      </Router>
      <CrtOverlay />
    </MotionConfig>
  )
}
