<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { type Category, type PantryItem } from './domain/pantry'
import {
  loadDeletedPantryItems,
  loadPantryItems,
  saveDeletedPantryItems,
  savePantryItems,
} from './services/pantryStorage'
type CategoryFilter = 'Todo' | 'Por reponer' | Category

interface ItemForm {
  name: string
  category: Category
  quantity: number | null
  unit: string
  minimum: number | null
}

const storageReady = ref(false)
const deletedStorageReady = ref(false)
const items = ref<PantryItem[]>([])
const deletedItems = ref<PantryItem[]>([])
const search = ref('')
const activeFilter = ref<CategoryFilter>('Todo')
const dialogOpen = ref(false)
const deleteDialogOpen = ref(false)
const itemToDelete = ref<PantryItem | null>(null)
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const editingItemId = ref<string | null>(null)
const snackbar = reactive<{
  open: boolean
  text: string
  color: string
  undo: (() => void) | null
}>({ open: false, text: '', color: 'success', undo: null })
const form = reactive<ItemForm>({
  name: '',
  category: 'Alimentación',
  quantity: 1,
  unit: 'unidades',
  minimum: 1,
})

const requiredRule = (value: unknown) =>
  (typeof value === 'string' && value.trim().length > 0) || 'Este campo es obligatorio'
const nonNegativeRule = (value: unknown) =>
  (typeof value === 'number' && Number.isInteger(value) && value >= 0) ||
  'Introduce un número entero igual o mayor que cero'

const foodCount = computed(() => items.value.filter(item => item.category === 'Alimentación').length)
const cleaningCount = computed(() => items.value.filter(item => item.category === 'Limpieza').length)
const lowStockCount = computed(
  () => items.value.filter(item => item.quantity < item.minimum).length,
)

function formatCount(count: number) {
  return `${count} ${count === 1 ? 'producto' : 'productos'}`
}

const deletedItemSuggestions = computed(() => {
  const query = form.name.trim().toLocaleLowerCase('es')
  if (!query) return []

  return deletedItems.value
    .filter(item => item.name.toLocaleLowerCase('es').includes(query))
    .sort((left, right) => left.name.localeCompare(right.name, 'es'))
    .slice(0, 8)
})

const filteredItems = computed(() => {
  const query = search.value.trim().toLocaleLowerCase('es')

  return items.value
    .filter((item) => {
      if (activeFilter.value === 'Todo') return true
      if (activeFilter.value === 'Por reponer') return item.quantity < item.minimum
      return item.category === activeFilter.value
    })
    .filter(item => item.name.toLocaleLowerCase('es').includes(query))
    .sort((left, right) => left.name.localeCompare(right.name, 'es'))
})

function quantityToRestock(item: PantryItem) {
  return Math.max(1, item.minimum - item.quantity)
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

function loadItems() {
  try {
    items.value = loadPantryItems(localStorage)
    storageReady.value = true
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
      error instanceof Error ? error.message : 'No se pudo cargar el historial de productos eliminados.',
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
      showMessage('No se pudieron guardar los cambios en este navegador.', 'error')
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
      showMessage('No se pudo guardar el historial de productos eliminados.', 'error')
    }
  },
  { deep: true },
)

function openDialog() {
  editingItemId.value = null
  form.name = ''
  form.category = 'Alimentación'
  form.quantity = 1
  form.unit = 'unidades'
  form.minimum = 1
  dialogOpen.value = true
}

function openEditDialog(item: PantryItem) {
  editingItemId.value = item.id
  form.name = item.name
  form.category = item.category
  form.quantity = item.quantity
  form.unit = item.unit
  form.minimum = item.minimum
  dialogOpen.value = true
}

function applyDeletedSuggestion(item: PantryItem) {
  form.name = item.name
  form.category = item.category
  form.unit = item.unit
  form.minimum = item.minimum
}

function handleNameInput(value: unknown) {
  if (typeof value === 'object' && value !== null && 'name' in value) {
    applyDeletedSuggestion(value as PantryItem)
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
  }
}

