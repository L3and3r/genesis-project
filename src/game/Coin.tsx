import { cn } from '@/utils/cn'

/** Munt als voorwerp. `ghost` = een kopie die er niet zou mogen zijn. */
export function Coin({ value = '1', ghost, small }: { value?: string; ghost?: boolean; small?: boolean }) {
  return (
    <span
      className={cn(
        'relative inline-flex items-center justify-center rounded-full font-mono font-semibold',
        small ? 'h-9 w-9 text-[11px]' : 'h-12 w-12 text-[13px] lg:h-16 lg:w-16 lg:text-[16px]',
        ghost ? 'border-2 border-dashed border-btc/70 bg-btc/10 text-btc' : 'border-2 border-btc-soft bg-btc text-black shadow-[0_0_24px_rgba(247,147,26,0.35)]',
      )}
    >
      <span aria-hidden className="absolute -top-0.5 right-0 text-[10px]">
        ₿
      </span>
      {value}
    </span>
  )
}
