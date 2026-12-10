import styled, { css } from 'styled-components'
import { Button } from '../common/Button'

/* ---------- Tabs (TabbedScreen) ---------- */

export const Tabs = styled.div`
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--border);
`

export const Tab = styled.button<{ $active: boolean }>`
  position: relative;
  padding: 10px 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  color: ${({ $active }) => ($active ? 'var(--primary-dark)' : 'var(--text-2)')};
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;

  &:hover { color: ${({ $active }) => ($active ? 'var(--primary-dark)' : 'var(--primary)')}; }

  b {
    min-width: 22px;
    padding: 1px 7px;
    border-radius: 99px;
    background: ${({ $active }) => ($active ? 'var(--gold)' : 'var(--surface-2)')};
    color: ${({ $active }) => ($active ? 'var(--primary-dark)' : 'var(--text-2)')};
    font-size: 10px;
    text-align: center;
  }

  ${({ $active }) => $active && css`
    &::after { content: ''; position: absolute; left: 8px; right: 8px; bottom: -1px; height: 3px; border-radius: 3px 3px 0 0; background: var(--gold); }
  `}
`

export const TabSummary = styled.div`
  margin: -2px 0 14px;
  color: var(--text-2);
  font-size: 12px;

  strong { color: var(--primary-dark); }
`

/* ---------- Module table ---------- */

export const Toolbar = styled.div`
  padding: 14px 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid #edf1f5;
`

export const FilterSelect = styled.select`
  height: 38px;
  max-width: 220px;
  padding: 0 10px;
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  background: white;
  color: var(--text);
  font-size: 12px;
`

export const RowCount = styled.span`
  color: var(--muted);
  font-size: 11px;
`

export const ToolbarActions = styled.div`
  margin-left: auto;
  display: flex;
  gap: 7px;

  @media (max-width: 840px) { margin-left: 0; }
`

export const TableCard = styled.section<{ $inClient?: boolean }>`
  .search { width: 240px; }
  ${({ $inClient }) => $inClient && css`${Toolbar} { padding: 10px 14px; }`}

  th.sortable { cursor: pointer; user-select: none; font-size: 9px; }
  th.sortable:hover { color: var(--primary); }
  td { height: 44px; font-size: 11.5px; color: var(--text); }
  .module-badge { font-size: 10px; }
`

/* ---------- Record form and Excel import ---------- */

export const Req = styled.em`
  color: var(--danger);
  font-style: normal;
`

export const Hint = styled.small`
  display: block;
  margin-top: 4px;
  color: var(--muted);
  font-size: 10.5px;
`

const formMessage = `
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12px;
`

export const FormError = styled.p`
  ${formMessage}
  background: #fdecec;
  color: #a82e2e;
`

export const FormWarning = styled.p`
  ${formMessage}
  background: #fff4df;
  color: #8a5800;
`

export const DangerButton = styled(Button)`
  && { color: var(--danger); }
  &&:hover { background: #fdecec; }
`

export const Members = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const MemberRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 38px;
  gap: 8px;
`

export const ImportList = styled.div`
  margin: 18px 0 10px;
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: 8px;

  & > div { padding: 7px 12px; display: flex; gap: 12px; align-items: baseline; border-bottom: 1px solid #edf1f4; font-size: 12px; }
  & > div.import-bad { background: #fffafa; }
  span { width: 56px; color: var(--muted); }
  em { color: var(--danger); font-style: normal; }
`
