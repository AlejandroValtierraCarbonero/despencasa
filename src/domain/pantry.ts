export const categories = ['Alimentación', 'Limpieza'] as const
export type Category = (typeof categories)[number]

export interface PantryItem {
  id: string
  name: string
  category: Category
  quantity: number
  unit: string
  minimum: number
  purchaseQuantity?: number | null
}

export function needsRestocking(item: PantryItem) {
  return item.quantity <= item.minimum
}

export function quantityToRestock(item: PantryItem) {
  if (item.purchaseQuantity !== undefined && item.purchaseQuantity !== null) {
    return item.purchaseQuantity
  }
  return Math.max(1, item.minimum + 1 - item.quantity)
}
