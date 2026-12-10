/// <reference path="../pb_data/types.d.ts" />
/**
 * Adds a contact number (phone) to the client master and fills it for every client:
 * the Ph.No from the client's insurance policy when there is one, otherwise a
 * placeholder 10-digit mobile number (replace it with the real one from the client).
 */
migrate((app) => {
  const clients = app.findCollectionByNameOrId("clients")
  if (!clients.fields.getByName("phone")) {
    clients.fields.add(new TextField({ name: "phone", max: 10, pattern: "^$|^[6-9]\\d{9}$" }))
    app.save(clients)
  }

  // Ph.No already captured on insurance policies, by client id.
  const fromInsurance = {}
  for (const policy of app.findAllRecords("insurance")) {
    const ph = String(policy.get("ph_no") || "").trim()
    const id = policy.get("client")
    if (/^[6-9]\d{9}$/.test(ph) && !fromInsurance[id]) fromInsurance[id] = ph
  }

  const used = new Set(Object.values(fromInsurance))
  for (const record of app.findAllRecords("clients")) {
    if (String(record.get("phone") || "").trim()) continue
    let phone = fromInsurance[record.id]
    if (!phone) {
      // Deterministic placeholder per client S.No, starting with 9/8/7, unique across clients.
      let seed = Number(record.get("sno")) * 7919 + 104729
      do {
        seed = (seed * 48271) % 2147483647
        phone = String(9 - (seed % 3)) + String(100000000 + (seed % 900000000)).slice(-9)
      } while (used.has(phone))
    }
    used.add(phone)
    record.set("phone", phone)
    app.save(record)
  }
}, (app) => {
  const clients = app.findCollectionByNameOrId("clients")
  clients.fields.removeByName("phone")
  app.save(clients)
})
