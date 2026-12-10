import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Button } from '../common/Button'
import { Icon } from '../common/Icon'
import { EmptyRow } from '../common/EmptyRow'
import { Modal } from '../common/Modal'
import { ModuleBadge } from '../common/ModuleBadge'
import { SearchBar } from '../common/SearchBar'
import { useData } from '../../context/DataContext'
import { readExcel, writeExcel, type ImportRow } from '../../utils/excel'
import { dateOnly, showDate, todayISO } from '../../utils/date'
import { money, norm } from '../../utils/format'
import { recordToValues } from '../../utils/crm'
import { RecordForm } from './RecordForm'
import type { FieldDef, Member, ModuleDef, Rec, Tone, Values } from '../../types/crm.types'
import { FilterSelect, Hint, ImportList, RowCount, TableCard, Toolbar, ToolbarActions } from './crm.styles'

interface ModuleTableProps {
  def: ModuleDef
  /** Values every new record gets and every row must match, e.g. { issuer: 'Bajaj' } or { client: id }. */
  preset?: Values
  /** Inside Client 360: hide the client columns and lock the client in the form. */
  inClient?: boolean
  /** Name used for the exported file. */
  exportName?: string
  /** Extra values for new records only (not a filter), e.g. the FD NAME of the issuer tab. */
  newDefaults?: Values
  /** Replaces "open the edit form" on row click. */
  onRowClick?: (rec: Rec) => void
  /** Computed columns appended after the sheet columns. */
  extraColumns?: { label: string; render: (rec: Rec) => ReactNode }[]
  /** Field names left out of the table (still in the form and the export), e.g. SIP columns on the LS tab. */
  hiddenColumns?: string[]
}

const cellText = (f: FieldDef, value: unknown, clientName: string) => {
  switch (f.type) {
    case 'client': return clientName
    case 'date': return showDate(value)
    case 'money': return money(value)
    case 'percent': return Number(value) ? `${Number(value)}%` : ''
    case 'number': case 'day': return Number(value) ? String(value) : ''
    case 'members': return ((value as Member[]) ?? []).map(m => m.name).join(', ')
    default: return String(value ?? '')
  }
}

const TONES: Record<string, Tone> = {
  active: 'green', completed: 'green', approved: 'green', accepted: 'green', received: 'green', 'signedreceived': 'green', 'unitsallotted': 'blue', registered: 'blue',
  pending: 'amber', 'senttoclient': 'amber', 'awaitingclientmailacceptance': 'amber', paused: 'amber',
  rejected: 'red', cancelled: 'red', closed: 'blue', stopped: 'red',
}
const STATUS_FIELDS = new Set(['status', 'remarks', 'mail_accept', 'bse_form', 'follow_up', 'follow', 'receipt_status', 'policy_document'])

