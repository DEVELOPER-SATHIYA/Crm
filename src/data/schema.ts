/**
 * Field and module definitions for the FasTrak CRM.
 * Every `label` is the column header from the Excel sheet the module came from,
 * so forms, tables, Excel import and Excel export all speak the same language as the sheets.
 */
import type { CollectionName, FieldDef, ModuleDef } from '../types/crm.types'
import { addMonths, addPeriod, dateOnly, MONTHS } from '../utils/date'

export const COLLECTIONS: CollectionName[] = [
  'clients', 'kyc', 'bse_list', 'mandates', 'offline_sip_ls', 'online_sip', 'online_ls',
  'stp', 'swp', 'sip_step_up', 'fixed_deposits', 'insurance', 'nps',
]

const opts = {
  yesNo: ['Yes', 'No'],
  amc: ['ABSL', 'Axis', 'HDFC', 'ICICI Pru', 'Kotak', 'Mirae', 'Nippon', 'PPFAS', 'SBI', 'UTI'],
  tags: ['Business Owner', 'HNI', 'NRI', 'Retail', 'Retired', 'Salaried', 'Senior Citizen'],
  product: ['LS', 'SIP', 'LS + SIP', 'STP', 'SWP'],
  mode: ['BSE - Online', 'Offline (AMC)'],
  approval: ['Approved', 'Pending', 'Rejected'],
}

const PERPETUAL = '2099-12-01'
const client = (label = 'NAME'): FieldDef => ({ name: 'client', label, type: 'client', required: true })

/** "Received (05.11.2025)" -> status part only; the date goes to receipt_date. */
const receiptStatus = (cell: unknown) => {
  if (cell instanceof Date) return 'Received'
  const text = String(cell ?? '').trim()
  return /\(\d{2}\.\d{2}\.\d{4}\)/.test(text) ? 'Received' : text
}
const receiptDate = (cell: unknown) => {
  if (cell instanceof Date) return cell
  const m = /\((\d{2})\.(\d{2})\.(\d{4})\)/.exec(String(cell ?? ''))
  return m ? `${m[3]}-${m[2]}-${m[1]}` : ''
}
const months = (cell: unknown) => {
  const m = /(\d+)/.exec(String(cell ?? ''))
  return m ? Number(m[1]) : 0
}

export const clientModule: ModuleDef = {
  id: 'clients',
  title: 'Clients',
  snoLabel: '',
  sort: { field: 'sno' },
  filters: ['tag', 'product', 'app', 'nps'],
  importable: true,
  fields: [
    { name: 'sno', label: 'S.No', type: 'number', required: true, hint: 'Client ID used by every module' },
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'phone', label: 'Phone', type: 'text', required: true, hint: '10-digit mobile number' },
    { name: 'kyc_date', label: 'KYC(Date)', type: 'date', hint: 'Also set from KYC → Sent on' },
    { name: 'document_date', label: 'Document(Date)', type: 'date' },
    { name: 'data_sheet_date', label: 'Data Sheet (Date )', type: 'date' },
    { name: 'bse_date', label: 'BSE (Date)', type: 'date', hint: 'Also set from BSE → FORM UPLOADED DATE' },
    { name: 'otm_date', label: 'OTM(Date)', type: 'date', hint: 'Also set from Mandate → DATE' },
    { name: 'order_date', label: 'Order(Date)', type: 'date' },
    { name: 'statement_date', label: 'Statement (Date)', type: 'date' },
    { name: 'app', label: 'App', type: 'select', options: opts.yesNo },
    { name: 'folio_start_date', label: 'Folio Start(Date)', type: 'date' },
    { name: 'product', label: 'Ls/SIP/SWP/STP', type: 'select', options: opts.product },
    { name: 'tag', label: 'Tag', type: 'select', options: opts.tags },
    { name: 'nps', label: 'NPS', type: 'select', options: opts.yesNo },
  ],
  validate: v => (!/^[6-9]\d{9}$/.test(String(v.phone ?? '').trim()) ? 'Phone must be a 10-digit mobile number starting with 6, 7, 8 or 9.' : null),
}

