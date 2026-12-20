import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

const controlBase =
  'w-full rounded-xl border border-forest-900/12 bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 transition focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:bg-stone-50 disabled:text-ink-muted'

const invalidBase = 'border-red-300 focus:border-red-400 focus:ring-red-500/10'

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="flex items-center gap-1 text-[13px] font-medium text-ink">
        {label}
        {required && <span className="text-emerald-600">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({
  className,
  invalid,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input className={cn(controlBase, invalid && invalidBase, className)} {...rest} />
}

export function Select({
  className,
  invalid,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select className={cn(controlBase, 'cursor-pointer pr-8', invalid && invalidBase, className)} {...rest}>
      {children}
    </select>
  )
}

export function Textarea({
  className,
  invalid,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea className={cn(controlBase, 'min-h-[110px] resize-y', invalid && invalidBase, className)} {...rest} />
}
