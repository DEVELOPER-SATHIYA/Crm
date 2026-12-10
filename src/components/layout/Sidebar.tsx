import { NavLink } from 'react-router-dom'
import { useData } from '../../context/DataContext'
import { Icon } from '../common/Icon'
import { ServerDot } from './layout.styles'
import { workspaceNav } from './navItems'

interface SidebarProps {
  open: boolean
  onNavigate: () => void
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const { error } = useData()

  return (
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div><strong>FasTrak</strong><small>Investment Services</small></div>
      </div>

      <nav className="nav" style={{ flex: 1 }}>
        <p className="nav-label">CRM</p>
        {workspaceNav.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onNavigate}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}

      </nav>

      <div className="user-card">
        <ServerDot $online={!error} />
        <div><strong>{error ? 'Local demo unavailable' : 'Local demo ready'}</strong><small>Browser storage · demo data</small></div>
      </div>
    </aside>
  )
}
