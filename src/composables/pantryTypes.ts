import type { Category } from '../domain/pantry'

export type CategoryFilter = 'Todo' | 'Por reponer' | Category

export interface ItemForm {
  name: string
  category: Category
  quantity: number | null
  unit: string
  minimum: number | null
  purchaseQuantity: number | null
}
