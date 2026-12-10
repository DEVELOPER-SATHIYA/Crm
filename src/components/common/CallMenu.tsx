import { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { Icon } from './Icon'
import { useData } from '../../context/DataContext'

const Trigger = styled.button`
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  color: #fff;
  background: var(--success);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform .15s ease, background .15s ease;

  &:hover { background: #12895a; transform: scale(1.06); }
  &:focus-visible { outline: 2px solid var(--secondary); outline-offset: 2px; }
  &:disabled { background: var(--surface-2); color: var(--muted); box-shadow: none; cursor: not-allowed; transform: none; }
`

/* Fixed position so the menu is not clipped by scrolling table wrappers. */
const Menu = styled.div`
  position: fixed;
  z-index: 1000;
  min-width: 210px;
  padding: 6px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-lg);

  header { padding: 6px 10px 8px; border-bottom: 1px solid var(--border); margin-bottom: 4px; }
  header strong { display: block; color: var(--primary-dark); font-size: 12.5px; }
  header span { color: var(--text-2); font-size: 12px; letter-spacing: .02em; }

  a, button {
    display: flex; align-items: center; gap: 9px; width: 100%;
    padding: 8px 10px; border: 0; border-radius: var(--r-sm);
    background: none; color: var(--text); font: inherit; font-size: 12.5px; text-align: left; text-decoration: none; cursor: pointer;
  }
  a:hover, button:hover { background: var(--surface-2); }
  svg { color: var(--secondary); flex: none; }
`

/** Indian mobile numbers are stored as 10 digits; WhatsApp needs the country code. */
const waNumber = (phone: string) => (phone.length === 10 ? `91${phone}` : phone)

/**
 * Round phone button that opens a small menu: call (tel:, works on phones and PCs with a calling app),
 * WhatsApp, or copy the number. Disabled when the client has no number.
 */
export function CallMenu({ name, phone }: { name: string; phone: string }) {
  const { notify } = useData()
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pos) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return
      if (e instanceof MouseEvent && (menu.current?.contains(e.target as Node) || button.current?.contains(e.target as Node))) return
      setPos(null)
    }
    const shut = () => setPos(null)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    window.addEventListener('scroll', shut, true)
    window.addEventListener('resize', shut)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
      window.removeEventListener('scroll', shut, true)
      window.removeEventListener('resize', shut)
    }
  }, [pos])

  const toggle = () => {
    if (pos) return setPos(null)
    const r = button.current!.getBoundingClientRect()
    const width = 210
    const below = window.innerHeight - r.bottom > 170
    setPos({ top: below ? r.bottom + 6 : r.top - 166, left: Math.max(8, Math.min(r.right - width, window.innerWidth - width - 8)) })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(phone)
      notify('success', `Copied ${phone}`)
    } catch {
      notify('error', `Could not copy. The number is ${phone}`)
    }
    setPos(null)
  }

  if (!phone) {
    return <Trigger type="button" disabled title="No phone number saved" aria-label="No phone number saved"><Icon name="phone" size={15} /></Trigger>
  }

  return (
    <>
      <Trigger ref={button} type="button" onClick={toggle} title={`Call ${name} · ${phone}`} aria-label={`Call ${name}`} aria-haspopup="menu" aria-expanded={!!pos}>
        <Icon name="phone" size={15} />
      </Trigger>
      {pos && (
        <Menu ref={menu} role="menu" style={pos}>
          <header><strong>{name}</strong><span>{phone}</span></header>
          <a role="menuitem" href={`tel:+${waNumber(phone)}`} onClick={() => setPos(null)}><Icon name="phone" size={15} /> Call</a>
          <a role="menuitem" href={`https://wa.me/${waNumber(phone)}`} target="_blank" rel="noreferrer" onClick={() => setPos(null)}><Icon name="message" size={15} /> WhatsApp</a>
          <button role="menuitem" type="button" onClick={copy}><Icon name="copy" size={15} /> Copy number</button>
        </Menu>
      )}
    </>
  )
}
