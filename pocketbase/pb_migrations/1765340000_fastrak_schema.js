/// <reference path="../pb_data/types.d.ts" />
/**
 * FasTrak CRM schema: the client master plus one collection per Excel sheet.
 * No login: every collection is open to anyone who can reach this server,
 * so run PocketBase only on the office network.
 */
migrate((app) => {
  const OPEN = { listRule: "", viewRule: "", createRule: "", updateRule: "", deleteRule: "" }
  const stamps = [
    { type: "autodate", name: "created", onCreate: true, onUpdate: false },
    { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
  ]
  const text = (name, required) => ({ type: "text", name, required: !!required })
  const date = (name, required) => ({ type: "date", name, required: !!required })
  const num = (name) => ({ type: "number", name })

  const clients = new Collection({
    type: "base",
    name: "clients",
    ...OPEN,
    fields: [
      { type: "number", name: "sno", required: true, onlyInt: true, min: 1 },
      text("name", true),
      date("kyc_date"), date("document_date"), date("data_sheet_date"), date("bse_date"), date("otm_date"),
      date("order_date"), date("statement_date"), text("app"), date("folio_start_date"),
      text("product"), text("tag"), text("nps"),
      ...stamps,
    ],
    indexes: [
      "CREATE UNIQUE INDEX idx_clients_sno ON clients (sno)",
      "CREATE UNIQUE INDEX idx_clients_name ON clients (name COLLATE NOCASE)",
    ],
  })
  app.save(clients)

  const client = () => ({
    type: "relation", name: "client", required: true, collectionId: clients.id, maxSelect: 1, cascadeDelete: false,
  })

  const defs = {
    kyc: {
      fields: [client(), text("online_bse"), text("offline_amc"), text("pan", true), date("sent_on"),
        date("kyc_validated_date"), text("remarks")],
      indexes: ["CREATE UNIQUE INDEX idx_kyc_pan ON kyc (pan COLLATE NOCASE)"],
    },
    bse_list: {
      fields: [client(), date("date"), text("bse_nominee"), text("mail_accept"), text("bse_form"),
        date("form_uploaded_date"), text("remarks")],
    },
    mandates: {
      fields: [client(), date("date"), text("mode"), num("amount"), text("status"), text("activation")],
    },
    offline_sip_ls: {
      fields: [client(), text("month"), date("bse_onboarding"), text("amc"), text("fund_name", true), text("sip_ls", true),
        date("sent_on"), date("folio_created_on"), num("ls_amount"), num("sip_amount"), num("sip_date"),
        date("sip_start_date"), date("sip_end_date"), text("follow_up"), num("otm_limit")],
    },
    online_sip: {
      fields: [client(), date("regn_date"), text("fund_name", true), text("placed_thro"), date("folio_created"),
        num("sip_date"), num("sip_amount"), date("sip_start_date"), date("sip_end_date"), text("follow")],
    },
    online_ls: {
      fields: [client(), date("regn_date"), text("fund_name", true), text("ls_nfo"), num("amount"),
        date("folio_created"), text("status")],
    },
    stp: {
      fields: [client(), date("date_of_initiation"), text("amc"), text("from_fund", true), text("to_fund", true),
        text("fund_name"), num("amount"), date("start_date"), date("folio_created_date"), text("no_of_instalments"),
        text("mode_of_registration"), text("status"), date("stp_end_date"), text("follow_up")],
    },
    swp: {
      fields: [client(), date("date"), text("amc"), text("fund_name", true), num("amount"), date("swp_date"),
        date("folio_created"), text("status"), text("mode_of_registration"), date("end_date")],
    },
    sip_step_up: {
      fields: [client(), date("date"), text("fund_name", true), num("sip_topup_amount"), text("topup_frequency"),
        date("start_date"), date("end_date"), text("status")],
    },
    fixed_deposits: {
      fields: [client(), text("issuer", true), date("sent_date"), text("fd_name"), num("amount"), text("deposit_no", true),
        num("interest"), num("tenure_months"), text("scheme"), date("maturity_date"), text("receipt_status"),
        date("receipt_date"), date("pre_closed_date")],
      indexes: ["CREATE UNIQUE INDEX idx_fd_deposit ON fixed_deposits (issuer, deposit_no)"],
    },
    insurance: {
      fields: [client(), text("type"), text("policy_number", true), text("ph_no"), text("customer_id_no"),
        num("coverage_limit"), num("premium_amt"), date("period_from"), date("period_to"), text("policy_document"),
        { type: "json", name: "members", maxSize: 200000 }],
      indexes: ["CREATE UNIQUE INDEX idx_ins_policy ON insurance (policy_number)"],
    },
    nps: {
      fields: [client(), text("online_offline"), date("sent_date"), text("forms"), text("status")],
    },
  }

  for (const [name, def] of Object.entries(defs)) {
    app.save(new Collection({
      type: "base",
      name,
      ...OPEN,
      fields: [...def.fields, ...stamps],
      indexes: def.indexes || [],
    }))
  }
}, (app) => {
  const names = ["nps", "insurance", "fixed_deposits", "sip_step_up", "swp", "stp", "online_ls", "online_sip",
    "offline_sip_ls", "mandates", "bse_list", "kyc", "clients"]
  for (const name of names) {
    try { app.delete(app.findCollectionByNameOrId(name)) } catch (_) { /* already gone */ }
  }
})
