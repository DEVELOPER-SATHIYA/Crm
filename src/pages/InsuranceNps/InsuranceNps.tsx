import { TabbedScreen } from '../../components/crm/TabbedScreen'
import { modules } from '../../data/schema'
import { countWhere, sumField } from '../../utils/crm'
import { addDays, dateOnly, todayISO } from '../../utils/date'
import { money } from '../../utils/format'

/** Screen 6: insurance policies and NPS forms. */
export default function InsuranceNps() {
  return (
    <TabbedScreen
      title="Insurance · NPS"
      text="Policies with their insured family members, and NPS forms."
      tabs={[
        {
          key: 'insurance', label: 'Insurance', def: modules.insurance,
          summary: rows => <>Policies: <strong>{rows.length}</strong> · Premium: <strong>{money(sumField(rows, 'premium_amt'))}</strong> · Renewals in 30 days: <strong>{countWhere(rows, r => dateOnly(r.period_to) >= todayISO() && dateOnly(r.period_to) <= addDays(30))}</strong></>,
        },
        { key: 'nps', label: 'NPS', def: modules.nps },
      ]}
    />
  )
}
