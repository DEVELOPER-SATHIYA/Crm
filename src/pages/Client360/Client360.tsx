import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/common/Button'
import { CallMenu } from '../../components/common/CallMenu'
import { Icon } from '../../components/common/Icon'
import { ModuleBadge } from '../../components/common/ModuleBadge'
import { PageHeader } from '../../components/layout/PageHeader'
import { useData } from '../../context/DataContext'
import { dateOnly, daysUntil, showDate } from '../../utils/date'
import { money } from '../../utils/format'
import { ModuleTable } from '../../components/crm/ModuleTable'
import { fdRunning, onboardingState, recordToValues, sipVsOtm } from '../../utils/crm'
import { RecordForm } from '../../components/crm/RecordForm'
import { clientModule, modules, ONBOARDING_STEPS } from '../../data/schema'
import {
  Attention, Chip, ChipTab, ClientAvatar, ClientTags, Contact, Group, Hero, HeroHead, Identity, Kpi, Kpis, ModuleGroups,
  OnboardingBlock, OnboardingHead, Page, Pager, SectionTitle, Step, StepDot, Stepper, TopNav,
} from './Client360Styles'
import type { CollectionName, Rec, Values } from '../../types/crm.types'

/** Module tabs on a client's page, in menu order. */
type ModuleId = Exclude<CollectionName, 'clients'>
/** SIP-only fields of the Offline SIP / LS sheet, hidden on the Offline LS tab. */
const SIP_ONLY = ['sip_amount', 'sip_date', 'sip_start_date', 'sip_end_date', 'otm_limit']
/** `key` goes in the URL; Offline SIP and Offline LS are both the offline_sip_ls sheet, split by SIP LS. */
interface ClientTab { key: string; id: ModuleId; label: string; preset?: Values; hiddenColumns?: string[] }
const CLIENT_TABS: ClientTab[] = [
  { key: 'offline_sip', id: 'offline_sip_ls', label: 'Offline SIP', preset: { sip_ls: 'SIP' }, hiddenColumns: ['sip_ls', 'ls_amount'] },
  { key: 'offline_ls', id: 'offline_sip_ls', label: 'Offline LS', preset: { sip_ls: 'LS' }, hiddenColumns: ['sip_ls', ...SIP_ONLY] },
  { key: 'online_sip', id: 'online_sip', label: 'Online SIP' },
  { key: 'online_ls', id: 'online_ls', label: 'Online LS' },
  { key: 'stp', id: 'stp', label: 'STP' },
  { key: 'swp', id: 'swp', label: 'SWP' },
  { key: 'sip_step_up', id: 'sip_step_up', label: 'SIP Step Up' },
  { key: 'fixed_deposits', id: 'fixed_deposits', label: 'Fixed Deposits' },
  { key: 'insurance', id: 'insurance', label: 'Insurance' },
  { key: 'nps', id: 'nps', label: 'NPS' },
  { key: 'kyc', id: 'kyc', label: 'KYC' },
  { key: 'bse_list', id: 'bse_list', label: 'BSE Registration' },
  { key: 'mandates', id: 'mandates', label: 'Mandate (OTM)' },
]

const StageBadge = ({ client }: { client: Rec }) => {
  const s = onboardingState(client)
  return <ModuleBadge tone={s.done === s.total ? 'green' : 'amber'}>{s.label} ({s.done}/{s.total})</ModuleBadge>
}

function ClientList() {
  const navigate = useNavigate()
  return (
      <>
        <PageHeader title="Client 360" text="Every client from the CRM sheet. Click a client to see all their records in one place." />
      <ModuleTable
        def={clientModule}
        exportName="CRM - Clients"
        onRowClick={r => navigate(`/clients/${r.id}`)}
        extraColumns={[{ label: 'Onboarding Stage', render: r => <StageBadge client={r} /> }]}
      />
    </>
  )
}

/** Module tabs grouped the same way as the menu screens. */
const TAB_GROUPS: { label: string; keys: string[] }[] = [
  { label: 'Onboarding', keys: ['kyc', 'bse_list', 'mandates'] },
  { label: 'Mutual funds', keys: ['offline_sip', 'offline_ls', 'online_sip', 'online_ls'] },
  { label: 'Systematic plans', keys: ['stp', 'swp', 'sip_step_up'] },
  { label: 'FD, Insurance & NPS', keys: ['fixed_deposits', 'insurance', 'nps'] },
]
const tabByKey = new Map(CLIENT_TABS.map(t => [t.key, t]))

