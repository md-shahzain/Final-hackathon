import { cn } from '../../lib/cn'

export function Skeleton({ className = '' }) {
  return <div className={cn('animate-pulse rounded-xl bg-charcoal/8', className)} />
}