export const modules: Record<Exclude<CollectionName, 'clients'>, ModuleDef> = {
  kyc: {
    id: 'kyc', title: 'KYC', snoLabel: 'S.No', sort: { field: 'sent_on', desc: true },
    filters: ['remarks'], importable: true,
    fields: [
      client('Name'),
      { name: 'online_bse', label: 'Online(Through BSE Portal)', type: 'yesno' },
      { name: 'offline_amc', label: 'Offline(Sent Through AMC)', type: 'yesno' },
      { name: 'pan', label: 'PAN no', type: 'text', required: true, hint: 'Format AAAAA9999A' },
      { name: 'sent_on', label: 'Sent on', type: 'date', hint: 'Updates the client\'s KYC(Date)' },
      { name: 'kyc_validated_date', label: 'KYC Validated Date', type: 'date' },
      { name: 'remarks', label: 'Remarks', type: 'select', options: ['Completed', 'Pending', 'Rejected'] },
    ],
    compute: (v, changed) => {
      if (changed === 'online_bse' && v.online_bse === 'Yes') return { ...v, offline_amc: '' }
      if (changed === 'offline_amc' && v.offline_amc === 'Yes') return { ...v, online_bse: '' }
      if (changed === 'pan') return { ...v, pan: String(v.pan ?? '').toUpperCase() }
      return v
    },
    validate: v => {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(String(v.pan ?? ''))) return 'PAN no must look like AAAAA9999A.'
      if (v.online_bse !== 'Yes' && v.offline_amc !== 'Yes') return 'Tick either Online (BSE Portal) or Offline (AMC).'
      if (v.sent_on && v.kyc_validated_date && String(v.kyc_validated_date) < String(v.sent_on)) return 'KYC Validated Date cannot be before Sent on.'
      return null
    },
  },
  bse_list: {
    id: 'bse_list', title: 'BSE Registration', snoLabel: 'S NO', sort: { field: 'date', desc: true },
    filters: ['mail_accept', 'bse_form', 'bse_nominee'], importable: true,
    fields: [
      { name: 'date', label: 'DATE', type: 'date' },
      client(),
      { name: 'bse_nominee', label: 'BSE / NOMINEE', type: 'select', options: ['BSE + Nominee', 'BSE (Nominee Opt-out)'] },
      { name: 'mail_accept', label: 'MAIL ACCEPT', type: 'select', options: ['Accepted', 'Pending'] },
      { name: 'bse_form', label: 'BSE FORM', type: 'select', options: ['Signed & Received', 'Sent to client'] },
      { name: 'form_uploaded_date', label: 'FORM UPLOADED DATE', type: 'date', hint: 'Updates the client\'s BSE (Date)' },
      { name: 'remarks', label: 'Remarks', type: 'select', options: ['Completed', 'Awaiting client mail acceptance'] },
    ],
  },
  mandates: {
    id: 'mandates', title: 'Mandate (OTM)', snoLabel: 'CLIENT S.NO', snoLast: true, sort: { field: 'date', desc: true },
    filters: ['mode', 'status', 'activation'], importable: true,
    fields: [
      { name: 'date', label: 'DATE', type: 'date', hint: 'Updates the client\'s OTM(Date)' },
      client(),
      { name: 'mode', label: 'NET BANKING/ PHYSICAL', type: 'select', options: ['Net Banking', 'Physical'] },
      { name: 'amount', label: 'AMOUNT', type: 'money', hint: 'OTM limit for the client\'s SIPs' },
      { name: 'status', label: 'STATUS', type: 'select', options: opts.approval },
      { name: 'activation', label: 'ACTIVATION', type: 'select', options: ['SIP', 'Lumpsum', 'STP', 'SWP'] },
    ],
  },
  offline_sip_ls: {
    id: 'offline_sip_ls', title: 'Offline SIP / LS', snoLabel: 'SI No', sort: { field: 'bse_onboarding', desc: true },
    filters: ['sip_ls', 'amc', 'follow_up'], importable: true,
    defaults: () => ({ sip_ls: 'SIP', sip_end_date: PERPETUAL }),
    fields: [
      { name: 'month', label: 'MONTH', type: 'text', hint: 'Auto from BSE ONBOARDING' },
      { name: 'bse_onboarding', label: 'BSE ONBOARDING', type: 'date' },
      client(),
      { name: 'amc', label: 'AMC', type: 'select', options: opts.amc },
      { name: 'fund_name', label: 'FUND NAME', type: 'select', required: true },
      { name: 'sip_ls', label: 'SIP LS', type: 'select', options: ['SIP', 'LS'], required: true },
      { name: 'sent_on', label: 'SENT ON', type: 'date' },
      { name: 'folio_created_on', label: 'FOLIO CREATED ON', type: 'date' },
      { name: 'ls_amount', label: 'LS AMOUNT', type: 'money', showIf: v => v.sip_ls === 'LS' },
      { name: 'sip_amount', label: 'SIP AMOUNT', type: 'money', showIf: v => v.sip_ls === 'SIP' },
      { name: 'sip_date', label: 'SIP DATE', type: 'day', showIf: v => v.sip_ls === 'SIP' },
      { name: 'sip_start_date', label: 'SIP START DATE', type: 'date', showIf: v => v.sip_ls === 'SIP' },
      { name: 'sip_end_date', label: 'SIP END DATE', type: 'date', showIf: v => v.sip_ls === 'SIP', hint: '01-12-2099 = until cancelled' },
      { name: 'follow_up', label: 'FOLLOW UP', type: 'select', options: ['Active', 'Units allotted', 'Closed'] },
      { name: 'otm_limit', label: 'OTM LIMIT', type: 'money', showIf: v => v.sip_ls === 'SIP' },
    ],
    compute: (v, changed) => {
      if (changed === 'bse_onboarding') {
        const d = dateOnly(v.bse_onboarding)
        return { ...v, month: d ? MONTHS[Number(d.slice(5, 7)) - 1] : '' }
      }
      if (changed === 'sip_ls' && v.sip_ls === 'SIP' && !v.sip_end_date) return { ...v, sip_end_date: PERPETUAL }
      return v
    },
    validate: v => {
      if (v.sip_ls === 'LS' && !Number(v.ls_amount)) return 'Enter the LS AMOUNT.'
      if (v.sip_ls === 'SIP' && !Number(v.sip_amount)) return 'Enter the SIP AMOUNT.'
      return null
    },
  },
  online_sip: {
    id: 'online_sip', title: 'Online SIP', snoLabel: 'S.NO', sort: { field: 'regn_date', desc: true },
    filters: ['placed_thro', 'follow'], importable: true,
    defaults: () => ({ sip_end_date: PERPETUAL, follow: 'Active' }),
    fields: [
      client(),
      { name: 'regn_date', label: 'REGN DATE', type: 'date' },
      { name: 'fund_name', label: 'FUND NAME', type: 'select', required: true },
      { name: 'placed_thro', label: 'PLACED THRO', type: 'select', options: ['BSE StAR MF', 'WEALTH ELITE'] },
      { name: 'folio_created', label: 'FOLIO CREATED', type: 'date' },
      { name: 'sip_date', label: 'SIP DATE', type: 'day' },
      { name: 'sip_amount', label: 'SIP AMOUNT', type: 'money', required: true },
      { name: 'sip_start_date', label: 'SIP START DATE', type: 'date' },
      { name: 'sip_end_date', label: 'SIP END DATE', type: 'date', hint: '01-12-2099 = until cancelled' },
      { name: 'follow', label: 'FOLLOW', type: 'select', options: ['Active', 'Paused', 'Cancelled'] },
    ],
  },
  online_ls: {
    id: 'online_ls', title: 'Online Lumpsum', snoLabel: 'S.NO', sort: { field: 'regn_date', desc: true },
    filters: ['ls_nfo', 'status'], importable: true,
    defaults: () => ({ ls_nfo: 'LS', status: 'Approved' }),
    fields: [
      { name: 'regn_date', label: 'REGN DATE', type: 'date' },
      client(),
      { name: 'fund_name', label: 'FUND NAME', type: 'select', required: true },
      { name: 'ls_nfo', label: 'LS/NFO', type: 'select', options: ['LS', 'NFO'] },
      { name: 'amount', label: 'AMOUNT', type: 'money', required: true },
      { name: 'folio_created', label: 'FOLIO CREATED', type: 'date' },
      { name: 'status', label: 'STATUS', type: 'select', options: opts.approval },
    ],
  },
  stp: {
    id: 'stp', title: 'STP', snoLabel: 'SI No', sort: { field: 'date_of_initiation', desc: true },
    filters: ['amc', 'status', 'mode_of_registration'], importable: true,
    defaults: () => ({ status: 'Active', follow_up: 'Instalments running' }),
    fields: [
      client(),
      { name: 'date_of_initiation', label: 'DATE of Initiation', type: 'date' },
      { name: 'amc', label: 'AMC', type: 'select', options: opts.amc },
      { name: 'from_fund', label: 'From', type: 'select', required: true },
      { name: 'to_fund', label: 'To', type: 'select', required: true },
      { name: 'fund_name', label: 'FUND NAME', type: 'text', hint: 'Auto: From (TO) To', hideInTable: true },
      { name: 'amount', label: 'AMOUNT', type: 'money' },
      { name: 'start_date', label: 'Start Date', type: 'date' },
      { name: 'folio_created_date', label: 'Folio Created Date', type: 'date' },
      { name: 'no_of_instalments', label: 'No of Instalments', type: 'select', options: ['6 Months', '12 Months', '24 Months', '20 Weeks', '26 Weeks'], hint: 'e.g. 24 Months or 20 Weeks' },
      { name: 'mode_of_registration', label: 'Mode of Registration', type: 'select', options: opts.mode },
      { name: 'status', label: 'STATUS', type: 'select', options: ['Active', 'Completed'] },
      { name: 'stp_end_date', label: 'STP End Date', type: 'date', hint: 'Auto: Start Date + instalments' },
      { name: 'follow_up', label: 'Follow Up', type: 'select', options: ['Instalments running', 'Closed'] },
    ],
    compute: (v, changed) => {
      let next = v
      if (changed === 'from_fund' || changed === 'to_fund') {
        next = { ...next, fund_name: next.from_fund && next.to_fund ? `${next.from_fund} (TO) ${next.to_fund}` : '' }
      }
      if (changed === 'start_date' || changed === 'no_of_instalments') {
        const end = addPeriod(dateOnly(next.start_date), String(next.no_of_instalments ?? ''))
        if (end) next = { ...next, stp_end_date: end }
      }
      return next
    },
    validate: v => (v.from_fund && v.from_fund === v.to_fund ? 'From and To must be different funds.' : null),
  },
  swp: {
    id: 'swp', title: 'SWP', snoLabel: 'S.NO', sort: { field: 'date', desc: true },
    filters: ['amc', 'status', 'mode_of_registration'], importable: true,
    defaults: () => ({ status: 'Active' }),
    fields: [
      { name: 'date', label: 'DATE', type: 'date' },
      client(),
      { name: 'amc', label: 'AMC', type: 'select', options: opts.amc },
      { name: 'fund_name', label: 'FUND NAME', type: 'select', required: true },
      { name: 'amount', label: 'AMOUNT', type: 'money' },
      { name: 'swp_date', label: 'SWP DATE', type: 'date' },
      { name: 'folio_created', label: 'FOLIO CREATED', type: 'date' },
      { name: 'status', label: 'STATUS', type: 'select', options: ['Active', 'Stopped'] },
      { name: 'mode_of_registration', label: 'Mode of Registration', type: 'select', options: ['BSE Online', 'Offline (AMC)'] },
      { name: 'end_date', label: 'END DATE', type: 'date' },
    ],
  },
  sip_step_up: {
    id: 'sip_step_up', title: 'SIP Step Up', snoLabel: 'SL.NO', sort: { field: 'date', desc: true },
    filters: ['topup_frequency', 'status'], importable: true,
    defaults: () => ({ end_date: PERPETUAL, status: 'Registered' }),
    fields: [
      { name: 'date', label: 'DATE', type: 'date' },
      client(),
      { name: 'fund_name', label: 'FUND NAME', type: 'select', required: true },
      { name: 'sip_topup_amount', label: 'SIP TOPUP AMOUNT', type: 'money' },
      { name: 'topup_frequency', label: 'TOPUP FREQUENCY', type: 'select', options: ['Half-Yearly', 'Annually'] },
      { name: 'start_date', label: 'START DATE', type: 'date' },
      { name: 'end_date', label: 'END DATE', type: 'date' },
      { name: 'status', label: 'STATUS', type: 'select', options: ['Registered', 'Active', 'Stopped'] },
    ],
  },
  fixed_deposits: {
    id: 'fixed_deposits', title: 'Fixed Deposits', snoLabel: 'S.NO', sort: { field: 'sent_date', desc: true },
    filters: ['scheme', 'receipt_status'], importable: true,
    fields: [
      { name: 'issuer', label: 'Issuer', type: 'select', options: ['Bajaj', 'Shriram', 'Sundaram'], required: true, formOnly: true },
      { name: 'sent_date', label: 'SENT DATE', type: 'date' },
      client(),
      { name: 'fd_name', label: 'FD NAME', type: 'select', options: ['Bajaj Finance Ltd', 'Shriram Finance Ltd', 'Sundaram Finance Limited'] },
      { name: 'amount', label: 'AMOUNT', type: 'money', required: true },
      { name: 'deposit_no', label: 'DEPOSIT NO', type: 'text', required: true },
      { name: 'interest', label: 'INTEREST', type: 'percent' },
      { name: 'tenure_months', label: 'TENNURE', type: 'number', hint: 'In months', parse: months },
      { name: 'scheme', label: 'SCHEME', type: 'select', options: ['Cumulative', 'Non-cumulative', 'Fixed'] },
      { name: 'maturity_date', label: 'MATURITY DATE', type: 'date', hint: 'Auto: SENT DATE + TENNURE' },
      { name: 'receipt_status', label: 'RECEIPT RECEIVED', type: 'select', options: ['Received', 'Received (e-receipt)', 'Pending'], parse: receiptStatus },
      { name: 'receipt_date', label: 'RECEIPT DATE', type: 'date', aliases: ['RECEIPT RECEIVED'], parse: receiptDate },
      { name: 'pre_closed_date', label: 'Pre closed Date', type: 'date' },
    ],
    compute: (v, changed) => {
      if (changed === 'issuer') {
        const names: Record<string, string> = { Bajaj: 'Bajaj Finance Ltd', Shriram: 'Shriram Finance Ltd', Sundaram: 'Sundaram Finance Limited' }
        return names[String(v.issuer)] ? { ...v, fd_name: names[String(v.issuer)] } : v
      }
      if (changed === 'sent_date' || changed === 'tenure_months') {
        const end = addMonths(dateOnly(v.sent_date), Number(v.tenure_months) || 0)
        if (end && Number(v.tenure_months)) return { ...v, maturity_date: end }
      }
      return v
    },
  },
  insurance: {
    id: 'insurance', title: 'Insurance', snoLabel: 'S.no', sort: { field: 'period_to' },
    filters: ['type', 'policy_document'],
    defaults: () => ({ members: [], policy_document: 'Received' }),
    fields: [
      { name: 'type', label: 'TYPE', type: 'select', options: ['Health - Individual (Care Health)', 'Health - Family Floater (Star Health)', 'Health - Family Floater (Niva Bupa)', 'Health - Senior Citizen (Star Health)', 'Term Life (HDFC Life)'], full: true },
      { name: 'policy_number', label: 'Policy number', type: 'text', required: true },
      client('Customer Name'),
      { name: 'ph_no', label: 'Ph.No', type: 'text' },
      { name: 'customer_id_no', label: 'Customer ID no', type: 'text' },
      { name: 'coverage_limit', label: 'Coverage limit', type: 'money' },
      { name: 'premium_amt', label: 'Premium AMT', type: 'money' },
      { name: 'period_from', label: 'Period From', type: 'date' },
      { name: 'period_to', label: 'Period To', type: 'date', hint: 'Auto: From + 1 year − 1 day' },
      { name: 'policy_document', label: 'Policy document', type: 'select', options: ['Received', 'Pending'] },
      { name: 'members', label: 'Other insured members', type: 'members', full: true },
    ],
    compute: (v, changed) => {
      if (changed === 'period_from' && dateOnly(v.period_from)) {
        const end = addMonths(dateOnly(v.period_from), 12, -1)
        return { ...v, period_to: end }
      }
      return v
    },
    validate: v => (v.ph_no && !/^\d{10}$/.test(String(v.ph_no)) ? 'Ph.No must be a 10-digit mobile number.' : null),
  },
  nps: {
    id: 'nps', title: 'NPS', snoLabel: 'S.NO', sort: { field: 'sent_date', desc: true },
    filters: ['online_offline', 'forms', 'status'], importable: true,
    defaults: () => ({ status: 'Active' }),
    fields: [
      client(),
      { name: 'online_offline', label: 'ONLINE/OFFLINE', type: 'select', options: ['Online', 'Offline'] },
      { name: 'sent_date', label: 'SENT DATE', type: 'date' },
      { name: 'forms', label: 'FORMS', type: 'select', options: ['New Registration', 'Add Purchase'] },
      { name: 'status', label: 'STATUS', type: 'select', options: ['Active', 'Pending'] },
    ],
  },
}

export const moduleDef = (id: CollectionName): ModuleDef => (id === 'clients' ? clientModule : modules[id])

/** The 8 onboarding steps of the client master, in order. */
export const ONBOARDING_STEPS: { field: string; label: string }[] = [
  { field: 'kyc_date', label: 'KYC' },
  { field: 'document_date', label: 'Document' },
  { field: 'data_sheet_date', label: 'Data Sheet' },
  { field: 'bse_date', label: 'BSE' },
  { field: 'otm_date', label: 'OTM' },
  { field: 'order_date', label: 'Order' },
  { field: 'folio_start_date', label: 'Folio Start' },
  { field: 'statement_date', label: 'Statement' },
]
