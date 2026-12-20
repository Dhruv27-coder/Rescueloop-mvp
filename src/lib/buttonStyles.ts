import { cn } from './cn'

export type ButtonVariant = 'primary' | 'secondary' | 'lime' | 'ghost' | 'outline' | 'danger' | 'dark-outline'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:opacity-50'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-forest-900 text-white shadow-sm hover:bg-forest-800 active:bg-forest-950',
  secondary: 'border border-forest-900/12 bg-white text-forest-900 shadow-sm hover:border-forest-900/20 hover:bg-forest-50',
  lime: 'bg-lime-bright font-semibold text-forest-950 shadow-sm hover:bg-lime-soft',
  ghost: 'text-ink-soft hover:bg-forest-900/5 hover:text-forest-900',
  outline: 'border border-forest-900/15 text-forest-900 hover:bg-forest-50',
  danger: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
  'dark-outline': 'border border-white/20 text-white hover:bg-white/10',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
}

export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(base, variants[variant], sizes[size], className)
}
