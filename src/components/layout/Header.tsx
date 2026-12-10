import { useNavigate } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { headingDate } from '../../utils/date'
import { Icon } from '../common/Icon'

interface HeaderProps {
  mobileNavOpen: boolean
  toggleMobileNav: () => void
}

/** Top bar: jump straight to any client's 360 page. */
export function Header({ mobileNavOpen, toggleMobileNav }: HeaderProps) {
  const { data } = useData()
  const navigate = useNavigate()
  const clients = [...data.clients].sort((a, b) => String(a.name).localeCompare(String(b.name)))

  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={toggleMobileNav} aria-label="Toggle navigation">
        <Icon name={mobileNavOpen ? 'close' : 'menu'} />
      </button>

      <div className="search">
        <Icon name="search" />
        <input
          aria-label="Go to client"
          list="header-clients"
          placeholder="Go to client: type a name or S.No…"
          onChange={e => {
            const hit = clients.find(c => `${String(c.name)} · S.No ${String(c.sno)}` === e.target.value)
            if (hit) { navigate(`/clients/${hit.id}`); e.target.value = '' }
          }}
        />
        <datalist id="header-clients">
          {clients.map(c => <option key={c.id} value={`${String(c.name)} · S.No ${String(c.sno)}`} />)}
        </datalist>
      </div>

      <div className="top-actions">
        <span className="topbar-date"><Icon name="calendar" size={15} /> {headingDate()}</span>
      </div>
    </header>
  )
}
