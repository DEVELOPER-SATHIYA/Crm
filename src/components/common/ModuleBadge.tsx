import type { ReactNode } from 'react'
import type { Tone } from '../../types/crm.types'

export function ModuleBadge({ children, tone = 'blue' }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`module-badge ${tone}`}>
      <i />
      {children}
    </span>
  )
}
