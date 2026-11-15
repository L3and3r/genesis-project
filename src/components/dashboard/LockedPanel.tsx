import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Eyebrow } from '@/components/ui'
import { chapterById } from '@/data/chapters/chapters'
import { FEATURES, type FeatureId } from '@/data/dashboard/features'
import { cn } from '@/utils/cn'

/**
 * Nog niet ontgrendeld onderdeel. Rustig en gedimd, met een vraag
 * die nieuwsgierig maakt en het hoofdstuk waar het antwoord zit.
 */
export function LockedPanel({ feature, title, className }: { feature: FeatureId; title: string; className?: string }) {
  const def = FEATURES[feature]
  const chapter = def.unlockAfter ? chapterById(def.unlockAfter) : undefined
  return (
    <div
      className={cn(
        'relative flex h-full min-h-[220px] flex-col justify-between border border-dashed border-line bg-bg/60 p-5',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <Eyebrow>{title}</Eyebrow>
        <Lock size={13} className="text-fg-3" />
      </div>
      <p className="my-6 max-w-sm text-[17px] leading-snug tracking-[-0.01em] text-fg-2">{def.teaser}</p>
      {chapter && (
        <Link
          to={`/chapter/${chapter.id}`}
          className="group inline-flex items-center gap-2 self-start font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3 transition-colors hover:text-btc"
        >
          Ontgrendel in hoofdstuk <span className="text-fg-2 group-hover:text-btc">{chapter.id} · {chapter.title}</span>
        </Link>
      )}
    </div>
  )
}
