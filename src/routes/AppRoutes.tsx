import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../components/layout/AdminLayout'
import { HOME_ROUTE, ROUTES } from '../components/layout/navItems'
import Client360 from '../pages/Client360/Client360'
import Dashboard from '../pages/Dashboard/Dashboard'
import FixedDeposits from '../pages/FixedDeposits/FixedDeposits'
import InsuranceNps from '../pages/InsuranceNps/InsuranceNps'
import MutualFunds from '../pages/MutualFunds/MutualFunds'
import Onboarding from '../pages/Onboarding/Onboarding'
import Plans from '../pages/Plans/Plans'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to={HOME_ROUTE} replace />} />
        <Route path={ROUTES.dashboard} element={<Dashboard />} />
        <Route path={ROUTES.clients} element={<Client360 />} />
        <Route path={`${ROUTES.clients}/:id`} element={<Client360 />} />
        <Route path={ROUTES.mutualFunds} element={<MutualFunds />} />
        <Route path={ROUTES.plans} element={<Plans />} />
        <Route path={ROUTES.fixedDeposits} element={<FixedDeposits />} />
        <Route path={ROUTES.insuranceNps} element={<InsuranceNps />} />
        <Route path={ROUTES.onboarding} element={<Onboarding />} />
        <Route path="*" element={<Navigate to={HOME_ROUTE} replace />} />
      </Route>
    </Routes>
  )
}
