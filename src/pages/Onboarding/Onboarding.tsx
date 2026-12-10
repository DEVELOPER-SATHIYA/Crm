import { TabbedScreen } from '../../components/crm/TabbedScreen'
import { modules } from '../../data/schema'
import { countWhere } from '../../utils/crm'
import { dateOnly } from '../../utils/date'

/** Screen 7: KYC, BSE registration and mandates (OTM). */
export default function Onboarding() {
  return (
    <TabbedScreen
      title="KYC · BSE Registration · Mandate (OTM)"
      text="Saving a KYC Sent on, BSE FORM UPLOADED DATE or Mandate DATE also fills that date in the client's record."
      tabs={[
        {
          key: 'kyc', label: 'KYC', def: modules.kyc,
          summary: rows => <>Online: <strong>{countWhere(rows, r => r.online_bse === 'Yes')}</strong> · Offline: <strong>{countWhere(rows, r => r.offline_amc === 'Yes')}</strong> · Not validated: <strong>{countWhere(rows, r => !dateOnly(r.kyc_validated_date))}</strong></>,
        },
        {
          key: 'bse', label: 'BSE Registration', def: modules.bse_list,
          summary: rows => <>Mail acceptance pending: <strong>{countWhere(rows, r => r.mail_accept === 'Pending')}</strong> · Form with client: <strong>{countWhere(rows, r => r.bse_form === 'Sent to client')}</strong></>,
        },
        {
          key: 'mandate', label: 'Mandate (OTM)', def: modules.mandates,
          summary: rows => <>Approved: <strong>{countWhere(rows, r => r.status === 'Approved')}</strong> · Not approved: <strong>{countWhere(rows, r => r.status !== 'Approved')}</strong></>,
        },
      ]}
    />
  )
}
