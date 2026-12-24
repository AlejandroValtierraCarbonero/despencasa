import { categories, type PantryItem } from '../domain/pantry'

const storageKey = 'despencasa.items.v1'
const deletedStorageKey = 'despencasa.deletedItems.v1'

export function loadPantryItems(storage: Storage): PantryItem[] {
  return loadItems(storage, storageKey, 'El inventario guardado no tiene un formato válido.')
}

export function loadDeletedPantryItems(storage: Storage): PantryItem[] {
  return loadItems(
    storage,
    deletedStorageKey,
    'El historial de productos eliminados no tiene un formato válido.',
  )
}

export function savePantryItems(storage: Storage, items: PantryItem[]) {
  storage.setItem(storageKey, JSON.stringify(items))
}

export function saveDeletedPantryItems(storage: Storage, items: PantryItem[]) {
  storage.setItem(deletedStorageKey, JSON.stringify(items))
}

function loadItems(storage: Storage, key: string, invalidDataMessage: string): PantryItem[] {
  const savedItems: unknown = JSON.parse(storage.getItem(key) ?? '[]')
  if (!Array.isArray(savedItems) || !savedItems.every(isPantryItem)) {
    throw new Error(invalidDataMessage)
  }
  return savedItems
}

function isPantryItem(value: unknown): value is PantryItem {
  if (!value || typeof value !== 'object') return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    (categories as readonly unknown[]).includes(item.category) &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 0 &&
    typeof item.unit === 'string' &&
    typeof item.minimum === 'number' &&
    Number.isInteger(item.minimum) &&
    item.minimum >= 0 &&
    (item.purchaseQuantity === undefined ||
      item.purchaseQuantity === null ||
      (typeof item.purchaseQuantity === 'number' &&
        Number.isInteger(item.purchaseQuantity) &&
        item.purchaseQuantity >= 1))
  )
}
