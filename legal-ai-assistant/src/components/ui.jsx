import { AlertCircle, LoaderCircle } from 'lucide-react'

const buttonStyles = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'border border-border bg-surface text-text-primary hover:bg-surface-muted',
  quiet: 'text-text-secondary hover:bg-surface-muted hover:text-text-primary',
  danger: 'bg-rose-700 text-white hover:bg-rose-800',
}

export function Button({ as: Element = 'button', variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <Element
      {...(Element === 'button' ? { type } : {})}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-medium transition-colors duration-150 ease-ui disabled:pointer-events-none disabled:opacity-50 ${buttonStyles[variant] || buttonStyles.primary} ${className}`}
      {...props}
    />
  )
}

export function IconButton({ label, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-10 items-center justify-center rounded-control text-text-secondary transition-colors duration-150 ease-ui hover:bg-surface-muted hover:text-text-primary ${className}`}
      {...props}
    />
  )
}

export function Card({ as: Element = 'section', className = '', ...props }) {
  return <Element className={`rounded-card border border-border bg-surface shadow-card ${className}`} {...props} />
}

const fieldStyles = 'min-h-10 w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100'

export function Input({ className = '', ...props }) {
  return <input className={`${fieldStyles} ${className}`} {...props} />
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`${fieldStyles} min-h-24 resize-y ${className}`} {...props} />
}

const badgeStyles = {
  neutral: 'bg-surface-muted text-text-secondary',
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-emerald-50 text-emerald-800',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-rose-50 text-rose-800',
}

export function Badge({ tone = 'neutral', className = '', ...props }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${badgeStyles[tone] || badgeStyles.neutral} ${className}`} {...props} />
}

export function LoadingState({ label = 'Loading', className = '' }) {
  return (
    <div role="status" className={`flex items-center gap-2 text-sm text-text-secondary ${className}`}>
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({ title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 px-6 py-12 text-center ${className}`}>
      <h2 className="text-base font-semibold text-text-primary">{title}</h2>
      {description ? <p className="max-w-md text-sm leading-6 text-text-secondary">{description}</p> : null}
      {action}
    </div>
  )
}

export function Toast({ title, message, onDismiss, className = '' }) {
  return (
    <div role="status" className={`flex items-start gap-3 rounded-card border border-border bg-surface p-4 shadow-popover ${className}`}>
      <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-600" />
      <div className="min-w-0 flex-1">
        {title ? <p className="text-sm font-semibold text-text-primary">{title}</p> : null}
        {message ? <p className="mt-1 text-sm text-text-secondary">{message}</p> : null}
      </div>
      {onDismiss ? <IconButton label="Dismiss notification" onClick={onDismiss}>×</IconButton> : null}
    </div>
  )
}

export function PageHeader({ title, description, actions, className = '' }) {
  return (
    <header className={`mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between ${className}`}>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  )
}
