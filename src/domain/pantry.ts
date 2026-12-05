export const categories = ['Alimentación', 'Limpieza'] as const
export type Category = (typeof categories)[number]

export interface PantryItem {
  id: string
  name: string
  category: Category
  quantity: number
  unit: string
  minimum: number
}

export type PantryItemDraft = Omit<PantryItem, 'id'>
export type CategoryFilter = 'Todo' | Category
