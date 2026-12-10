import type { ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'soft' | 'ghost'

interface ButtonProps {
  children: ReactNode
  variant?: ButtonVariant
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
}

export function Button({ children, variant = 'primary', onClick, className = '', type = 'button' }: ButtonProps) {
  return (
    <button type={type} className={`button button-${variant} ${className}`} onClick={onClick}>
      {children}
    </button>
  )
}
