import { TabbedScreen } from '../../components/crm/TabbedScreen'
import { modules } from '../../data/schema'
import { countWhere, sumField } from '../../utils/crm'
import { money } from '../../utils/format'

/** Screen 4: STP, SWP and SIP Step Up. */
export default function Plans() {
  return (
    <TabbedScreen
      title="STP · SWP · SIP Step Up"
      text="Systematic transfer, withdrawal and SIP top-up registrations."
      tabs={[
        {
          key: 'stp', label: 'STP', def: modules.stp,
          summary: rows => <>Active: <strong>{countWhere(rows, r => r.status === 'Active')}</strong> · Completed: <strong>{countWhere(rows, r => r.status === 'Completed')}</strong></>,
        },
        {
          key: 'swp', label: 'SWP', def: modules.swp,
          summary: rows => <>Active: <strong>{countWhere(rows, r => r.status === 'Active')}</strong> · Monthly withdrawals: <strong>{money(sumField(rows.filter(r => r.status === 'Active'), 'amount'))}</strong></>,
        },
        {
          key: 'step-up', label: 'SIP Step Up', def: modules.sip_step_up,
          summary: rows => <>Active: <strong>{countWhere(rows, r => r.status === 'Active')}</strong> · Registered: <strong>{countWhere(rows, r => r.status === 'Registered')}</strong></>,
        },
      ]}
    />
  )
}
