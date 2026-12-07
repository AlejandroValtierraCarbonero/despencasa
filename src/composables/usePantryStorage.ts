import { onMounted, watch, type Ref } from 'vue'
import type { PantryItem } from '../domain/pantry'
import {
  loadDeletedPantryItems,
  loadPantryItems,
  saveDeletedPantryItems,
  savePantryItems,
} from '../services/pantryStorage'

export function usePantryStorage(
  items: Ref<PantryItem[]>,
  deletedItems: Ref<PantryItem[]>,
  showMessage: (text: string, color?: string) => void,
) {
  let storageReady = false
  let deletedStorageReady = false

  function loadItems() {
    try {
      items.value = loadPantryItems(localStorage)
      storageReady = true
    } catch (error) {
      items.value = []
      showMessage(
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
      showMessage(
        error instanceof Error
          ? error.message
          : 'No se pudo cargar el historial de productos eliminados.',
        'error',
      )
    } finally {
      deletedStorageReady = true
    }
  }

  watch(
    items,
    currentItems => {
      if (!storageReady) return
      try {
        savePantryItems(localStorage, currentItems)
      } catch {
        showMessage('No se pudieron guardar los cambios en este navegador.', 'error')
      }
    },
    { deep: true },
  )

  watch(
    deletedItems,
    currentItems => {
      if (!deletedStorageReady) return
      try {
        saveDeletedPantryItems(localStorage, currentItems)
      } catch {
        showMessage('No se pudo guardar el historial de productos eliminados.', 'error')
      }
    },
    { deep: true },
  )

  onMounted(() => {
    loadDeletedItems()
    loadItems()
  })
}
