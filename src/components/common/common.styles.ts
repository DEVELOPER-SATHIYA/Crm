import styled from 'styled-components'
import type { ToastTone } from '../../context/DataContext'

const toastBorder: Record<ToastTone, string> = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  error: 'var(--danger)',
}

export const ToastStackRoot = styled.div`
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: min(420px, calc(100vw - 40px));
`

export const ToastItem = styled.div<{ $tone: ToastTone }>`
  padding: 12px 15px;
  border-left: 4px solid ${({ $tone }) => toastBorder[$tone]};
  border-radius: var(--r-md);
  background: var(--primary-dark);
  color: white;
  font-size: 12px;
  line-height: 1.45;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  animation: rise .25s ease;
`
