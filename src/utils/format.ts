/** Number and text formatting helpers. */

/** ₹ with Indian digit grouping; empty for 0. */
export const money = (value: unknown) => {
  const n = Number(value)
  return n ? `₹${n.toLocaleString('en-IN')}` : ''
}

/** ₹1.84 Cr / ₹58.2 L / ₹45,000. */
export const moneyCompact = (value: number) => {
  if (value >= 1e7) return `₹${+(value / 1e7).toFixed(2)} Cr`
  if (value >= 1e5) return `₹${+(value / 1e5).toFixed(1)} L`
  return `₹${value.toLocaleString('en-IN')}`
}

export const norm = (text: unknown) => String(text ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
