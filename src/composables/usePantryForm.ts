import { computed, reactive, ref } from 'vue'
import type { PantryItem } from '../domain/pantry'
import type { ItemForm } from './pantryTypes'

const initialForm = (): ItemForm => ({
  name: '',
  category: 'Alimentación',
  quantity: 1,
  unit: 'unidades',
  minimum: 1,
  purchaseQuantity: null,
})

export function usePantryForm(
  items: { value: PantryItem[] },
  deletedItems: { value: PantryItem[] },
  showMessage: (text: string, color?: string) => void,
) {
  const dialogOpen = ref(false)
  const editingItemId = ref<string | null>(null)
  const form = reactive<ItemForm>(initialForm())

  const requiredRule = (value: unknown) =>
    (typeof value === 'string' && value.trim().length > 0) || 'Este campo es obligatorio'
  const nonNegativeRule = (value: unknown) =>
    (typeof value === 'number' && Number.isInteger(value) && value >= 0) ||
    'Introduce un número entero igual o mayor que cero'
  const deletedItemSuggestions = computed(() => {
    const query = form.name.trim().toLocaleLowerCase('es')
    if (!query) return []

    return deletedItems.value
      .filter(item => item.name.toLocaleLowerCase('es').includes(query))
      .sort((left, right) => left.name.localeCompare(right.name, 'es'))
      .slice(0, 8)
  })

  function openDialog() {
    editingItemId.value = null
    Object.assign(form, initialForm())
    dialogOpen.value = true
  }

  function openEditDialog(item: PantryItem) {
    editingItemId.value = item.id
    Object.assign(form, {
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      minimum: item.minimum,
      purchaseQuantity: item.purchaseQuantity ?? null,
    })
    dialogOpen.value = true
  }

  function handleNameInput(value: unknown) {
    if (typeof value === 'object' && value !== null && 'name' in value) {
      const suggestion = value as PantryItem
      form.name = suggestion.name
      form.category = suggestion.category
      form.unit = suggestion.unit
      form.minimum = suggestion.minimum
      form.purchaseQuantity = suggestion.purchaseQuantity ?? null
      return
    }

    form.name = typeof value === 'string' ? value : ''
    const typedName = form.name.trim().toLocaleLowerCase('es')
    if (!typedName) return

    const exactMatch = deletedItems.value.find(
      item => item.name.toLocaleLowerCase('es') === typedName,
    )
    if (exactMatch) {
      form.category = exactMatch.category
      form.unit = exactMatch.unit
      form.minimum = exactMatch.minimum
      form.purchaseQuantity = exactMatch.purchaseQuantity ?? null
    }
  }

  function saveItem() {
    if (form.quantity === null || form.minimum === null) return

    const wasEditing = editingItemId.value !== null
    const name = form.name.trim()
    const alreadyExists = items.value.some(
      item =>
        item.id !== editingItemId.value &&
        item.category === form.category &&
        item.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es'),
    )
    if (alreadyExists) {
      showMessage('Ya existe un producto con ese nombre en la categoría.', 'error')
      return
    }

    if (editingItemId.value !== null) {
      const item = items.value.find(current => current.id === editingItemId.value)
      if (item) {
        Object.assign(item, {
          name,
          category: form.category,
          quantity: form.quantity,
          unit: form.unit.trim() || 'unidades',
          minimum: form.minimum,
          purchaseQuantity: form.purchaseQuantity,
        })
      }
    } else {
      items.value.push({
        id: crypto.randomUUID(),
        name,
        category: form.category,
        quantity: form.quantity,
        unit: form.unit.trim() || 'unidades',
        minimum: form.minimum,
        purchaseQuantity: form.purchaseQuantity,
      })
    }

    editingItemId.value = null
    dialogOpen.value = false
    showMessage(wasEditing ? 'Producto actualizado.' : 'Producto añadido a la despensa.')
  }

  return {
    deletedItemSuggestions,
    dialogOpen,
    editingItemId,
    form,
    handleNameInput,
    nonNegativeRule,
    openDialog,
    openEditDialog,
    requiredRule,
    saveItem,
  }
}
