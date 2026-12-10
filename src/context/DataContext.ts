import { createContext, useContext } from 'react'
import type { CollectionName, Rec, Values } from '../types/crm.types'

export type ToastTone = 'success' | 'error' | 'warning'
export interface Toast { id: number; tone: ToastTone; text: string }

export interface CrmData {
  /** Every collection, loaded in full (the data set is small). */
  data: Record<CollectionName, Rec[]>
  loading: boolean
  /** Local demo storage problem. */
  error: string
  clientsById: Map<string, Rec>
  reload: (name?: CollectionName) => Promise<void>
  /** Creates (no id) or updates a record; runs the cross-module updates; throws a readable Error on failure. */
  save: (name: CollectionName, values: Values, id?: string, options?: { quiet?: boolean }) => Promise<Rec>
  remove: (name: CollectionName, id: string) => Promise<void>
  notify: (tone: ToastTone, text: string) => void
}

export const DataContext = createContext<CrmData | null>(null)

export const useData = (): CrmData => {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside <DataProvider>')
  return ctx
}
