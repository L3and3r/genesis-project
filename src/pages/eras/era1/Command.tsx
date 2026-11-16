import { cn } from '@/utils/cn'

/**
 * Een actie als shellcommando: `$ koop gpu`, met een sneltoets en een regel uitleg.
 * Uitgeschakeld = grijs met de reden; gedaan = doorgestreept.
 */
export function Command({
  k,
  label,
  hint,
  disabled,
  done,
  active,
  onClick,
}: {
  k?: string
  label: string
  hint?: string
  disabled?: boolean
  done?: boolean
  active?: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-keyshortcuts={k}
      className={cn(
        'group flex min-h-[3.25rem] items-center gap-3 border px-3 py-2 text-left transition-colors focus-visible:border-btc',
        active ? 'border-btc bg-btc/10' : 'border-line hover:border-btc',
        disabled && 'cursor-not-allowed hover:border-line',
      )}
    >
      {k && (
        <kbd
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-[12px]',
            disabled ? 'border-line text-fg-3' : 'border-fg-3 text-fg group-hover:border-btc group-hover:text-btc',
          )}
        >
          {k}
        </kbd>
      )}
      <span className="min-w-0">
        <span className={cn('block font-mono text-[13px]', disabled ? 'text-fg-3' : 'text-fg', done && 'line-through')}>
          <span className={disabled ? 'text-fg-3' : 'text-btc'}>$ </span>
          {label}
        </span>
        {hint && <span className="block truncate font-mono text-[11px] text-fg-3">{hint}</span>}
      </span>
    </button>
  )
}
