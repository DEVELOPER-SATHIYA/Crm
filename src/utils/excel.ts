/**
 * Excel import / export with the sheets' own column headers.
 * exceljs is loaded only when a user actually imports or exports.
 */
import { dateOnly } from './date'
import { norm } from './format'
import type { FieldDef, Member, ModuleDef, Rec, Values } from '../types/crm.types'

type Cell = unknown

/** exceljs cell value -> plain value (Date, number, string). */
const plain = (v: Cell): unknown => {
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    const o = v as { result?: unknown; text?: unknown; richText?: { text: string }[] }
    if (o.richText) return o.richText.map(r => r.text).join('')
    if ('result' in o) return o.result
    if ('text' in o) return o.text
  }
  return v
}

const asDate = (v: unknown): string => {
  if (v instanceof Date) {
    return `${v.getUTCFullYear()}-${String(v.getUTCMonth() + 1).padStart(2, '0')}-${String(v.getUTCDate()).padStart(2, '0')}`
  }
  const text = String(v ?? '').trim()
  const dmy = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/.exec(text)
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`
  return dateOnly(text)
}

const asNumber = (v: unknown) => {
  if (typeof v === 'number') return v
  const n = Number(String(v ?? '').replace(/[₹,\s]/g, ''))
  return Number.isFinite(n) ? n : 0
}

const convert = (field: FieldDef, raw: unknown): unknown => {
  const v = field.parse ? field.parse(raw) : raw
  switch (field.type) {
    case 'date': return asDate(v)
    case 'number': case 'money': case 'percent': case 'day': return asNumber(v) || ''
    case 'yesno': return /^y/i.test(String(v ?? '').trim()) ? 'Yes' : ''
    case 'members': return []
    default: return v instanceof Date ? asDate(v) : String(v ?? '').trim()
  }
}

export interface ImportRow { line: number; values: Values; error?: string; label: string }

/**
 * Reads the sheet whose header row best matches the module's columns.
 * Each row's client is matched by name (or by the client S.No column).
 */
export async function readExcel(file: File, def: ModuleDef, clients: Rec[]): Promise<{ sheet: string; rows: ImportRow[] }> {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.load(await file.arrayBuffer())

  const wanted = def.fields.filter(f => !f.formOnly).map(f => [f, [f.label, ...(f.aliases ?? [])].map(norm)] as const)
  const snoKey = norm(def.snoLabel)
  let best: { ws: (typeof wb.worksheets)[number]; headerRow: number; cols: Map<string, number>; snoCol: number; score: number } | null = null

  for (const ws of wb.worksheets) {
    for (let r = 1; r <= Math.min(5, ws.rowCount); r++) {
      const headers = new Map<string, number>()
      ws.getRow(r).eachCell((cell, col) => { headers.set(norm(plain(cell.value)), col) })
      const cols = new Map<string, number>()
      for (const [f, keys] of wanted) {
        const hit = keys.find(k => headers.has(k))
        if (hit) cols.set(f.name, headers.get(hit)!)
      }
      const score = cols.size
      if (score >= 2 && (!best || score > best.score)) best = { ws, headerRow: r, cols, snoCol: headers.get(snoKey) ?? 0, score }
    }
  }
  if (!best) throw new Error(`No sheet in this file has the ${def.title} column headers.`)

  const byName = new Map(clients.map(c => [norm(c.name), c]))
  const bySno = new Map(clients.map(c => [Number(c.sno), c]))
  const rows: ImportRow[] = []
  const { ws, headerRow, cols, snoCol } = best

  for (let r = headerRow + 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r)
    const cell = (col: number) => plain(row.getCell(col).value)
    const values: Values = {}
    let filled = 0
    for (const f of def.fields) {
      if (f.formOnly) continue
      const col = cols.get(f.name)
      if (!col || f.type === 'client') continue
      const raw = cell(col)
      if (raw !== null && raw !== undefined && String(raw).trim() !== '') filled++
      values[f.name] = convert(f, raw)
    }
    const clientField = def.fields.find(f => f.type === 'client')
    let label: string
    if (clientField) {
      const nameCol = cols.get('client')
      const name = nameCol ? String(cell(nameCol) ?? '').trim() : ''
      const sno = snoCol ? asNumber(cell(snoCol)) : 0
      if (!name && !filled) continue
      const match = (name && byName.get(norm(name))) || (sno && bySno.get(sno)) || undefined
      label = name || `S.No ${sno}`
      if (!match) { rows.push({ line: r, values, label, error: `Client "${label}" is not in Client 360.` }); continue }
      values.client = match.id
    } else {
      if (!filled) continue
      label = String(values.name ?? '')
    }
    rows.push({ line: r, values, label })
  }
  return { sheet: ws.name, rows }
}

const toExcelDate = (v: unknown) => {
  const d = dateOnly(v)
  if (!d) return null
  const [y, m, day] = d.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, day))
}

/** Downloads the rows as .xlsx with the sheet's headers (client S.No column in its original place). */
export async function writeExcel(def: ModuleDef, rows: Rec[], clientsById: Map<string, Rec>, fileName: string) {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet(def.title.slice(0, 31))

  type Col = { header: string; get: (r: Rec) => unknown; fmt?: string; width: number }
  const cols: Col[] = []
  const sno: Col | null = def.snoLabel ? { header: def.snoLabel, get: r => Number(clientsById.get(String(r.client))?.sno) || '', width: 8 } : null
  if (sno && !def.snoLast) cols.push(sno)
  for (const f of def.fields) {
    if (f.formOnly) continue
    if (f.type === 'client') cols.push({ header: f.label, get: r => clientsById.get(String(r.client))?.name ?? '', width: 24 })
    else if (f.type === 'date') cols.push({ header: f.label, get: r => toExcelDate(r[f.name]), fmt: 'dd-mm-yyyy', width: 14 })
    else if (f.type === 'members') cols.push({ header: f.label, get: r => ((r[f.name] as Member[]) ?? []).map(m => `${m.name} (${m.customer_id})`).join('; '), width: 40 })
    else if (['money', 'number', 'percent', 'day'].includes(f.type)) cols.push({ header: f.label, get: r => Number(r[f.name]) || null, fmt: f.type === 'money' ? '#,##0' : undefined, width: 14 })
    else cols.push({ header: f.label, get: r => r[f.name] ?? '', width: Math.min(40, Math.max(12, f.label.length + 4)) })
  }
  if (sno && def.snoLast) cols.push(sno)

  ws.columns = cols.map(c => ({ header: c.header, width: c.width, style: c.fmt ? { numFmt: c.fmt } : {} }))
  ws.getRow(1).font = { bold: true }
  for (const r of rows) ws.addRow(cols.map(c => c.get(r)))

  const buffer = await wb.xlsx.writeBuffer()
  const url = URL.createObjectURL(new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  URL.revokeObjectURL(url)
}
