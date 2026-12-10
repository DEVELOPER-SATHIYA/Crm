import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToastStack } from '../components/common/Toast'
import { createLocalRecord, deleteLocalRecord, loadLocalData, updateLocalRecord } from '../lib/localStore'
import { DataContext, type CrmData, type Toast, type ToastTone } from './DataContext'
import { dateOnly, toPbDate } from '../utils/date'
import { sipVsOtm, valuesToPayload } from '../utils/crm'
import { COLLECTIONS, moduleDef } from '../data/schema'
import type { CollectionName, Rec, Values } from '../types/crm.types'

const empty = () => Object.fromEntries(COLLECTIONS.map(c => [c, [] as Rec[]])) as unknown as Record<CollectionName, Rec[]>
const readable = (err: unknown) => err instanceof Error ? err.message : String(err)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(empty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toasts, setToasts] = useState<Toast[]>([])
  const dataRef = useRef(data)
  useEffect(() => { dataRef.current = data }, [data])

  const notify = useCallback((tone: ToastTone, text: string) => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t, { id, tone, text }])
    window.setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), tone === 'success' ? 3500 : 7000)
  }, [])

  const reload = useCallback(async (name?: CollectionName) => {
    const local = loadLocalData()
    setData(name ? { ...dataRef.current, [name]: local[name] } : local)
    setError('')
    setLoading(false)
  }, [])

  useEffect(() => {
    let alive = true
    try {
      if (alive) {
        setData(loadLocalData())
        setError('')
        setLoading(false)
      }
    } catch (err) {
      if (alive) {
        setError(readable(err))
        setLoading(false)
      }
    }
    return () => { alive = false }
  }, [])

  /** Copies onboarding dates from KYC / BSE / Mandate / NPS into the client master. */
  const syncClient = useCallback(async (name: CollectionName, payload: Values) => {
    const clientId = String(payload.client ?? '')
    const client = dataRef.current.clients.find(c => c.id === clientId)
    if (!client) return false
    const patch: Values = {}
    const copy = (from: string, to: string) => {
      const d = dateOnly(payload[from])
      if (d && d !== dateOnly(client[to])) patch[to] = toPbDate(d)
    }
    if (name === 'kyc') copy('sent_on', 'kyc_date')
    if (name === 'bse_list') copy('form_uploaded_date', 'bse_date')
    if (name === 'mandates') copy('date', 'otm_date')
    if (name === 'nps' && client.nps !== 'Yes') patch.nps = 'Yes'
    if (!Object.keys(patch).length) return false
    updateLocalRecord(dataRef.current, 'clients', clientId, patch)
    dataRef.current = loadLocalData()
    return true
  }, [])

  const save = useCallback<CrmData['save']>(async (name, values, id, options) => {
    const def = moduleDef(name)
    const extra: Values = {}
    if (name !== 'clients') extra.client = values.client
    const payload = valuesToPayload(def, values, extra)
    let rec: Rec
    try {
      rec = id
        ? updateLocalRecord(dataRef.current, name, id, payload)
        : createLocalRecord(dataRef.current, name, payload)
    } catch (err) {
      throw new Error(readable(err), { cause: err })
    }
    dataRef.current = loadLocalData()
    setData(dataRef.current)
    const touchedClient = name === 'clients' ? false : await syncClient(name, payload).catch(() => false)
    if (options?.quiet) return rec
    const rows = dataRef.current[name]
    if (touchedClient) await reload('clients')

    if ((name === 'offline_sip_ls' || name === 'online_sip' || name === 'mandates') && payload.client) {
      const fresh = { ...dataRef.current, [name]: rows }
      const { total, limit } = sipVsOtm(fresh, String(payload.client))
      if (limit && total > limit) {
        notify('warning', `SIPs for this client now total ₹${total.toLocaleString('en-IN')} a month, above the mandate (OTM) limit of ₹${limit.toLocaleString('en-IN')}.`)
      }
    }
    return rec
  }, [notify, reload, syncClient])

  const remove = useCallback<CrmData['remove']>(async (name, id) => {
    try {
      deleteLocalRecord(dataRef.current, name, id)
    } catch (err) {
      throw new Error(readable(err), { cause: err })
    }
    dataRef.current = loadLocalData()
    setData(dataRef.current)
    await reload(name)
  }, [reload])

  const clientsById = useMemo(() => new Map(data.clients.map(c => [c.id, c])), [data.clients])

  const value = useMemo<CrmData>(() => ({ data, loading, error, clientsById, reload, save, remove, notify }),
    [data, loading, error, clientsById, reload, save, remove, notify])

  return (
    <DataContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} dismiss={id => setToasts(x => x.filter(y => y.id !== id))} />
    </DataContext.Provider>
  )
}
