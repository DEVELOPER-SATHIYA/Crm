/** Full-width table row shown when a register has no (matching) records. */
export function EmptyRow({ colSpan, text = 'No records match your search.' }: { colSpan: number; text?: string }) {
  return (
    <tr className="empty-row">
      <td colSpan={colSpan}>{text}</td>
    </tr>
  )
}
