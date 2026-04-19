import { cn } from '../../lib/cn'

export function Card({ className = '', children }) {
  return (
    <section
      className={cn(
        'rounded-xl-custom border border-charcoal/7 bg-white shadow-soft',
        className,
      )}
    >
      {children}
    </section>
  )
}

export function CardHeader({ eyebrow, title, description, className = '' }) {
  return (
    <div className={cn('p-8 md:p-10', className)}>
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-primary">
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-charcoal md:text-3xl">
          {title}
        </h2>
      ) : null}
      {description ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal/62">
          {description}
        </p>
      ) : null}
    </div>
  )
}

export function CardBody({ className = '', children }) {
  return <div className={cn('px-8 pb-8 md:px-10 md:pb-10', className)}>{children}</div>
}
