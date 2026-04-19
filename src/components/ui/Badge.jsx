import { cn } from '../../lib/cn'

const styles = {
  teal: 'bg-teal-primary/10 text-teal-primary ring-teal-primary/18',
  high: 'bg-teal-primary/12 text-teal-primary ring-teal-primary/20',
  medium: 'bg-pink-100 text-pink-700 ring-pink-200/80',
  low: 'bg-emerald-100 text-emerald-800 ring-emerald-200/80',
  neutral: 'bg-charcoal/5 text-charcoal/70 ring-charcoal/10',
}

export function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1',
        styles[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
