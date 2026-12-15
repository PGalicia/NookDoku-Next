import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'tertiary'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-md text-sm font-bold leading-normal select-none ' +
  'min-h-11 sm:min-h-10 px-4 transition-[background-color,border-color,color] duration-150 ' +
  'disabled:cursor-not-allowed disabled:bg-surface-soft disabled:text-mute disabled:border-transparent'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-pressed active:bg-primary-active',
  secondary:
    'bg-surface-card text-ink border border-control-border hover:bg-surface-soft active:bg-hairline-soft',
  tertiary: 'bg-transparent text-ink px-3 hover:bg-surface-soft active:bg-hairline-soft',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }

/** DESIGN.md buttons: primary (ultramarine), secondary (outlined white), tertiary (quiet). */
export default function Button({ variant = 'secondary', className = '', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...rest} />
}
