/// <reference path="../pb_data/types.d.ts" />
/**
 * Makes the client phone number mandatory. Any client still without one first gets a
 * dummy 10-digit mobile number (unique, starting with 9/8/7) so the rule can apply to every record.
 */
migrate((app) => {
  const records = app.findAllRecords("clients")
  const used = new Set(records.map((r) => String(r.get("phone") || "")).filter(Boolean))

  for (const record of records) {
    if (String(record.get("phone") || "").trim()) continue
    let seed = Number(record.get("sno")) * 7919 + 104729
    let phone
    do {
      seed = (seed * 48271) % 2147483647
      phone = String(9 - (seed % 3)) + String(100000000 + (seed % 900000000)).slice(-9)
    } while (used.has(phone))
    used.add(phone)
    record.set("phone", phone)
    app.save(record)
  }

  const clients = app.findCollectionByNameOrId("clients")
  const field = clients.fields.getByName("phone")
  field.required = true
  field.pattern = "^[6-9]\\d{9}$"
  app.save(clients)
}, (app) => {
  const clients = app.findCollectionByNameOrId("clients")
  const field = clients.fields.getByName("phone")
  field.required = false
  field.pattern = "^$|^[6-9]\\d{9}$"
  app.save(clients)
})
