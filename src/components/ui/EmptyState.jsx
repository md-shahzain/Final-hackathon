import { cn } from '../../lib/cn'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action = null,
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-[28px] border border-dashed border-charcoal/12 bg-cream/50 px-6 py-14 text-center',
        className,
      )}
    >
      {Icon ? <Icon className="h-10 w-10 text-teal-primary/55" aria-hidden /> : null}
      <p className="mt-4 text-lg font-semibold text-charcoal">{title}</p>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-charcoal/60">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
