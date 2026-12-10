import { Icon } from './Icon'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  className?: string
  /** Show the "⌘ K" keyboard hint on the right. */
  shortcut?: boolean
}

export function SearchBar({ value, onChange, placeholder, ariaLabel, className = '', shortcut = false }: SearchBarProps) {
  return (
    <div className={`search ${className}`}>
      <Icon name="search" />
      <input aria-label={ariaLabel ?? placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
      {shortcut && <kbd>⌘ K</kbd>}
    </div>
  )
}
