import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../../components/common/Icon'
import { Card } from '../../components/common/Card'
import { CallMenu } from '../../components/common/CallMenu'
import { EmptyRow } from '../../components/common/EmptyRow'
import { ModuleBadge } from '../../components/common/ModuleBadge'
import { PageHeader } from '../../components/layout/PageHeader'
import { BarList, DashboardLogo, DashGrid, DashSide, MetricCard, MetricGrid, PendingCount, PendingList } from './DashboardStyles'
import { useData } from '../../context/DataContext'
import { addDays, dateOnly, daysUntil, showDate, todayISO } from '../../utils/date'
import { money, moneyCompact } from '../../utils/format'
import { fdRunning, onboardingState, sipVsOtm } from '../../utils/crm'
import type { Rec } from '../../types/crm.types'
import logo from '../../assets/logo.png'

const DUE_WINDOW = 3

interface Upcoming { date: string; what: string; client: Rec | undefined; detail: string; link: string }

const Metric = ({ label, value, note, icon, tone }: { label: string; value: string; note: string; icon: IconName; tone: string }) => (
  <MetricCard>
    <span className={`metric-icon ${tone}`}><Icon name={icon} /></span>
    <div><span>{label}</span><strong>{value}</strong><p>{note}</p></div>
  </MetricCard>
)

