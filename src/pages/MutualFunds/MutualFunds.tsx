import { TabbedScreen } from '../../components/crm/TabbedScreen'
import { modules } from '../../data/schema'
import { countWhere, sumField } from '../../utils/crm'
import { money } from '../../utils/format'

/** SIP-only fields of the Offline SIP / LS sheet, hidden on the Offline LS tab. */
const SIP_ONLY = ['sip_amount', 'sip_date', 'sip_start_date', 'sip_end_date', 'otm_limit']

/**
 * Screen 3: Offline SIP, Offline LS, Online SIP and Online LS.
 * Offline SIP and Offline LS are both the "Offline SIP / LS" sheet, split by its SIP LS column.
 */
export default function MutualFunds() {
  return (
    <TabbedScreen
      title="Offline SIP · Offline LS · Online SIP · Online LS"
      text="Mutual fund purchases, one tab each. Click a row to edit or delete it."
      tabs={[
        {
          key: 'offline-sip', label: 'Offline SIP', def: modules.offline_sip_ls, preset: { sip_ls: 'SIP' }, hiddenColumns: ['sip_ls', 'ls_amount'],
          summary: rows => <>Running SIPs: <strong>{countWhere(rows, r => r.follow_up !== 'Closed')}</strong> · Monthly SIP: <strong>{money(sumField(rows.filter(r => r.follow_up !== 'Closed'), 'sip_amount'))}</strong></>,
        },
        {
          key: 'offline-ls', label: 'Offline LS', def: modules.offline_sip_ls, preset: { sip_ls: 'LS' }, hiddenColumns: ['sip_ls', ...SIP_ONLY],
          summary: rows => <>Lumpsum invested: <strong>{money(sumField(rows, 'ls_amount'))}</strong></>,
        },
        {
          key: 'online-sip', label: 'Online SIP', def: modules.online_sip,
          summary: rows => <>Active SIPs: <strong>{countWhere(rows, r => r.follow === 'Active')}</strong> · Monthly SIP: <strong>{money(sumField(rows.filter(r => r.follow === 'Active'), 'sip_amount'))}</strong></>,
        },
        {
          key: 'online-ls', label: 'Online LS', def: modules.online_ls,
          summary: rows => <>Lumpsum invested: <strong>{money(sumField(rows, 'amount'))}</strong></>,
        },
      ]}
    />
  )
}
