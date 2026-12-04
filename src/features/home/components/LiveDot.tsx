import { cn } from '@/shared/lib/utils'

/**
 * The store's signature: a small charger-LED dot that marks live facts only
 * (dispatch times, open fitting slots). Don't use it as decoration.
 */
export function LiveDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn('inline-block size-2 shrink-0 rounded-full bg-signal', className)} />
}
