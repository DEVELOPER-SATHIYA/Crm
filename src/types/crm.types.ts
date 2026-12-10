/** Types shared by the FasTrak CRM: local demo records, form values and module definitions. */

export type CollectionName =
  | 'clients' | 'kyc' | 'bse_list' | 'mandates' | 'offline_sip_ls' | 'online_sip' | 'online_ls'
  | 'stp' | 'swp' | 'sip_step_up' | 'fixed_deposits' | 'insurance' | 'nps'

/** A local demo record as the app keeps it in memory. */
export type Rec = { id: string; [field: string]: unknown }
/** Form values: dates as yyyy-mm-dd, numbers as numbers, members as an array. */
export type Values = Record<string, unknown>

export type FieldType = 'text' | 'number' | 'money' | 'percent' | 'day' | 'date' | 'select' | 'yesno' | 'client' | 'members'

export interface Member { name: string; customer_id: string }

export interface FieldDef {
  name: string
  /** Exact Excel header. */
  label: string
  type: FieldType
  /** Suggested values for 'select' (users can still type a new one). */
  options?: string[]
  required?: boolean
  /** Shown in the form only when this returns true. */
  showIf?: (values: Values) => boolean
  /** Small note under the input, e.g. "auto-filled". */
  hint?: string
  /** Hide from the list table (still in the form and export). */
  hideInTable?: boolean
  /** Extra header spellings accepted by Excel import. */
  aliases?: string[]
  /** Custom Excel cell -> value conversion for import. */
  parse?: (cell: unknown) => unknown
  /** Takes the full width of the form. */
  full?: boolean
  /** Not a column of the original sheet: form only (no table, import or export column). */
  formOnly?: boolean
}

export interface ModuleDef {
  id: CollectionName
  title: string
  /** Header of the client serial-number column in the sheet ('' = none). */
  snoLabel: string
  /** Mandate sheet keeps the client S.No as its last column. */
  snoLast?: boolean
  fields: FieldDef[]
  /** Default sort: field name, newest first when `desc`. */
  sort: { field: string; desc?: boolean }
  /** Fields offered as filter dropdowns above the table. */
  filters: string[]
  /** Values pre-filled on Add. */
  defaults?: () => Values
  /** Recomputes automatic fields after `changed` was edited. */
  compute?: (values: Values, changed: string) => Values
  /** Returns an error message, or null when the record can be saved. */
  validate?: (values: Values) => string | null
  importable?: boolean
}

/** Colour of a status badge. */
export type Tone = 'amber' | 'red' | 'blue' | 'green'
