import type { Toast } from '../../context/DataContext'
import { ToastItem, ToastStackRoot } from './common.styles'

/** Bottom-right stack of messages; click one to dismiss it. */
export function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <ToastStackRoot role="status" aria-live="polite">
      {toasts.map(t => (
        <ToastItem key={t.id} $tone={t.tone} onClick={() => dismiss(t.id)}>{t.text}</ToastItem>
      ))}
    </ToastStackRoot>
  )
}
