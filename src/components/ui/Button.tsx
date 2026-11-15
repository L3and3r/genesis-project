import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'quiet'
  size?: 'md' | 'lg'
  icon?: ReactNode
}

/**
 * Primaire actie: tekst tussen haken, oranje vlak dat bij hover vanuit links invult.
 * Ghost: lijn, voor secundaire acties. Quiet: alleen tekst.
 */
export function Button({ variant = 'primary', size = 'md', icon, className, children, ...rest }: ButtonProps) {
  const sizing = size === 'lg' ? 'h-14 px-8 text-[13px]' : 'h-10 px-5 text-[11.5px]'

  if (variant === 'primary') {
    return (
      <button
        className={cn(
          'group relative inline-flex items-center justify-center gap-3 overflow-hidden whitespace-nowrap border border-btc font-mono font-semibold uppercase tracking-[0.14em] sm:tracking-[0.22em] text-btc transition-colors duration-300 hover:text-black disabled:pointer-events-none disabled:opacity-40',
          sizing,
          className,
        )}
        {...rest}
      >
        <span
          aria-hidden
          className="absolute inset-0 origin-left scale-x-0 bg-btc transition-transform duration-500 ease-[var(--ease-hud)] group-hover:scale-x-100"
        />
        <span className="relative opacity-60">[</span>
        <span className="relative">{children}</span>
        {icon && <span className="relative">{icon}</span>}
        <span className="relative opacity-60">]</span>
      </button>
    )
  }

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono font-medium uppercase tracking-[0.18em] transition-colors disabled:pointer-events-none disabled:opacity-40',
        variant === 'ghost' && 'border border-line-strong text-fg-2 hover:border-fg-2 hover:text-fg',
        variant === 'quiet' && 'text-fg-2 hover:text-btc',
        sizing,
        className,
      )}
      {...rest}
    >
      {children}
      {icon}
    </button>
  )
}
