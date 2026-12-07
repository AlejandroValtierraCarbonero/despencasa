import { computed, reactive, ref } from 'vue'
import { quantityToRestock, type PantryItem } from '../domain/pantry'
import type { CategoryFilter } from './pantryTypes'
import { usePantryForm } from './usePantryForm'
import { usePantryStorage } from './usePantryStorage'

interface SnackbarState {
  open: boolean
  text: string
  color: string
  undo: (() => void) | null
}

export function usePantry() {
  const items = ref<PantryItem[]>([])
  const deletedItems = ref<PantryItem[]>([])
  const search = ref('')
  const activeFilter = ref<CategoryFilter>('Todo')
  const deleteDialogOpen = ref(false)
  const itemToDelete = ref<PantryItem | null>(null)
  const snackbar = reactive<SnackbarState>({
    open: false,
    text: '',
    color: 'success',
    undo: null,
  })

  const foodCount = computed(() => items.value.filter(item => item.category === 'Alimentación').length)
  const cleaningCount = computed(() => items.value.filter(item => item.category === 'Limpieza').length)
  const lowStockCount = computed(
    () => items.value.filter(item => item.quantity < item.minimum).length,
  )
  const filteredItems = computed(() => {
    const query = search.value.trim().toLocaleLowerCase('es')

    return items.value
      .filter(item => {
        if (activeFilter.value === 'Todo') return true
        if (activeFilter.value === 'Por reponer') return item.quantity < item.minimum
        return item.category === activeFilter.value
      })
      .filter(item => item.name.toLocaleLowerCase('es').includes(query))
      .sort((left, right) => left.name.localeCompare(right.name, 'es'))
  })

  function formatCount(count: number) {
    return `${count} ${count === 1 ? 'producto' : 'productos'}`
  }

  function showMessage(text: string, color = 'success') {
    snackbar.text = text
    snackbar.color = color
    snackbar.undo = null
    snackbar.open = true
  }

  function showUndoMessage(text: string, undo: () => void) {
    snackbar.text = text
    snackbar.color = 'success'
    snackbar.undo = undo
    snackbar.open = true
  }

  function undoLastAction() {
    snackbar.undo?.()
    snackbar.undo = null
    snackbar.open = false
  }

  usePantryStorage(items, deletedItems, showMessage)
  const pantryForm = usePantryForm(items, deletedItems, showMessage)

  function changeQuantity(item: PantryItem, amount: number) {
    item.quantity = Math.max(0, item.quantity + amount)
  }

  function markPurchased(item: PantryItem) {
    const previousQuantity = item.quantity
    const purchasedQuantity = quantityToRestock(item)
    item.quantity = previousQuantity + purchasedQuantity
    showUndoMessage(
      `Compra registrada: ${purchasedQuantity} ${item.unit} de ${item.name}.`,
      () => {
        item.quantity = previousQuantity
      },
    )
  }

  function openDeleteDialog(item: PantryItem) {
    itemToDelete.value = item
    deleteDialogOpen.value = true
  }

  function cancelDelete() {
    deleteDialogOpen.value = false
    itemToDelete.value = null
  }

  function confirmDelete() {
    if (!itemToDelete.value) return

    const item = itemToDelete.value
    const otherDeletedItems = deletedItems.value.filter(
      deleted => deleted.name.toLocaleLowerCase('es') !== item.name.toLocaleLowerCase('es'),
    )
    deletedItems.value = [{ ...item }, ...otherDeletedItems]
    items.value = items.value.filter(current => current.id !== item.id)
    deleteDialogOpen.value = false
    itemToDelete.value = null
    showMessage(`${item.name} se ha eliminado.`)
  }

  return {
    ...pantryForm,
    activeFilter,
    cancelDelete,
    changeQuantity,
    cleaningCount,
    confirmDelete,
    deleteDialogOpen,
    filteredItems,
    foodCount,
    formatCount,
    itemToDelete,
    items,
    lowStockCount,
    markPurchased,
    openDeleteDialog,
    search,
    snackbar,
    undoLastAction,
  }
}
