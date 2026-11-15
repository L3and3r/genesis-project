import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Eyebrow } from '@/components/ui'

interface ComingSoonPageProps {
  title: string
  /** In welke stap/sprint dit scherm gebouwd wordt */
  plannedIn: string
}

/** Eerlijke placeholder voor routes die nog niet gebouwd zijn. */
export function ComingSoonPage({ title, plannedIn }: ComingSoonPageProps) {
  const navigate = useNavigate()
  return (
    <main className="hud-grid flex h-dvh flex-col items-center justify-center px-6 text-center">
      <Eyebrow tone="btc">Coming soon</Eyebrow>
      <h1 className="mt-4 text-3xl font-semibold tracking-[-0.01em] sm:text-4xl">{title}</h1>
      <p className="mt-3 font-mono text-xs text-fg-3">Gepland in {plannedIn}</p>
      <Button variant="ghost" className="mt-10" icon={<ArrowLeft size={14} />} onClick={() => navigate('/')}>
        Terug naar start
      </Button>
    </main>
  )
}
