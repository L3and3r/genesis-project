import { AppLayout, MainContent } from '@/components/layout/AppLayout'
import { ChapterSelector } from '@/components/navigation/ChapterSelector'
import { Eyebrow } from '@/components/ui'
import { CHAPTERS } from '@/data/chapters/chapters'
import { useGameStore } from '@/store/gameStore'

export function ChaptersPage() {
  const completed = useGameStore((s) => s.completedChapters)
  const pct = Math.round((completed.length / CHAPTERS.length) * 100)
  return (
    <AppLayout>
      <MainContent>
        <div className="mx-auto max-w-[1400px] p-4 sm:p-6 lg:p-8">
          <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow tone="btc">10 hoofdstukken · 2008 — nu</Eyebrow>
              <h1 className="mt-3 text-[clamp(2rem,5vw,3.5rem)] font-semibold uppercase leading-[0.92] tracking-[-0.04em]">
                Chapters
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-fg-2">
                Van het probleem met vertrouwen tot het netwerk van vandaag. Elk hoofdstuk ontgrendelt het volgende — en
                een nieuw stuk van je Control Room.
              </p>
            </div>
            <div className="min-w-[220px]">
              <div className="flex items-baseline justify-between font-mono text-[11px] text-fg-3">
                <span>Voortgang</span>
                <span className="tnum text-fg">
                  {completed.length} / {CHAPTERS.length}
                </span>
              </div>
              <div className="mt-2 h-1 w-full bg-line">
                <div className="h-full bg-btc transition-[width] duration-700" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </header>
          <ChapterSelector />
        </div>
      </MainContent>
    </AppLayout>
  )
}
