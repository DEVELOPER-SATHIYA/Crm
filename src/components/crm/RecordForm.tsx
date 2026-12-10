import { useMemo, useState, type FormEvent } from 'react'
import { Button } from '../common/Button'
import { Icon } from '../common/Icon'
import { Modal } from '../common/Modal'
import { DangerButton, FormError, FormWarning, Hint, MemberRow, Members, Req } from './crm.styles'
import { useData } from '../../context/DataContext'
import { dateOnly } from '../../utils/date'
import { missingRequired } from '../../utils/crm'
import { ONBOARDING_STEPS } from '../../data/schema'
import type { FieldDef, Member, ModuleDef, Values } from '../../types/crm.types'

interface RecordFormProps {
  def: ModuleDef
  title: string
  initial: Values
  /** Fields that cannot be changed here, e.g. the client inside Client 360 or the issuer of an FD tab. */
  locked?: string[]
  /** Existing values per field, offered as suggestions next to the built-in options. */
  suggestions: Record<string, string[]>
  onSubmit: (values: Values) => Promise<void>
  onDelete?: () => Promise<void>
  close: () => void
}

function MembersEditor({ value, onChange }: { value: Member[]; onChange: (m: Member[]) => void }) {
  const set = (i: number, key: keyof Member, v: string) => onChange(value.map((m, j) => (j === i ? { ...m, [key]: v } : m)))
  return (
    <Members>
      {value.map((m, i) => (
        <MemberRow key={i}>
          <input placeholder="Member name" value={m.name} onChange={e => set(i, 'name', e.target.value)} />
          <input placeholder="Customer ID no" value={m.customer_id} onChange={e => set(i, 'customer_id', e.target.value)} />
          <button type="button" className="icon-button" aria-label="Remove member" onClick={() => onChange(value.filter((_, j) => j !== i))}><Icon name="close" size={14} /></button>
        </MemberRow>
      ))}
      <button type="button" className="text-button" onClick={() => onChange([...value, { name: '', customer_id: '' }])}><Icon name="plus" size={13} /> Add member</button>
    </Members>
  )
}

/** Dates entered out of onboarding order (warning only). */
const orderWarnings = (values: Values) => {
  const out: string[] = []
  let prev: { label: string; date: string } | null = null
  for (const step of ONBOARDING_STEPS) {
    const d = dateOnly(values[step.field])
    if (!d) continue
    if (prev && d < prev.date) out.push(`${step.label} is before ${prev.label}`)
    prev = { label: step.label, date: d }
  }
  return out
}

export function RecordForm({ def, title, initial, locked = [], suggestions, onSubmit, onDelete, close }: RecordFormProps) {
  const { data } = useData()
  const [values, setValues] = useState<Values>(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const clients = useMemo(() => [...data.clients].sort((a, b) => String(a.name).localeCompare(String(b.name))), [data.clients])
  const selectedClient = data.clients.find(c => c.id === values.client)

  const change = (name: string, value: unknown) => {
    const next = { ...values, [name]: value }
    setValues(def.compute ? def.compute(next, name) : next)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const missing = missingRequired(def, values)
    if (missing) return setError(`${missing} is required.`)
    const invalid = def.validate?.(values)
    if (invalid) return setError(invalid)
    setBusy(true)
    setError('')
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!onDelete || !window.confirm('Delete this record? This cannot be undone.')) return
    setBusy(true)
    try {
      await onDelete()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  const input = (f: FieldDef) => {
    const v = values[f.name]
    const common = { id: `f-${f.name}`, name: f.name, disabled: locked.includes(f.name) }
    switch (f.type) {
      case 'client':
        return (
          <select {...common} value={String(v ?? '')} onChange={e => change(f.name, e.target.value)}>
            <option value="">Select client…</option>
            {clients.map(c => <option key={c.id} value={c.id}>{String(c.name)} (S.No {String(c.sno)})</option>)}
          </select>
        )
      case 'date':
        return <input {...common} type="date" value={String(v ?? '')} onChange={e => change(f.name, e.target.value)} />
      case 'money': case 'number': case 'percent': case 'day':
        return (
          <input {...common} type="number" inputMode="decimal" min={f.type === 'day' ? 1 : 0} max={f.type === 'day' ? 31 : undefined}
            step={f.type === 'percent' ? '0.01' : '1'} value={v === 0 ? '' : String(v ?? '')} onChange={e => change(f.name, e.target.value === '' ? '' : Number(e.target.value))} />
        )
      case 'yesno':
        return (
          <label className="checkbox-field">
            <input type="checkbox" checked={v === 'Yes'} onChange={e => change(f.name, e.target.checked ? 'Yes' : '')} />
            <span>Yes</span>
          </label>
        )
      case 'select': {
        const list = [...new Set([...(f.options ?? []), ...(suggestions[f.name] ?? [])])].filter(Boolean)
        return (
          <>
            <input {...common} list={`dl-${f.name}`} value={String(v ?? '')} placeholder="Pick or type a new value" onChange={e => change(f.name, e.target.value)} />
            <datalist id={`dl-${f.name}`}>{list.map(o => <option key={o} value={o} />)}</datalist>
          </>
        )
      }
      case 'members':
        return <MembersEditor value={(v as Member[]) ?? []} onChange={m => change(f.name, m)} />
      default:
        return <input {...common} type="text" value={String(v ?? '')} onChange={e => change(f.name, e.target.value)} />
    }
  }

  const warnings = def.id === 'clients' ? orderWarnings(values) : []

  return (
    <Modal close={close}>
      <div className="modal-title">
        <div>
          <p className="eyebrow">{def.title.toUpperCase()}</p>
          <h2>{title}</h2>
          {selectedClient && def.id !== 'clients' && <p>Client S.No {String(selectedClient.sno)} · {String(selectedClient.tag ?? '')}</p>}
        </div>
        <button className="icon-button" onClick={close} aria-label="Close"><Icon name="close" /></button>
      </div>
      <form className="form-grid" onSubmit={submit}>
        {def.fields.filter(f => !f.showIf || f.showIf(values)).map(f => (
          <div key={f.name} className={f.full || f.type === 'members' ? 'full' : ''}>
            <label htmlFor={`f-${f.name}`}><span>{f.label}{f.required && <Req> *</Req>}</span></label>
            {input(f)}
            {f.hint && <Hint>{f.hint}</Hint>}
          </div>
        ))}
        {warnings.length > 0 && <FormWarning className="full">Check the dates: {warnings.join('; ')}.</FormWarning>}
        {error && <FormError className="full">{error}</FormError>}
        <div className="form-actions full">
          {onDelete && <DangerButton variant="ghost" onClick={() => void remove()}>Delete</DangerButton>}
          <span style={{ flex: 1 }} />
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button type="submit"><Icon name="check" /> {busy ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </Modal>
  )
}