async function saveItem() {
  const result = await formRef.value?.validate()
  if (!result?.valid || form.quantity === null || form.minimum === null) return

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

  if (editingItemId.value) {
    const item = items.value.find(current => current.id === editingItemId.value)
    if (item) {
      item.name = name
      item.category = form.category
      item.quantity = form.quantity
      item.unit = form.unit.trim() || 'unidades'
      item.minimum = form.minimum
    }
  } else {
    items.value.push({
      id: crypto.randomUUID(),
      name,
      category: form.category,
      quantity: form.quantity,
      unit: form.unit.trim() || 'unidades',
      minimum: form.minimum,
    })
  }

  editingItemId.value = null
  dialogOpen.value = false
  showMessage(wasEditing ? 'Producto actualizado.' : 'Producto añadido a la despensa.')
}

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
    deleted =>
      deleted.name.toLocaleLowerCase('es') !== item.name.toLocaleLowerCase('es'),
  )
  deletedItems.value = [{ ...item }, ...otherDeletedItems]
  items.value = items.value.filter(current => current.id !== item.id)
  deleteDialogOpen.value = false
  itemToDelete.value = null
  showMessage(`${item.name} se ha eliminado.`)
}

onMounted(() => {
  loadDeletedItems()
  loadItems()
})
</script>

