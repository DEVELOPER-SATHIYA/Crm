import type { IconName } from '../common/Icon'

/** Route paths in one place so links and <Route>s never drift apart. */
export const ROUTES = {
  dashboard: '/dashboard',
  clients: '/clients',
  mutualFunds: '/mutual-funds',
  plans: '/plans',
  fixedDeposits: '/fixed-deposits',
  insuranceNps: '/insurance-nps',
  onboarding: '/onboarding',
} as const

/** Landing page for "/". */
export const HOME_ROUTE = ROUTES.dashboard

export interface NavItem {
  path: string
  label: string
  icon: IconName
}

/** The 7 screens of the CRM. */
export const workspaceNav: NavItem[] = [
  { path: ROUTES.dashboard, label: 'Dashboard', icon: 'grid' },
  { path: ROUTES.clients, label: 'Client 360', icon: 'users' },
  { path: ROUTES.mutualFunds, label: 'SIP / LS', icon: 'trending' },
  { path: ROUTES.plans, label: 'STP / SWP / Step Up', icon: 'chart' },
  { path: ROUTES.fixedDeposits, label: 'Fixed Deposits', icon: 'briefcase' },
  { path: ROUTES.insuranceNps, label: 'Insurance / NPS', icon: 'target' },
  { path: ROUTES.onboarding, label: 'Onboarding', icon: 'onboarding' },
]
