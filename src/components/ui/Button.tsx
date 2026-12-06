import type { ReactNode } from 'react'
import { Link } from 'react-router'

type Variant = 'primary' | 'outline' | 'small'

interface ButtonProps {
  children: ReactNode
  variant?: Variant
  className?: string
  to?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  onClick?: () => void
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'bg-blue text-white border-blue min-h-[52px] px-6 gap-7 hover:bg-blue-hover btn-lift',
  outline: 'bg-white text-navy border-line min-h-[52px] px-6 gap-7 hover:border-navy btn-lift',
  small: 'bg-blue text-white border-blue min-h-11 px-[19px] gap-[15px] hover:bg-blue-hover btn-lift',
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  to,
  type = 'button',
  disabled = false,
  onClick,
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center rounded-full border text-sm font-semibold active:translate-y-0 active:shadow-none disabled:opacity-60 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} disabled={disabled} className={classes} onClick={onClick}>
      {children}
    </button>
  )
}