<template>
  <v-app>
    <v-main>
      <main class="pantry-page">
        <header class="page-header">
          <div class="brand">
            <div class="brand-mark" aria-hidden="true">
              <v-icon icon="mdi-home-heart" size="26" />
            </div>
            <div>
              <p class="eyebrow">TU CASA, SIEMPRE A PUNTO</p>
              <h1>La despensa</h1>
              <p class="page-subtitle">Todo lo que tienes en casa, en un solo lugar.</p>
            </div>
          </div>
          <v-btn class="add-button" color="primary" prepend-icon="mdi-plus" @click="openDialog">
            Añadir producto
          </v-btn>
        </header>

        <section class="summary-grid" aria-label="Resumen de la despensa">
          <v-card
            class="summary-card low-stock-card"
            role="button"
            rounded="xl"
            tabindex="0"
            variant="flat"
            @click="activeFilter = 'Por reponer'"
            @keydown.enter.prevent="activeFilter = 'Por reponer'"
          >
            <div class="summary-icon food-icon"><v-icon icon="mdi-food-apple" /></div>
            <div>
              <p class="summary-label">Alimentación</p>
              <p class="summary-value">{{ formatCount(foodCount) }}</p>
            </div>
          </v-card>
          <v-card class="summary-card" rounded="xl" variant="flat">
            <div class="summary-icon cleaning-icon"><v-icon icon="mdi-spray-bottle" /></div>
            <div>
              <p class="summary-label">Limpieza</p>
              <p class="summary-value">{{ formatCount(cleaningCount) }}</p>
            </div>
          </v-card>
          <v-card class="summary-card" rounded="xl" variant="flat">
            <div class="summary-icon low-icon"><v-icon icon="mdi-clipboard-list-outline" /></div>
            <div>
              <p class="summary-label">Por reponer</p>
              <p class="summary-value">{{ formatCount(lowStockCount) }}</p>
            </div>
          </v-card>
        </section>

        <section class="inventory-section">
          <div class="inventory-heading">
            <div>
              <p class="eyebrow">
                {{ activeFilter === 'Por reponer' ? 'LISTA PARA LA COMPRA' : 'INVENTARIO DE CASA' }}
              </p>
              <h2>{{ activeFilter === 'Por reponer' ? 'Productos por reponer' : 'Productos' }}</h2>
            </div>
            <v-text-field
              v-model="search"
              :aria-label="activeFilter === 'Por reponer' ? 'Buscar producto por reponer' : 'Buscar producto'"
              class="search-field"
              density="comfortable"
              hide-details
              :placeholder="activeFilter === 'Por reponer' ? 'Buscar en la lista...' : 'Buscar producto...'"
              prepend-inner-icon="mdi-magnify"
              rounded="lg"
              variant="outlined"
            />
          </div>

          <v-tabs v-model="activeFilter" class="category-tabs" color="primary" hide-slider>
            <v-tab value="Todo">Todo <span class="tab-count">{{ items.length }}</span></v-tab>
            <v-tab value="Alimentación">Alimentación <span class="tab-count">{{ foodCount }}</span></v-tab>
            <v-tab value="Limpieza">Limpieza <span class="tab-count">{{ cleaningCount }}</span></v-tab>
            <v-tab value="Por reponer">Por reponer <span class="tab-count">{{ lowStockCount }}</span></v-tab>
          </v-tabs>

          <v-card class="inventory-card" rounded="xl" variant="flat">
            <div v-if="filteredItems.length" class="product-list">
              <article v-for="item in filteredItems" :key="item.id" class="product-row">
                <div class="product-symbol" :class="item.category === 'Alimentación' ? 'food-icon' : 'cleaning-icon'">
                  <v-icon :icon="item.category === 'Alimentación' ? 'mdi-food-apple' : 'mdi-spray-bottle'" />
                </div>
                <div class="product-details">
                  <p class="product-name">{{ item.name }}</p>
                  <p class="product-category">{{ item.category }}</p>
                </div>
                <div class="stock-info">
                  <span class="stock-label">
                    {{ activeFilter === 'Por reponer' ? 'Cantidad a comprar' : 'Stock' }}
                  </span>
                  <span class="stock-value">
                    {{
                      activeFilter === 'Por reponer'
                        ? `${quantityToRestock(item)} ${item.unit}`
                        : `${item.quantity} ${item.unit}`
                    }}
                  </span>
                </div>
                <v-chip
                  class="stock-chip"
                  :color="item.quantity < item.minimum ? 'warning' : 'success'"
                  size="small"
                  variant="tonal"
                >
                  {{ item.quantity < item.minimum ? 'Por reponer' : 'En despensa' }}
                </v-chip>
                <div class="row-actions">
                  <div class="management-actions">
                    <template v-if="activeFilter === 'Por reponer'">
                      <v-btn
                        :aria-label="`Marcar ${item.name} como comprado`"
                        color="success"
                        density="comfortable"
                        icon="mdi-check"
                        size="small"
                        variant="text"
                        @click="markPurchased(item)"
                      />
                      <v-btn
                        :aria-label="`Editar ${item.name}`"
                        density="comfortable"
                        icon="mdi-pencil-outline"
                        size="small"
                        variant="text"
                        @click="openEditDialog(item)"
                      />
                    </template>
                    <template v-else>
                      <v-btn
                        :aria-label="`Editar ${item.name}`"
                        density="comfortable"
                        icon="mdi-pencil-outline"
                        size="small"
                        variant="text"
                        @click="openEditDialog(item)"
                      />
                      <v-btn
                        :aria-label="`Eliminar ${item.name}`"
                        color="error"
                        density="comfortable"
                        icon="mdi-trash-can-outline"
                        size="small"
                        variant="text"
                        @click="openDeleteDialog(item)"
                      />
                    </template>
                  </div>
                  <div v-if="activeFilter !== 'Por reponer'" class="quantity-actions">
                    <v-btn
                      aria-label="Restar una unidad"
                      density="comfortable"
                      icon="mdi-minus"
                      size="small"
                      variant="text"
                      @click="changeQuantity(item, -1)"
                    />
                    <v-btn
                      aria-label="Sumar una unidad"
                      density="comfortable"
                      icon="mdi-plus"
                      size="small"
                      variant="text"
                      @click="changeQuantity(item, 1)"
                    />
                  </div>
                </div>
              </article>
            </div>
            <div v-else class="empty-state">
              <div class="empty-icon"><v-icon icon="mdi-basket-outline" size="34" /></div>
              <h3>
                {{
                  search
                    ? 'No encontramos ese producto'
                    : activeFilter === 'Por reponer'
                      ? 'No tienes productos por reponer'
                      : 'Tu despensa está lista para empezar'
                }}
              </h3>
              <p>
                {{
                  search
                    ? 'Prueba con otro nombre o cambia la categoría.'
                    : activeFilter === 'Por reponer'
                      ? 'Todos los productos están por encima del mínimo configurado.'
                      : 'Añade alimentos y productos de limpieza para tenerlos siempre controlados.'
                }}
              </p>
              <v-btn
                v-if="!search && activeFilter !== 'Por reponer'"
                color="primary"
                prepend-icon="mdi-plus"
                variant="tonal"
                @click="openDialog"
              >
                Añadir primer producto
              </v-btn>
            </div>
          </v-card>
          <p class="storage-note">
            <v-icon icon="mdi-lock-outline" size="16" />
            Tus datos se guardan en este dispositivo.
          </p>
        </section>
      </main>

      <v-dialog v-model="dialogOpen" max-width="540">
        <v-card class="form-dialog" rounded="xl">
          <v-card-title class="dialog-title">
            <div>
              <p class="eyebrow">{{ editingItemId ? 'EDITA EL PRODUCTO' : 'ACTUALIZA TU INVENTARIO' }}</p>
              <h2>{{ editingItemId ? 'Editar producto' : 'Añadir producto' }}</h2>
            </div>
            <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="dialogOpen = false" />
          </v-card-title>
          <v-card-text>
            <v-form ref="formRef" @submit.prevent="saveItem">
              <v-combobox
                :rules="[requiredRule]"
                :items="deletedItemSuggestions"
                :model-value="form.name"
                autofocus
                item-title="name"
                item-value="name"
                label="Nombre del producto"
                placeholder="Ej. Arroz, detergente..."
                prepend-inner-icon="mdi-tag-outline"
                variant="outlined"
                @update:model-value="handleNameInput"
              >
                <template #item="{ props, item }">
                  <v-list-item
                    v-bind="props"
                    :subtitle="`${item.category} · ${item.unit}`"
                    :title="item.name"
                  />
                </template>
              </v-combobox>
              <p class="field-label">Categoría</p>
              <v-btn-toggle
                v-model="form.category"
                class="category-toggle"
                color="primary"
                mandatory
                rounded="lg"
              >
                <v-btn prepend-icon="mdi-food-apple" value="Alimentación">Alimentación</v-btn>
                <v-btn prepend-icon="mdi-spray-bottle" value="Limpieza">Limpieza</v-btn>
              </v-btn-toggle>
              <div class="form-row">
                <v-text-field
                  v-model.number="form.quantity"
                  :rules="[nonNegativeRule]"
                  label="Cantidad actual"
                  min="0"
                  prepend-inner-icon="mdi-counter"
                  type="number"
                  variant="outlined"
                />
                <v-text-field
                  v-model.number="form.minimum"
                  :rules="[nonNegativeRule]"
                  label="Avisarme cuando queden"
                  min="0"
                  prepend-inner-icon="mdi-bell-outline"
                  type="number"
                  variant="outlined"
                />
              </div>
              <v-text-field
                v-model="form.unit"
                label="Unidad"
                placeholder="unidades, paquetes, litros..."
                prepend-inner-icon="mdi-ruler"
                variant="outlined"
              />
              <div class="dialog-actions">
                <v-btn variant="text" @click="dialogOpen = false">Cancelar</v-btn>
                <v-btn color="primary" prepend-icon="mdi-check" type="submit">
                  {{ editingItemId ? 'Guardar cambios' : 'Guardar producto' }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>

      <v-dialog v-model="deleteDialogOpen" max-width="440">
        <v-card class="form-dialog" rounded="xl">
          <v-card-title class="dialog-title">
            <div>
              <p class="eyebrow">CONFIRMAR ELIMINACIÓN</p>
              <h2>Eliminar producto</h2>
            </div>
            <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="cancelDelete" />
          </v-card-title>
          <v-card-text>
            <p>
              ¿Quieres eliminar
              <strong>{{ itemToDelete?.name }}</strong>
              de tu despensa?
            </p>
            <div class="dialog-actions">
              <v-btn variant="text" @click="cancelDelete">Cancelar</v-btn>
              <v-btn color="error" prepend-icon="mdi-trash-can-outline" @click="confirmDelete">
                Eliminar
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-dialog>

      <v-snackbar v-model="snackbar.open" :color="snackbar.color" location="bottom end" timeout="3500">
        {{ snackbar.text }}
        <template #actions>
          <v-btn v-if="snackbar.undo" aria-label="Deshacer" variant="text" @click="undoLastAction">
            Deshacer
          </v-btn>
          <v-btn aria-label="Cerrar aviso" icon="mdi-close" variant="text" @click="snackbar.open = false" />
        </template>
      </v-snackbar>
    </v-main>
  </v-app>
</template>