export function ModuleTable({ def, preset = {}, inClient, exportName, newDefaults, onRowClick, extraColumns = [], hiddenColumns = [] }: ModuleTableProps) {
  const { data, clientsById, save, remove, reload, notify } = useData()
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [sort, setSort] = useState(def.sort)
  const [editing, setEditing] = useState<{ rec?: Rec; values: Values } | null>(null)
  const [importing, setImporting] = useState<{ sheet: string; rows: ImportRow[] } | null>(null)
  const [importBusy, setImportBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const all = data[def.id]
  const presetKey = JSON.stringify(preset)
  const scoped = useMemo(() => {
    const entries = Object.entries(JSON.parse(presetKey) as Values)
    return all.filter(r => entries.every(([k, v]) => r[k] === v))
  }, [all, presetKey])

  const suggestions = useMemo(() => {
    const out: Record<string, string[]> = {}
    for (const f of def.fields) {
      if (f.type === 'select') out[f.name] = [...new Set(all.map(r => String(r[f.name] ?? '')).filter(Boolean))].sort()
    }
    // Fund pickers share every fund name used anywhere.
    const funds = new Set<string>()
    for (const name of ['offline_sip_ls', 'online_sip', 'online_ls', 'swp', 'sip_step_up'] as const) data[name].forEach(r => r.fund_name && funds.add(String(r.fund_name)))
    data.stp.forEach(r => { if (r.from_fund) funds.add(String(r.from_fund)); if (r.to_fund) funds.add(String(r.to_fund)) })
    for (const key of ['fund_name', 'from_fund', 'to_fund']) if (key in out) out[key] = [...funds].sort()
    return out
  }, [all, data, def.fields])

  const clientName = (r: Rec) => String(clientsById.get(String(r.client))?.name ?? '')
  const clientSno = (r: Rec) => Number(clientsById.get(String(r.client))?.sno) || 0

  const rows = useMemo(() => {
    const needle = norm(search)
    const filtered = scoped.filter(r => {
      for (const [k, v] of Object.entries(filters)) if (v && String(r[k] ?? '') !== v) return false
      if (!needle) return true
      const hay = [def.id === 'clients' ? '' : clientName(r), clientSno(r), ...def.fields.map(f => f.type === 'members' ? cellText(f, r[f.name], '') : r[f.name])]
      return hay.some(v => norm(v).includes(needle))
    })
    const f = def.fields.find(x => x.name === sort.field)
    const key = (r: Rec) => {
      if (sort.field === '__sno') return clientSno(r)
      if (!f) return ''
      if (f.type === 'client') return clientName(r)
      if (f.type === 'date') return dateOnly(r[f.name])
      if (['money', 'number', 'percent', 'day'].includes(f.type)) return Number(r[f.name]) || 0
      return String(r[f.name] ?? '').toLowerCase()
    }
    return [...filtered].sort((a, b) => {
      const x = key(a), y = key(b)
      const cmp = x < y ? -1 : x > y ? 1 : 0
      return sort.desc ? -cmp : cmp
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scoped, filters, search, sort, clientsById, def])

  const columns = def.fields.filter(f => !f.hideInTable && !f.formOnly && !(inClient && f.type === 'client') && !hiddenColumns.includes(f.name))
  const showSno = !!def.snoLabel && !inClient
  const toggleSort = (field: string) => setSort(s => (s.field === field ? { field, desc: !s.desc } : { field }))

  const openNew = () => {
    const values: Values = { ...(def.defaults?.() ?? {}), ...newDefaults, ...preset }
    if (def.id === 'clients') values.sno = Math.max(0, ...data.clients.map(c => Number(c.sno) || 0)) + 1
    setEditing({ values })
  }

  const onFile = async (file?: File) => {
    if (!file) return
    try {
      const result = await readExcel(file, def, data.clients)
      // Skip rows that are already in the CRM (same client and same values in every filled column).
      const existing: Values[] = scoped.map(r => ({ ...recordToValues(def, r), client: r.client }))
      const same = (a: unknown, b: unknown) => norm(a) === norm(b) || (Number(a) === Number(b) && a !== '' && b !== '')
      for (const row of result.rows) {
        if (row.error) continue
        const filled = Object.entries({ ...row.values, ...preset }).filter(([, v]) => v !== '' && v !== undefined && !(Array.isArray(v) && !v.length))
        if (existing.some(e => filled.every(([k, v]) => same(e[k], v)))) row.error = 'Already in the CRM, skipped.'
      }
      setImporting(result)
    } catch (err) {
      notify('error', err instanceof Error ? err.message : String(err))
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const runImport = async () => {
    if (!importing) return
    setImportBusy(true)
    let ok = 0
    const failed: string[] = []
    for (const row of importing.rows.filter(r => !r.error)) {
      try {
        // Fill automatic fields (MONTH, maturity…) only where the sheet left them empty.
        const given = Object.fromEntries(Object.entries(row.values).filter(([, v]) => v !== '' && v !== undefined && v !== null))
        let values: Values = { ...(def.defaults?.() ?? {}), ...newDefaults, ...row.values }
        if (def.compute) values = def.fields.reduce((v, f) => def.compute!(v, f.name), values)
        await save(def.id, { ...values, ...given, ...preset }, undefined, { quiet: true })
        ok++
      } catch (err) {
        failed.push(`Row ${row.line} (${row.label}): ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    await reload()
    setImportBusy(false)
    setImporting(null)
    notify(failed.length ? 'warning' : 'success', `Imported ${ok} row${ok === 1 ? '' : 's'}.${failed.length ? ` ${failed.length} skipped: ${failed.slice(0, 3).join(' · ')}${failed.length > 3 ? ' …' : ''}` : ''}`)
  }

  const badge = (f: FieldDef, text: string) => {
    if (!text || !STATUS_FIELDS.has(f.name)) return text
    const key = norm(text)
    const tone = TONES[key] ?? (key.startsWith('received') ? 'green' : 'blue')
    return <ModuleBadge tone={tone}>{text}</ModuleBadge>
  }

  return (
    <TableCard className="card list-card" $inClient={inClient}>
      <Toolbar>
        <SearchBar ariaLabel={`Search ${def.title}`} placeholder={`Search ${def.title}…`} value={search} onChange={setSearch} />
        {def.filters.filter(name => !(name in preset)).map(name => {
          const f = def.fields.find(x => x.name === name)
          const options = [...new Set(scoped.map(r => String(r[name] ?? '')).filter(Boolean))].sort()
          if (!f || options.length < 2) return null
          return (
            <FilterSelect key={name} aria-label={f.label} value={filters[name] ?? ''} onChange={e => setFilters(x => ({ ...x, [name]: e.target.value }))}>
              <option value="">{f.label}: all</option>
              {options.map(o => <option key={o} value={o}>{o}</option>)}
            </FilterSelect>
          )
        })}
        <RowCount>{rows.length} of {scoped.length}</RowCount>
        <ToolbarActions>
          {!inClient && def.importable && (
            <>
              <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={e => void onFile(e.target.files?.[0])} />
              <Button variant="soft" onClick={() => fileRef.current?.click()}><Icon name="upload" size={15} /> Import</Button>
            </>
          )}
          <Button variant="soft" onClick={() => void writeExcel(def, rows, clientsById, `${exportName ?? def.title} ${todayISO()}.xlsx`)}><Icon name="download" size={15} /> Export</Button>
          <Button onClick={openNew}><Icon name="plus" size={15} /> Add</Button>
        </ToolbarActions>
      </Toolbar>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {showSno && !def.snoLast && <th className="sortable" onClick={() => toggleSort('__sno')}>{def.snoLabel}{sort.field === '__sno' ? (sort.desc ? ' ↓' : ' ↑') : ''}</th>}
              {columns.map(f => (
                <th key={f.name} className="sortable" onClick={() => toggleSort(f.name)}>{f.label}{sort.field === f.name ? (sort.desc ? ' ↓' : ' ↑') : ''}</th>
              ))}
              {showSno && def.snoLast && <th className="sortable" onClick={() => toggleSort('__sno')}>{def.snoLabel}</th>}
              {extraColumns.map(c => <th key={c.label}>{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} onClick={() => onRowClick ? onRowClick(r) : setEditing({ rec: r, values: { ...recordToValues(def, r), ...(def.id === 'clients' ? {} : { client: r.client }) } })}>
                {showSno && !def.snoLast && <td>{clientSno(r) || ''}</td>}
                {columns.map(f => {
                  const text = cellText(f, r[f.name], clientName(r))
                  return <td key={f.name} className={f.type === 'client' || f.name === 'name' ? 'strong-cell' : ''}>{badge(f, text)}</td>
                })}
                {showSno && def.snoLast && <td>{clientSno(r) || ''}</td>}
                {extraColumns.map(c => <td key={c.label}>{c.render(r)}</td>)}
              </tr>
            ))}
            {rows.length === 0 && <EmptyRow colSpan={columns.length + (showSno ? 1 : 0) + extraColumns.length} text={`No records${search || Object.values(filters).some(Boolean) ? ' match your search' : ' yet'}.`} />}
          </tbody>
        </table>
      </div>

      {editing && (
        <RecordForm
          def={def}
          title={editing.rec ? `Edit ${def.id === 'clients' ? String(editing.rec.name) : clientName(editing.rec)}` : `Add ${def.title}${preset.issuer ? ` · ${String(preset.issuer)}` : ''}`}
          initial={editing.values}
          locked={Object.keys(preset)}
          suggestions={suggestions}
          close={() => setEditing(null)}
          onSubmit={async values => {
            await save(def.id, { ...values, ...preset }, editing.rec?.id)
            notify('success', editing.rec ? 'Changes saved.' : 'Record added.')
            setEditing(null)
          }}
          onDelete={editing.rec ? async () => {
            await remove(def.id, editing.rec!.id)
            notify('success', 'Record deleted.')
            setEditing(null)
          } : undefined}
        />
      )}

      {importing && (
        <Modal close={() => !importBusy && setImporting(null)}>
          <div className="modal-title">
            <div>
              <p className="eyebrow">IMPORT FROM EXCEL</p>
              <h2>{def.title}</h2>
              <p>Sheet "{importing.sheet}": {importing.rows.filter(r => !r.error).length} new rows to add, {importing.rows.filter(r => r.error).length} will be skipped.</p>
            </div>
          </div>
          <ImportList>
            {importing.rows.map(r => (
              <div key={r.line} className={r.error ? 'import-bad' : 'import-ok'}>
                <span>Row {r.line}</span><strong>{r.label || '—'}</strong>{r.error && <em>{r.error}</em>}
              </div>
            ))}
          </ImportList>
          <Hint as="p">Rows already in the CRM are skipped, so importing the same sheet twice is safe. Each row's client is matched by name.</Hint>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setImporting(null)}>Cancel</Button>
            <Button onClick={() => void runImport()}><Icon name="upload" size={15} /> {importBusy ? 'Importing…' : `Import ${importing.rows.filter(r => !r.error).length} rows`}</Button>
          </div>
        </Modal>
      )}
    </TableCard>
  )
}
