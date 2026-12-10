import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

/** App shell: sidebar + top bar + the routed service page. */
export function AdminLayout() {
  const [mobileNav, setMobileNav] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar open={mobileNav} onNavigate={() => setMobileNav(false)} />
      <main>
        <Header mobileNavOpen={mobileNav} toggleMobileNav={() => setMobileNav(!mobileNav)} />
        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