export default function Dashboard() {
  const { data, clientsById, loading } = useData()
  const today = todayISO()

  const stats = useMemo(() => {
    const sum = (rows: Rec[], f: string) => rows.reduce((s, r) => s + (Number(r[f]) || 0), 0)
    const offlineSip = data.offline_sip_ls.filter(r => r.sip_ls === 'SIP' && r.follow_up !== 'Closed')
    const onlineSip = data.online_sip.filter(r => r.follow === 'Active')
    const runningFds = data.fixed_deposits.filter(fdRunning)
    const onboarded = data.clients.filter(c => onboardingState(c).done === onboardingState(c).total).length
    return {
      sipBook: sum(offlineSip, 'sip_amount') + sum(onlineSip, 'sip_amount'),
      sipCount: offlineSip.length + onlineSip.length,
      lumpsum: sum(data.offline_sip_ls, 'ls_amount') + sum(data.online_ls, 'amount'),
      fdBook: sum(runningFds, 'amount'),
      fdCount: runningFds.length,
      premium: sum(data.insurance, 'premium_amt'),
      onboarded,
    }
  }, [data])

  const pending = [
    { label: 'Clients with onboarding steps pending', count: data.clients.filter(c => onboardingState(c).done < onboardingState(c).total).length, link: '/clients' },
    { label: 'BSE mail acceptance / form pending', count: data.bse_list.filter(r => r.mail_accept === 'Pending' || r.bse_form === 'Sent to client').length, link: '/onboarding?tab=bse' },
    { label: 'KYC not validated', count: data.kyc.filter(r => !dateOnly(r.kyc_validated_date)).length, link: '/onboarding?tab=kyc' },
    { label: 'Mandates not approved', count: data.mandates.filter(r => r.status !== 'Approved').length, link: '/onboarding?tab=mandate' },
    { label: 'FD receipts pending', count: data.fixed_deposits.filter(r => r.receipt_status === 'Pending').length, link: '/fixed-deposits' },
    { label: 'Policy documents pending', count: data.insurance.filter(r => r.policy_document !== 'Received').length, link: '/insurance-nps' },
    { label: 'Clients whose SIPs exceed the OTM limit', count: data.clients.filter(c => { const o = sipVsOtm(data, c.id); return o.limit > 0 && o.total > o.limit }).length, link: '/mutual-funds' },
  ]

  const upcoming = useMemo(() => {
    const out: Upcoming[] = []
    // Only what falls due from today through the next DUE_WINDOW days.
    const within = (d: string) => d >= today && d <= addDays(DUE_WINDOW)
    const fdTab: Record<string, string> = { Bajaj: 'bajaj', Shriram: 'shriram', Sundaram: 'sundaram' }
    for (const r of data.fixed_deposits) {
      const d = dateOnly(r.maturity_date)
      if (!dateOnly(r.pre_closed_date) && within(d)) out.push({ date: d, what: 'FD maturity', client: clientsById.get(String(r.client)), detail: `${String(r.fd_name)} · ${money(r.amount)} · No. ${String(r.deposit_no)}`, link: `/fixed-deposits?tab=${fdTab[String(r.issuer)] ?? 'bajaj'}` })
    }
    for (const r of data.insurance) {
      const d = dateOnly(r.period_to)
      if (within(d)) out.push({ date: d, what: 'Insurance renewal', client: clientsById.get(String(r.client)), detail: `${String(r.type)} · ${String(r.policy_number)}`, link: '/insurance-nps' })
    }
    for (const r of data.stp) {
      const d = dateOnly(r.stp_end_date)
      if (r.status === 'Active' && within(d)) out.push({ date: d, what: 'STP ending', client: clientsById.get(String(r.client)), detail: String(r.fund_name), link: '/plans?tab=stp' })
    }
    for (const r of data.swp) {
      const d = dateOnly(r.end_date)
      if (r.status === 'Active' && within(d)) out.push({ date: d, what: 'SWP ending', client: clientsById.get(String(r.client)), detail: String(r.fund_name), link: '/plans?tab=swp' })
    }
    for (const r of data.sip_step_up) {
      const d = dateOnly(r.start_date)
      if (within(d)) out.push({ date: d, what: 'SIP step-up starts', client: clientsById.get(String(r.client)), detail: `${String(r.fund_name)} · +${money(r.sip_topup_amount)}`, link: '/plans?tab=step-up' })
    }
    for (const r of data.offline_sip_ls) {
      const d = dateOnly(r.sip_start_date)
      if (r.sip_ls === 'SIP' && within(d)) out.push({ date: d, what: 'SIP starts', client: clientsById.get(String(r.client)), detail: `${String(r.fund_name)} · ${money(r.sip_amount)}`, link: '/mutual-funds?tab=offline-sip' })
    }
    for (const r of data.online_sip) {
      const d = dateOnly(r.sip_start_date)
      if (within(d)) out.push({ date: d, what: 'SIP starts', client: clientsById.get(String(r.client)), detail: `${String(r.fund_name)} · ${money(r.sip_amount)}`, link: '/mutual-funds?tab=online-sip' })
    }
    return out.sort((a, b) => a.date.localeCompare(b.date))
  }, [data, clientsById, today])

  const tags = useMemo(() => {
    const counts = new Map<string, number>()
    data.clients.forEach(c => counts.set(String(c.tag || 'Untagged'), (counts.get(String(c.tag || 'Untagged')) ?? 0) + 1))
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [data.clients])
  const maxTag = Math.max(1, ...tags.map(t => t[1]))

  if (loading) return <div className="card empty-card">Loading local demo data…</div>

  return (
    <>
      <DashboardLogo src={logo} alt="" />
      <PageHeader title="Dashboard" text={`Totals, pending work and what falls due in the next ${DUE_WINDOW} days (as of ${showDate(today)}).`}
        action={<Link className="button button-primary" to="/clients"><Icon name="users" /> Open Client 360</Link>} />

      <MetricGrid>
        <Metric label="Clients" value={String(data.clients.length)} note={`${stats.onboarded} fully onboarded`} icon="users" tone="navy" />
        <Metric label="Monthly SIP book" value={moneyCompact(stats.sipBook)} note={`${stats.sipCount} running SIPs`} icon="trending" tone="green" />
        <Metric label="Lumpsum invested" value={moneyCompact(stats.lumpsum)} note="Offline LS + Online LS" icon="briefcase" tone="blue" />
        <Metric label="Running FDs" value={moneyCompact(stats.fdBook)} note={`${stats.fdCount} deposits`} icon="file" tone="amber" />
        <Metric label="Insurance premium" value={moneyCompact(stats.premium)} note={`${data.insurance.length} policies`} icon="target" tone="blue" />
      </MetricGrid>

      <DashGrid>
        <Card>
          <div className="card-header"><div><h2>Due in the next {DUE_WINDOW} days</h2><p>FD maturities, renewals, STP/SWP ends, step-ups and SIP starts</p></div></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>In</th><th>What</th><th>Client / Phone</th><th>Details</th><th>Call</th></tr></thead>
              <tbody>
                {upcoming.map((u, i) => (
                  <tr key={i}>
                    <td>{showDate(u.date)}</td>
                    <td><ModuleBadge tone={daysUntil(u.date) <= 1 ? 'red' : 'amber'}>{daysUntil(u.date) === 0 ? 'Today' : `${daysUntil(u.date)} days`}</ModuleBadge></td>
                    <td><Link className="text-link" to={u.link}>{u.what}</Link></td>
                    <td>
                      {u.client && <>
                        <Link className="text-link strong-cell" to={`/clients/${u.client.id}`}>{String(u.client.name)}</Link>
                        {u.client.phone ? <div><a className="text-link" href={`tel:${String(u.client.phone)}`}>{String(u.client.phone)}</a></div> : null}
                      </>}
                    </td>
                    <td className="wrap-cell">{u.detail}</td>
                    <td>
                      {u.client && <CallMenu name={String(u.client.name)} phone={String(u.client.phone ?? '')} />}
                    </td>
                  </tr>
                ))}
                {upcoming.length === 0 && <EmptyRow colSpan={6} text={`Nothing falls due in the next ${DUE_WINDOW} days.`} />}
              </tbody>
            </table>
          </div>
        </Card>

        <DashSide>
          <Card>
            <div className="card-header"><div><h2>Pending work</h2><p>Click a line to open the list</p></div></div>
            <PendingList>
              {pending.map(p => (
                <li key={p.label}>
                  <Link to={p.link}><span>{p.label}</span><PendingCount $has={p.count > 0}>{p.count}</PendingCount><Icon name="arrow" size={14} /></Link>
                </li>
              ))}
            </PendingList>
          </Card>

          <Card>
            <div className="card-header"><div><h2>Clients by tag</h2><p>From the CRM sheet</p></div></div>
            <BarList>
              {tags.map(([tag, n]) => (
                <li key={tag}><span>{tag}</span><div className="progress"><i style={{ width: `${(n / maxTag) * 100}%` }} /></div><b>{n}</b></li>
              ))}
            </BarList>
          </Card>
        </DashSide>
      </DashGrid>
    </>
  )
}
