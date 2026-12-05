<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'

const storageKey = 'despencasa.items.v1'
const removedStorageKey = 'despencasa.removed-items.v1'
const categories = ['Alimentación', 'Limpieza'] as const
type Category = (typeof categories)[number]
type CategoryFilter = 'Todo' | Category

interface PantryItem {
  id: string
  name: string
  category: Category
  quantity: number
  unit: string
  minimum: number
}

interface ItemForm {
  name: string
  category: Category
  quantity: number | null
  unit: string
  minimum: number | null
}

interface RemovedPantryItem {
  name: string
  category: Category
  unit: string
  minimum: number
}

const storageReady = ref(false)
const items = ref<PantryItem[]>([])
const removedItems = ref<RemovedPantryItem[]>([])
const search = ref('')
const activeFilter = ref<CategoryFilter>('Todo')
const dialogOpen = ref(false)
const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const snackbar = reactive({ open: false, text: '', color: 'success' })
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
  () => items.value.filter(item => item.quantity <= item.minimum).length,
)

function formatCount(count: number) {
  return `${count} ${count === 1 ? 'producto' : 'productos'}`
}

const removedNameSuggestions = computed(() => {
  const query = form.name.trim().toLocaleLowerCase('es')
  const uniqueNames = new Map<string, string>()

  removedItems.value.forEach(item => {
    const normalizedName = item.name.toLocaleLowerCase('es')
    if (!query || normalizedName.includes(query)) {
      uniqueNames.set(normalizedName, item.name)
    }
  })

  return Array.from(uniqueNames.values()).sort((left, right) => left.localeCompare(right, 'es'))
})

const removedUnitSuggestions = computed(() => {
  const exactName = form.name.trim().toLocaleLowerCase('es')
  const matchingItems = exactName
    ? removedItems.value.filter(item => item.name.toLocaleLowerCase('es') === exactName)
    : removedItems.value

  return Array.from(
    new Map(
      matchingItems.map(item => [item.unit.toLocaleLowerCase('es'), item.unit]),
    ).values(),
  ).sort((left, right) => left.localeCompare(right, 'es'))
})

const filteredItems = computed(() => {
  const query = search.value.trim().toLocaleLowerCase('es')

  return items.value
    .filter(item => activeFilter.value === 'Todo' || item.category === activeFilter.value)
    .filter(item => item.name.toLocaleLowerCase('es').includes(query))
    .sort((left, right) => left.name.localeCompare(right.name, 'es'))
})

function showMessage(text: string, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.open = true
}

function isPantryItem(value: unknown): value is PantryItem {
  if (!value || typeof value !== 'object') return false

  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    (categories as readonly unknown[]).includes(item.category) &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 0 &&
    typeof item.unit === 'string' &&
    typeof item.minimum === 'number' &&
    Number.isInteger(item.minimum) &&
    item.minimum >= 0
  )
}

function isRemovedPantryItem(value: unknown): value is RemovedPantryItem {
  if (!value || typeof value !== 'object') return false

  const item = value as Record<string, unknown>
  return (
    typeof item.name === 'string' &&
    (categories as readonly unknown[]).includes(item.category) &&
    typeof item.unit === 'string' &&
    typeof item.minimum === 'number' &&
    Number.isInteger(item.minimum) &&
    item.minimum >= 0
  )
}

function loadItems() {
  try {
    const savedItems: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (!Array.isArray(savedItems) || !savedItems.every(isPantryItem)) {
      throw new Error('El inventario guardado no tiene un formato válido.')
    }
    items.value = savedItems
    storageReady.value = true
  } catch (error) {
    items.value = []
    showMessage(
      error instanceof Error ? error.message : 'No se pudo cargar el inventario.',
      'error',
    )
  }
}

function loadRemovedItems() {
  try {
    const savedItems: unknown = JSON.parse(localStorage.getItem(removedStorageKey) ?? '[]')
    if (!Array.isArray(savedItems) || !savedItems.every(isRemovedPantryItem)) {
      throw new Error('El historial de productos eliminados no tiene un formato válido.')
    }
    removedItems.value = savedItems
  } catch (error) {
    removedItems.value = []
    showMessage(
      error instanceof Error ? error.message : 'No se pudo cargar el historial de productos eliminados.',
      'error',
    )
  }
}

watch(
  items,
  currentItems => {
    if (!storageReady.value) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(currentItems))
    } catch {
      showMessage('No se pudieron guardar los cambios en este navegador.', 'error')
    }
  },
  { deep: true },
)

watch(
  removedItems,
  currentItems => {
    try {
      localStorage.setItem(removedStorageKey, JSON.stringify(currentItems))
    } catch {
      showMessage('No se pudo guardar el historial de productos eliminados.', 'error')
    }
  },
  { deep: true },
)

function openDialog() {
  form.name = ''
  form.category = 'Alimentación'
  form.quantity = 1
  form.unit = 'unidades'
  form.minimum = 1
  dialogOpen.value = true
}

function applyRemovedSuggestion(value: unknown) {
  if (typeof value !== 'string') return

  const normalizedName = value.trim().toLocaleLowerCase('es')
  const match = removedItems.value.find(
    item => item.name.toLocaleLowerCase('es') === normalizedName,
  )
  if (!match) return

  form.name = match.name
  form.category = match.category
  form.unit = match.unit
  form.minimum = match.minimum
}

