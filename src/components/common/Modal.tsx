import type { ReactNode } from 'react'

/** Centered modal; clicking the dimmed backdrop closes it. */
export function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  return (
    <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) close() }}>
      <div className="modal">{children}</div>
    </div>
  )
}
