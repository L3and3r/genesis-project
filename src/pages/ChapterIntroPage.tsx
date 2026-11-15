import { Navigate, useParams } from 'react-router-dom'
import { NodeNetwork } from '@/components/animations/NodeNetwork'
import { ChapterIntroduction } from '@/chapters/shared/ChapterIntroduction'
import { ChapterNavigation } from '@/chapters/shared/ChapterNavigation'
import { chapterById } from '@/data/chapters/chapters'
import { useMotionAllowed } from '@/hooks/useMotionAllowed'

export function ChapterIntroPage() {
  const { id = '' } = useParams()
  const chapter = chapterById(id)
  const motionAllowed = useMotionAllowed()
  if (!chapter) return <Navigate to="/chapters" replace />
  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-bg">
      <div className="pointer-events-none fixed inset-0 opacity-25">
        <NodeNetwork animate={motionAllowed} />
      </div>
      <div className="hud-grid pointer-events-none fixed inset-0" />
      <ChapterNavigation id={chapter.id} />
      {/* key: bij wisselen van hoofdstuk opnieuw animeren */}
      <main className="relative z-10" key={chapter.id}>
        <ChapterIntroduction chapter={chapter} />
      </main>
    </div>
  )
}