async function saveItem() {
  const result = await formRef.value?.validate()
  if (!result?.valid || form.quantity === null || form.minimum === null) return

  const name = form.name.trim()
  const alreadyExists = items.value.some(
    item => item.category === form.category && item.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es'),
  )
  if (alreadyExists) {
    showMessage('Ya existe un producto con ese nombre en la categoría.', 'error')
    return
  }

  items.value.push({
    id: crypto.randomUUID(),
    name,
    category: form.category,
    quantity: form.quantity,
    unit: form.unit.trim() || 'unidades',
    minimum: form.minimum,
  })
  dialogOpen.value = false
  showMessage('Producto añadido a la despensa.')
}

function changeQuantity(item: PantryItem, amount: number) {
  item.quantity = Math.max(0, item.quantity + amount)
}

function removeItem(item: PantryItem) {
  items.value = items.value.filter(current => current.id !== item.id)
  const normalizedName = item.name.toLocaleLowerCase('es')
  removedItems.value = [
    {
      name: item.name,
      category: item.category,
      unit: item.unit,
      minimum: item.minimum,
    },
    ...removedItems.value.filter(
      removed => removed.name.toLocaleLowerCase('es') !== normalizedName,
    ),
  ]
  showMessage(`${item.name} se ha eliminado.`)
}

onMounted(() => {
  loadItems()
  loadRemovedItems()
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
          <v-card class="summary-card" rounded="xl" variant="flat">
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
              <p class="eyebrow">INVENTARIO DE CASA</p>
              <h2>Productos</h2>
            </div>
            <v-text-field
              v-model="search"
              aria-label="Buscar producto"
              class="search-field"
              density="comfortable"
              hide-details
              placeholder="Buscar producto..."
              prepend-inner-icon="mdi-magnify"
              rounded="lg"
              variant="outlined"
            />
          </div>

          <v-tabs v-model="activeFilter" class="category-tabs" color="primary" hide-slider>
            <v-tab value="Todo">Todo <span class="tab-count">{{ items.length }}</span></v-tab>
            <v-tab value="Alimentación">Alimentación <span class="tab-count">{{ foodCount }}</span></v-tab>
            <v-tab value="Limpieza">Limpieza <span class="tab-count">{{ cleaningCount }}</span></v-tab>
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
                  <span class="stock-label">Stock</span>
                  <span class="stock-value">{{ item.quantity }} {{ item.unit }}</span>
                </div>
                <v-chip
                  class="stock-chip"
                  :color="item.quantity <= item.minimum ? 'warning' : 'success'"
                  size="small"
                  variant="tonal"
                >
                  {{ item.quantity <= item.minimum ? 'Por reponer' : 'En despensa' }}
                </v-chip>
                <div class="row-actions">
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
                  <v-btn
                    :aria-label="`Eliminar ${item.name}`"
                    color="error"
                    density="comfortable"
                    icon="mdi-trash-can-outline"
                    size="small"
                    variant="text"
                    @click="removeItem(item)"
                  />
                </div>
              </article>
            </div>
            <div v-else class="empty-state">
              <div class="empty-icon"><v-icon icon="mdi-basket-outline" size="34" /></div>
              <h3>{{ search ? 'No encontramos ese producto' : 'Tu despensa está lista para empezar' }}</h3>
              <p>
                {{
                  search
                    ? 'Prueba con otro nombre o cambia la categoría.'
                    : 'Añade alimentos y productos de limpieza para tenerlos siempre controlados.'
                }}
              </p>
              <v-btn v-if="!search" color="primary" prepend-icon="mdi-plus" variant="tonal" @click="openDialog">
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
              <p class="eyebrow">ACTUALIZA TU INVENTARIO</p>
              <h2>Añadir producto</h2>
            </div>
            <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="dialogOpen = false" />
          </v-card-title>
          <v-card-text>
            <v-form ref="formRef" @submit.prevent="saveItem">
              <v-combobox
                v-model="form.name"
                :rules="[requiredRule]"
                :items="removedNameSuggestions"
                autofocus
                label="Nombre del producto"
                placeholder="Ej. Arroz, detergente..."
                prepend-inner-icon="mdi-tag-outline"
                variant="outlined"
                @update:model-value="applyRemovedSuggestion"
              />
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
              <v-combobox
                v-model="form.unit"
                :items="removedUnitSuggestions"
                label="Unidad"
                placeholder="unidades, paquetes, litros..."
                prepend-inner-icon="mdi-ruler"
                variant="outlined"
              />
              <div class="dialog-actions">
                <v-btn variant="text" @click="dialogOpen = false">Cancelar</v-btn>
                <v-btn color="primary" prepend-icon="mdi-check" type="submit">Guardar producto</v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>

      <v-snackbar v-model="snackbar.open" :color="snackbar.color" location="bottom end" timeout="3500">
        {{ snackbar.text }}
        <template #actions>
          <v-btn aria-label="Cerrar aviso" icon="mdi-close" variant="text" @click="snackbar.open = false" />
        </template>
      </v-snackbar>
    </v-main>
  </v-app>
</template>