function ClientDetail({ client }: { client: Rec }) {
  const { data, save, remove, notify } = useData()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState(false)

  const mine = useMemo(() => Object.fromEntries(CLIENT_TABS.map(t => [t.id, data[t.id].filter(r => r.client === client.id)])) as Record<ModuleId, Rec[]>, [data, client.id])
  const rowsOf = (t: ClientTab) => mine[t.id].filter(r => Object.entries(t.preset ?? {}).every(([k, v]) => r[k] === v))
  const firstWithData = CLIENT_TABS.find(t => rowsOf(t).length > 0) ?? CLIENT_TABS[0]
  const tab = tabByKey.get(params.get('tab') ?? '') ?? firstWithData
  const total = Object.values(mine).reduce((n, rows) => n + rows.length, 0)

  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
  const sum = (rows: Rec[], f: string) => rows.reduce((s, r) => s + (Number(r[f]) || 0), 0)
  const otm = sipVsOtm(data, client.id)
  const lumpsum = sum(mine.offline_sip_ls, 'ls_amount') + sum(mine.online_ls, 'amount')
  const fds = mine.fixed_deposits.filter(fdRunning)
  const pan = String(mine.kyc[0]?.pan ?? '')
  const phone = String(client.phone || mine.insurance[0]?.ph_no || '')
  const stage = onboardingState(client)

  // Things that need action for this client.
  const attention: { text: string; tab: string }[] = []
  for (const s of ONBOARDING_STEPS) if (!dateOnly(client[s.field])) attention.push({ text: `${s.label} step pending`, tab: '' })
  if (otm.limit > 0 && otm.total > otm.limit) attention.push({ text: `SIPs ${money(otm.total)} exceed OTM limit ${money(otm.limit)}`, tab: 'mandates' })
  mine.kyc.filter(r => !dateOnly(r.kyc_validated_date)).forEach(() => attention.push({ text: 'KYC not validated', tab: 'kyc' }))
  mine.bse_list.filter(r => r.mail_accept === 'Pending' || r.bse_form === 'Sent to client').forEach(() => attention.push({ text: 'BSE mail acceptance / form pending', tab: 'bse_list' }))
  mine.mandates.filter(r => r.status !== 'Approved').forEach(() => attention.push({ text: 'Mandate not approved', tab: 'mandates' }))
  mine.fixed_deposits.filter(r => r.receipt_status === 'Pending').forEach(r => attention.push({ text: `FD receipt pending (No. ${String(r.deposit_no)})`, tab: 'fixed_deposits' }))
  fds.filter(r => daysUntil(dateOnly(r.maturity_date)) <= 30).forEach(r => attention.push({ text: `FD ${String(r.deposit_no)} matures ${showDate(r.maturity_date)}`, tab: 'fixed_deposits' }))
  mine.insurance.filter(r => { const d = daysUntil(dateOnly(r.period_to)); return d >= 0 && d <= 30 }).forEach(r => attention.push({ text: `Policy renewal due ${showDate(r.period_to)}`, tab: 'insurance' }))
  mine.insurance.filter(r => r.policy_document !== 'Received').forEach(() => attention.push({ text: 'Policy document pending', tab: 'insurance' }))

  // Previous / next client by S.No.
  const ordered = [...data.clients].sort((a, b) => Number(a.sno) - Number(b.sno))
  const pos = ordered.findIndex(c => c.id === client.id)
  const prev = ordered[pos - 1]
  const next = ordered[pos + 1]
  const go = (c?: Rec) => c && navigate(`/clients/${c.id}${params.get('tab') ? `?tab=${params.get('tab')}` : ''}`)

  const kpis = [
    { label: 'Monthly SIP', value: money(otm.total) || '—', note: plural(mine.offline_sip_ls.filter(r => r.sip_ls === 'SIP').length + mine.online_sip.length, 'SIP') },
    { label: 'Lumpsum invested', value: money(lumpsum) || '—', note: plural(mine.offline_sip_ls.filter(r => r.sip_ls === 'LS').length + mine.online_ls.length, 'purchase') },
    { label: 'Running FDs', value: money(sum(fds, 'amount')) || '—', note: plural(fds.length, 'deposit') },
    { label: 'Insurance cover', value: money(sum(mine.insurance, 'coverage_limit')) || '—', note: mine.insurance.length ? `Premium ${money(sum(mine.insurance, 'premium_amt'))}` : 'No policy' },
    { label: 'OTM limit', value: money(otm.limit) || '—', note: otm.limit ? `${Math.round((otm.total / otm.limit) * 100)}% used by SIPs` : 'No approved mandate', warn: otm.limit > 0 && otm.total > otm.limit },
  ]

  return (
    <Page>
      <TopNav>
        <Link to="/clients" className="button button-ghost"><Icon name="arrow" size={14} /> All clients</Link>
        <Pager>
          <button className="icon-button flip" disabled={!prev} onClick={() => go(prev)} aria-label="Previous client"><Icon name="arrow" size={15} /></button>
          <span>S.No {String(client.sno)} · {pos + 1} of {ordered.length}</span>
          <button className="icon-button" disabled={!next} onClick={() => go(next)} aria-label="Next client"><Icon name="arrow" size={15} /></button>
        </Pager>
      </TopNav>

      <Hero>
        <HeroHead>
          <ClientAvatar>{String(client.name).split(' ').map(w => w[0]).slice(0, 2).join('')}</ClientAvatar>
          <Identity>
            <p className="eyebrow">CLIENT S.NO {String(client.sno)}</p>
            <h1>{String(client.name)}</h1>
            <ClientTags>
              {[client.tag, client.product].filter(Boolean).map(t => <span key={String(t)}>{String(t)}</span>)}
              <span className={client.app === 'Yes' ? 'yes' : ''}>App: {String(client.app || 'No')}</span>
              <span className={client.nps === 'Yes' ? 'yes' : ''}>NPS: {String(client.nps || 'No')}</span>
            </ClientTags>
          </Identity>
          <Contact>
            <div><dt>PAN</dt><dd>{pan || '—'}</dd></div>
            <div><dt>Phone</dt><dd className="phone-cell">{phone || '—'}{phone && <CallMenu name={String(client.name)} phone={phone} />}</dd></div>
            <div><dt>Records</dt><dd>{total}</dd></div>
          </Contact>
          <Button variant="soft" onClick={() => setEditing(true)}><Icon name="file" size={15} /> Edit client</Button>
        </HeroHead>

        <OnboardingBlock>
          <OnboardingHead>
            <strong>Onboarding</strong>
            <ModuleBadge tone={stage.done === stage.total ? 'green' : 'amber'}>{stage.done === stage.total ? 'Complete' : `${stage.done} of ${stage.total} steps done`}</ModuleBadge>
          </OnboardingHead>
          <Stepper>
            {ONBOARDING_STEPS.map(s => {
              const d = dateOnly(client[s.field])
              return (
                <Step key={s.field} $done={!!d}>
                  <StepDot><Icon name={d ? 'check' : 'clock'} size={12} /></StepDot>
                  <small>{s.label}</small>
                  <strong>{d ? showDate(d) : 'Pending'}</strong>
                </Step>
              )
            })}
          </Stepper>
        </OnboardingBlock>
      </Hero>

      <Kpis>
        {kpis.map(k => (
          <Kpi key={k.label} $warn={k.warn}>
            <span>{k.label}</span><strong>{k.value}</strong><small>{k.note}</small>
          </Kpi>
        ))}
      </Kpis>

      {attention.length > 0 && (
        <Attention>
          <strong><Icon name="bell" size={15} /> Needs attention</strong>
          <ul>
            {attention.map((a, i) => (
              <li key={i}>{a.tab ? <Chip onClick={() => setParams({ tab: a.tab })}>{a.text}</Chip> : <Chip onClick={() => setEditing(true)}>{a.text}</Chip>}</li>
            ))}
          </ul>
        </Attention>
      )}

      <ModuleGroups>
        {TAB_GROUPS.map(g => (
          <Group key={g.label}>
            <small>{g.label}</small>
            <div>
              {g.keys.map(key => tabByKey.get(key)!).map(t => (
                <ChipTab key={t.key} $active={t === tab} $empty={!rowsOf(t).length} onClick={() => setParams({ tab: t.key })}>
                  {t.label}<b>{rowsOf(t).length}</b>
                </ChipTab>
              ))}
            </div>
          </Group>
        ))}
      </ModuleGroups>

      <SectionTitle>{tab.label} <span>· {rowsOf(tab).length} record{rowsOf(tab).length === 1 ? '' : 's'}</span></SectionTitle>
      <ModuleTable key={`${client.id}-${tab.key}`} def={modules[tab.id]} preset={{ client: client.id, ...tab.preset }} hiddenColumns={tab.hiddenColumns} inClient exportName={`${String(client.name)} - ${tab.label}`} />

      {editing && (
        <RecordForm
          def={clientModule}
          title={`Edit ${String(client.name)}`}
          initial={recordToValues(clientModule, client)}
          suggestions={{ tag: [...new Set(data.clients.map(c => String(c.tag ?? '')).filter(Boolean))] }}
          close={() => setEditing(false)}
          onSubmit={async values => {
            await save('clients', values, client.id)
            notify('success', 'Client saved.')
            setEditing(false)
          }}
          onDelete={async () => {
            if (total > 0) throw new Error(`${String(client.name)} has ${total} linked records. Delete those first.`)
            await remove('clients', client.id)
            notify('success', 'Client deleted.')
            navigate('/clients')
          }}
        />
      )}
    </Page>
  )
}

export default function Client360() {
  const { id } = useParams()
  const { clientsById, loading } = useData()
  if (!id) return <ClientList />
  const client = clientsById.get(id)
  if (!client) return loading ? null : <div className="card empty-card">Client not found. <Link to="/clients" className="text-button">Back to all clients</Link></div>
  return <ClientDetail client={client} />
}
