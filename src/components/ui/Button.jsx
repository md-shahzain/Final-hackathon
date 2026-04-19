import { cn } from '../../lib/cn'

const variants = {
  primary:
    'bg-teal-primary text-white shadow-soft hover:bg-teal-primary/90',
  secondary:
    'border border-charcoal/10 bg-white text-charcoal hover:bg-charcoal/5',
  ghost: 'bg-transparent text-charcoal/75 hover:bg-charcoal/5 hover:text-charcoal',
}

export function Button({
  className = '',
  variant = 'primary',
  loading = false,
  children,
  ...props
}) {
  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className,
      )}
    >
      {loading ? 'Working…' : children}
    </button>
  )
}
