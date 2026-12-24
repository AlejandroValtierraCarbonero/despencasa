import { describe, expect, it } from 'vitest'
import {
  loadDeletedPantryItems,
  loadPantryItems,
  saveDeletedPantryItems,
  savePantryItems,
} from '../src/services/pantryStorage'
import type { PantryItem } from '../src/domain/pantry'

class MemoryStorage implements Storage {
  private values = new Map<string, string>()

  get length() {
    return this.values.size
  }

  clear() {
    this.values.clear()
  }

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null
  }

  removeItem(key: string) {
    this.values.delete(key)
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }
}

const item: PantryItem = {
  id: '1',
  name: 'Detergente',
  category: 'Limpieza',
  quantity: 1,
  unit: 'botellas',
  minimum: 2,
  purchaseQuantity: 6,
}

describe('persistencia de despensa', () => {
  it('devuelve una lista vacía cuando no hay datos guardados', () => {
    expect(loadPantryItems(new MemoryStorage())).toEqual([])
  })

  it('guarda y carga el inventario', () => {
    const storage = new MemoryStorage()
    savePantryItems(storage, [item])
    expect(loadPantryItems(storage)).toEqual([item])
  })

  it('guarda y carga el historial eliminado por separado', () => {
    const storage = new MemoryStorage()
    saveDeletedPantryItems(storage, [item])
    expect(loadDeletedPantryItems(storage)).toEqual([item])
  })

  it('rechaza datos que no respetan el formato de producto', () => {
    const storage = new MemoryStorage()
    storage.setItem('despencasa.items.v1', JSON.stringify([{ ...item, quantity: -1 }]))
    expect(() => loadPantryItems(storage)).toThrow('El inventario guardado no tiene un formato válido.')
  })

  it('rechaza categorías ya existentes no reconocidas', () => {
    const storage = new MemoryStorage()
    storage.setItem('despencasa.items.v1', JSON.stringify([{ ...item, category: 'Otros' }]))
    expect(() => loadPantryItems(storage)).toThrow('El inventario guardado no tiene un formato válido.')
  })

  it('acepta datos antiguos sin cantidad de compra configurada', () => {
    const storage = new MemoryStorage()
    const { purchaseQuantity, ...legacyItem } = item
    storage.setItem('despencasa.items.v1', JSON.stringify([legacyItem]))
    expect(loadPantryItems(storage)).toEqual([legacyItem])
  })

  it('rechaza cantidades de compra menores que uno', () => {
    const storage = new MemoryStorage()
    storage.setItem('despencasa.items.v1', JSON.stringify([{ ...item, purchaseQuantity: 0 }]))
    expect(() => loadPantryItems(storage)).toThrow('El inventario guardado no tiene un formato válido.')
  })

  it('rechaza JSON inválido', () => {
    const storage = new MemoryStorage()
    storage.setItem('despencasa.items.v1', '{')
    expect(() => loadPantryItems(storage)).toThrow()
  })
})
