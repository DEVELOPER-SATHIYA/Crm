/** Conversions between local demo records and form values, plus shared calculations. */
import { dateOnly, toPbDate, todayISO } from './date'
import { ONBOARDING_STEPS } from '../data/schema'
import type { CollectionName, Member, ModuleDef, Rec, Values } from '../types/crm.types'

const NUMERIC = new Set(['number', 'money', 'percent', 'day'])

export const recordToValues = (def: ModuleDef, rec: Rec): Values => {
  const values: Values = {}
  for (const f of def.fields) {
    const raw = rec[f.name]
    if (f.type === 'date') values[f.name] = dateOnly(raw)
    else if (f.type === 'members') values[f.name] = Array.isArray(raw) ? raw : []
    else if (NUMERIC.has(f.type)) values[f.name] = Number(raw) || ''
    else values[f.name] = raw ?? ''
  }
  return values
}

export const valuesToPayload = (def: ModuleDef, values: Values, extra: Values = {}) => {
  const payload: Values = { ...extra }
  for (const f of def.fields) {
    const raw = values[f.name]
    if (f.type === 'date') payload[f.name] = toPbDate(raw)
    else if (NUMERIC.has(f.type)) payload[f.name] = raw === '' || raw === undefined || raw === null ? 0 : Number(raw)
    else if (f.type === 'members') {
      payload[f.name] = ((raw as Member[]) ?? []).filter(m => m.name?.trim()).map(m => ({ name: m.name.trim(), customer_id: (m.customer_id ?? '').trim() }))
    } else payload[f.name] = typeof raw === 'string' ? raw.trim() : raw ?? ''
  }
  return payload
}

/** Checks required fields; returns the first missing label or null. */
export const missingRequired = (def: ModuleDef, values: Values) => {
  for (const f of def.fields) {
    if (!f.required || (f.showIf && !f.showIf(values))) continue
    const v = values[f.name]
    if (v === '' || v === undefined || v === null || (NUMERIC.has(f.type) && !Number(v) && f.name !== 'sno')) return f.label
  }
  return null
}

/** Onboarding progress of a client: steps done, and the first step still pending. */
export const onboardingState = (client: Rec) => {
  const done = ONBOARDING_STEPS.filter(s => dateOnly(client[s.field])).length
  const next = ONBOARDING_STEPS.find(s => !dateOnly(client[s.field]))
  return { done, total: ONBOARDING_STEPS.length, label: next ? `Pending: ${next.label}` : 'Complete' }
}

/** Monthly SIP total of a client (running offline + online SIPs) vs their approved mandate amount. */
export const sipVsOtm = (data: Record<CollectionName, Rec[]>, clientId: string) => {
  const offline = data.offline_sip_ls
    .filter(r => r.client === clientId && r.sip_ls === 'SIP' && r.follow_up !== 'Closed')
    .reduce((sum, r) => sum + (Number(r.sip_amount) || 0), 0)
  const online = data.online_sip
    .filter(r => r.client === clientId && !['Cancelled', 'Paused'].includes(String(r.follow)))
    .reduce((sum, r) => sum + (Number(r.sip_amount) || 0), 0)
  const limit = Math.max(0, ...data.mandates.filter(m => m.client === clientId && m.status === 'Approved').map(m => Number(m.amount) || 0))
  return { total: offline + online, limit }
}

/** Is an FD still running (not pre-closed, not matured)? */
export const fdRunning = (fd: Rec) => !dateOnly(fd.pre_closed_date) && dateOnly(fd.maturity_date) >= todayISO()

/** Sum of a numeric field over records (empty / invalid values count as 0). */
export const sumField = (rows: Rec[], field: string) => rows.reduce((s, r) => s + (Number(r[field]) || 0), 0)

/** Number of records that pass `test`. */
export const countWhere = (rows: Rec[], test: (r: Rec) => boolean) => rows.filter(test).length
