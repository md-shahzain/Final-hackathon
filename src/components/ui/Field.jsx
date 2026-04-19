import { cn } from '../../lib/cn'

function labelClass(compact) {
  return compact
    ? 'text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/55'
    : 'text-xs font-medium text-charcoal/80'
}

function inputBase(hasError) {
  return cn(
    'mt-2 w-full rounded-2xl border bg-white px-4 text-sm outline-none transition ring-teal-primary/25 focus:ring-2',
    hasError
      ? 'border-red-200 focus:border-red-300'
      : 'border-charcoal/10 focus:border-teal-primary/30',
  )
}

export function Field({ label, error, className = '', compact = false, children }) {
  return (
    <label className={cn('block', className)}>
      {label ? <span className={labelClass(compact)}>{label}</span> : null}
      {children}
      {error ? <p className="mt-2 text-xs font-medium text-red-700">{error}</p> : null}
    </label>
  )
}

export function Input({ className = '', error, ...props }) {
  return (
    <input
      {...props}
      className={cn(inputBase(Boolean(error)), 'h-12', className)}
    />
  )
}

export function Select({ className = '', error, children, ...props }) {
  return (
    <select
      {...props}
      className={cn(inputBase(Boolean(error)), 'h-12 appearance-none pr-10', className)}
    >
      {children}
    </select>
  )
}

export function Textarea({ className = '', error, ...props }) {
  return (
    <textarea
      {...props}
      className={cn(inputBase(Boolean(error)), 'min-h-32 py-3 leading-relaxed', className)}
    />
  )
}
