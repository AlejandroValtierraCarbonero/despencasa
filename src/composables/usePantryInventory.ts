import { computed, onMounted, ref, watch } from 'vue'
import type { CategoryFilter, PantryItem, PantryItemDraft } from '../domain/pantry'
import {
  loadDeletedPantryItems,
  loadPantryItems,
  saveDeletedPantryItems,
  savePantryItems,
} from '../services/pantryStorage'

type Notify = (text: string, color?: string) => void

export function usePantryInventory(notify: Notify) {
  const storageReady = ref(false)
  const deletedStorageReady = ref(false)
  const items = ref<PantryItem[]>([])
  const deletedItems = ref<PantryItem[]>([])
  const search = ref('')
  const activeFilter = ref<CategoryFilter>('Todo')

  const foodCount = computed(
    () => items.value.filter(item => item.category === 'Alimentación').length,
  )
  const cleaningCount = computed(
    () => items.value.filter(item => item.category === 'Limpieza').length,
  )
  const lowStockCount = computed(
    () => items.value.filter(item => item.quantity <= item.minimum).length,
  )
  const filteredItems = computed(() => {
    const query = search.value.trim().toLocaleLowerCase('es')

    return items.value
      .filter(item => activeFilter.value === 'Todo' || item.category === activeFilter.value)
      .filter(item => item.name.toLocaleLowerCase('es').includes(query))
      .sort((left, right) => left.name.localeCompare(right.name, 'es'))
  })

  function loadItems() {
    try {
      items.value = loadPantryItems(localStorage)
      storageReady.value = true
    } catch (error) {
      items.value = []
      notify(
        error instanceof Error ? error.message : 'No se pudo cargar el inventario.',
        'error',
      )
    }
  }

  function loadDeletedItems() {
    try {
      deletedItems.value = loadDeletedPantryItems(localStorage)
    } catch (error) {
      deletedItems.value = []
      notify(
        error instanceof Error
          ? error.message
          : 'No se pudo cargar el historial de productos eliminados.',
        'error',
      )
    } finally {
      deletedStorageReady.value = true
    }
  }

  watch(
    items,
    currentItems => {
      if (!storageReady.value) return
      try {
        savePantryItems(localStorage, currentItems)
      } catch {
        notify('No se pudieron guardar los cambios en este navegador.', 'error')
      }
    },
    { deep: true },
  )

  watch(
    deletedItems,
    currentItems => {
      if (!deletedStorageReady.value) return
      try {
        saveDeletedPantryItems(localStorage, currentItems)
      } catch {
        notify('No se pudo guardar el historial de productos eliminados.', 'error')
      }
    },
    { deep: true },
  )

  function addItem(draft: PantryItemDraft): 'added' | 'duplicate' {
    const name = draft.name.trim()
    const alreadyExists = items.value.some(
      item =>
        item.category === draft.category &&
        item.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es'),
    )
    if (alreadyExists) return 'duplicate'

    items.value.push({
      id: crypto.randomUUID(),
      ...draft,
      name,
      unit: draft.unit.trim() || 'unidades',
    })
    return 'added'
  }

  function changeQuantity(item: PantryItem, amount: number) {
    item.quantity = Math.max(0, item.quantity + amount)
  }

  function deleteItem(item: PantryItem) {
    const otherDeletedItems = deletedItems.value.filter(
      deleted =>
        deleted.name.toLocaleLowerCase('es') !== item.name.toLocaleLowerCase('es'),
    )
    deletedItems.value = [{ ...item }, ...otherDeletedItems]
    items.value = items.value.filter(current => current.id !== item.id)
  }

  onMounted(() => {
    loadDeletedItems()
    loadItems()
  })

  return {
    activeFilter,
    addItem,
    changeQuantity,
    cleaningCount,
    deleteItem,
    deletedItems,
    filteredItems,
    foodCount,
    items,
    lowStockCount,
    search,
  }
}
