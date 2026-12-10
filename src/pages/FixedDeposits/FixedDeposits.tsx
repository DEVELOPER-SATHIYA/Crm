import { TabbedScreen } from '../../components/crm/TabbedScreen'
import { modules } from '../../data/schema'
import type { Rec } from '../../types/crm.types'
import { countWhere, fdRunning, sumField } from '../../utils/crm'
import { addDays, dateOnly } from '../../utils/date'
import { money } from '../../utils/format'

const fdSummary = (rows: Rec[]) => {
  const running = rows.filter(fdRunning)
  const soon = running.filter(r => dateOnly(r.maturity_date) <= addDays(60)).length
  return <>Running: <strong>{running.length}</strong> · Amount: <strong>{money(sumField(running, 'amount'))}</strong> · Maturing in 60 days: <strong>{soon}</strong> · Receipt pending: <strong>{countWhere(rows, r => r.receipt_status === 'Pending')}</strong></>
}

const issuerTab = (key: string, label: string, issuer: string, fdName: string) => ({
  key, label, def: modules.fixed_deposits, preset: { issuer }, newDefaults: { fd_name: fdName }, summary: fdSummary,
})

/** Screen 5: Bajaj, Shriram and Sundaram fixed deposits. */
export default function FixedDeposits() {
  return (
    <TabbedScreen
      title="Fixed Deposits"
      text="Bajaj, Shriram and Sundaram deposits share one form; each issuer has its own tab."
      tabs={[
        issuerTab('bajaj', 'Bajaj', 'Bajaj', 'Bajaj Finance Ltd'),
        issuerTab('shriram', 'Shriram', 'Shriram', 'Shriram Finance Ltd'),
        issuerTab('sundaram', 'Sundaram', 'Sundaram', 'Sundaram Finance Limited'),
      ]}
    />
  )
}
