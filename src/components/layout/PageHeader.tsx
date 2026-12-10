import type { ReactNode } from 'react'

interface PageHeaderProps {
  // eyebrow: string
  title: string
  text: string
  action?: ReactNode
}

export function PageHeader({ title, text, action }: PageHeaderProps) {
  return (
    <div className="page-heading">
      <div>
        {/* <p className="eyebrow">{eyebrow}</p> */}
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {action}
    </div>
  )
}
