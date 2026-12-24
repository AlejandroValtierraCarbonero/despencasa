import { describe, expect, it } from 'vitest'
import { needsRestocking, quantityToRestock, type PantryItem } from '../src/domain/pantry'

function item(overrides: Partial<PantryItem> = {}): PantryItem {
  return {
    id: 'item-1',
    name: 'Arroz',
    category: 'Alimentación',
    quantity: 2,
    unit: 'paquetes',
    minimum: 2,
    ...overrides,
  }
}

describe('reglas de reposición', () => {
  it('considera por reponer una cantidad igual al mínimo', () => {
    expect(needsRestocking(item())).toBe(true)
  })

  it('considera por reponer una cantidad inferior al mínimo', () => {
    expect(needsRestocking(item({ quantity: 1 }))).toBe(true)
  })

  it('no considera por reponer una cantidad superior al mínimo', () => {
    expect(needsRestocking(item({ quantity: 3 }))).toBe(false)
  })

  it('calcula la compra necesaria para superar el mínimo', () => {
    expect(quantityToRestock(item({ quantity: 2, minimum: 4 }))).toBe(3)
  })

  it('compra al menos una unidad aunque falte poco', () => {
    expect(quantityToRestock(item({ quantity: 5, minimum: 4 }))).toBe(1)
  })

  it('no permite una cantidad negativa como resultado de compra', () => {
    expect(quantityToRestock(item({ quantity: 0, minimum: 0 }))).toBe(1)
  })

  it('usa la cantidad configurada de compra cuando existe', () => {
    expect(quantityToRestock(item({ quantity: 2, minimum: 4, purchaseQuantity: 6 }))).toBe(6)
  })

  it('mantiene el cálculo automático si la cantidad configurada no existe', () => {
    expect(quantityToRestock(item({ quantity: 2, minimum: 4, purchaseQuantity: null }))).toBe(3)
  })
})
