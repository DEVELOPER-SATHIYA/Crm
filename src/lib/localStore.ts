import demoData from '../data/demoData.json'
import { COLLECTIONS } from '../data/schema'
import type { CollectionName, Rec, Values } from '../types/crm.types'

const STORAGE_KEY = 'fastrak-crm-demo-v1'

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export type LocalData = Record<CollectionName, Rec[]>

const loadedSeed = (): LocalData => {
  const seed = demoData as unknown as Partial<LocalData>
  return Object.fromEntries(COLLECTIONS.map(name => [name, clone(seed[name] ?? [])])) as unknown as LocalData
}

export function loadLocalData(): LocalData {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) {
      const seed = loadedSeed()
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(saved) as Partial<LocalData>
    return Object.fromEntries(COLLECTIONS.map(name => [name, Array.isArray(parsed[name]) ? parsed[name]! : []])) as unknown as LocalData
  } catch {
    return loadedSeed()
  }
}

export function saveLocalData(data: LocalData): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function stamp(record: Rec): Rec {
  const now = new Date().toISOString()
  return { ...record, updated: now, created: record.created ?? now }
}

export function createLocalRecord(data: LocalData, name: CollectionName, payload: Values): Rec {
  const id = `${name}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
  const record = stamp({ id, ...payload })
  data[name] = [...data[name], record]
  saveLocalData(data)
  return clone(record)
}

export function updateLocalRecord(data: LocalData, name: CollectionName, id: string, payload: Values): Rec {
  const index = data[name].findIndex(record => record.id === id)
  if (index < 0) throw new Error('This record no longer exists.')
  const record = stamp({ ...data[name][index], ...payload })
  data[name] = data[name].map((row, rowIndex) => rowIndex === index ? record : row)
  saveLocalData(data)
  return clone(record)
}

export function deleteLocalRecord(data: LocalData, name: CollectionName, id: string): void {
  if (name === 'clients') {
    const linked = COLLECTIONS
      .filter(collection => collection !== 'clients')
      .some(collection => data[collection].some(record => String(record.client ?? '') === id))
    if (linked) throw new Error('This client still has linked records. Delete those first.')
  }
  data[name] = data[name].filter(record => record.id !== id)
  saveLocalData(data)
}

