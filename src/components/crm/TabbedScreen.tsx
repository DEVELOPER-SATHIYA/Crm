import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../layout/PageHeader'
import { useData } from '../../context/DataContext'
import { ModuleTable } from './ModuleTable'
import { Tab, TabSummary, Tabs } from './crm.styles'
import type { ModuleDef, Rec, Values } from '../../types/crm.types'

export interface TabDef {
  key: string
  label: string
  def: ModuleDef
  preset?: Values
  newDefaults?: Values
  /** Field names left out of this tab's table. */
  hiddenColumns?: string[]
  /** One-line summary shown under the tabs, e.g. totals. */
  summary?: (rows: Rec[]) => ReactNode
}

/** Screens 3–7: a page header, one tab per module, and the module table of the active tab. */
export function TabbedScreen({ title, text, tabs }: { title: string; text: string; tabs: TabDef[] }) {
  const [params, setParams] = useSearchParams()
  const { data } = useData()
  const active = tabs.find(t => t.key === params.get('tab')) ?? tabs[0]

  const rowsOf = (t: TabDef) => data[t.def.id].filter(r => Object.entries(t.preset ?? {}).every(([k, v]) => r[k] === v))

  return (
    <>
      <PageHeader title={title} text={text} />
      <Tabs role="tablist">
        {tabs.map(t => (
          <Tab key={t.key} role="tab" aria-selected={t === active} $active={t === active} onClick={() => setParams({ tab: t.key })}>
            {t.label}<b>{rowsOf(t).length}</b>
          </Tab>
        ))}
      </Tabs>
      {active.summary && <TabSummary>{active.summary(rowsOf(active))}</TabSummary>}
      <ModuleTable key={active.key} def={active.def} preset={active.preset} newDefaults={active.newDefaults} hiddenColumns={active.hiddenColumns} exportName={`${title} - ${active.label}`} />
    </>
  )
}
