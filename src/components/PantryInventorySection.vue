<script setup lang="ts">
import PantryProductRow from './PantryProductRow.vue'
import { categories, type CategoryFilter, type PantryItem } from '../domain/pantry'

const props = defineProps<{
  items: PantryItem[]
  totalCount: number
  foodCount: number
  cleaningCount: number
  search: string
  activeFilter: CategoryFilter
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  'update:activeFilter': [value: CategoryFilter]
  addProduct: []
  decrease: [item: PantryItem]
  increase: [item: PantryItem]
  delete: [item: PantryItem]
}>()

function isCategoryFilter(value: unknown): value is CategoryFilter {
  return value === 'Todo' || categories.some(category => category === value)
}

function updateFilter(value: unknown) {
  if (isCategoryFilter(value)) emit('update:activeFilter', value)
}
</script>

<template>
  <section class="inventory-section">
    <div class="inventory-heading">
      <div>
        <p class="eyebrow">INVENTARIO DE CASA</p>
        <h2>Productos</h2>
      </div>
      <v-text-field
        :model-value="props.search"
        aria-label="Buscar producto"
        class="search-field"
        density="comfortable"
        hide-details
        placeholder="Buscar producto..."
        prepend-inner-icon="mdi-magnify"
        rounded="lg"
        variant="outlined"
        @update:model-value="emit('update:search', $event)"
      />
    </div>

    <v-tabs
      :model-value="props.activeFilter"
      class="category-tabs"
      color="primary"
      hide-slider
      @update:model-value="updateFilter"
    >
      <v-tab value="Todo">Todo <span class="tab-count">{{ props.totalCount }}</span></v-tab>
      <v-tab value="Alimentación">
        Alimentación <span class="tab-count">{{ props.foodCount }}</span>
      </v-tab>
      <v-tab value="Limpieza">
        Limpieza <span class="tab-count">{{ props.cleaningCount }}</span>
      </v-tab>
    </v-tabs>

    <v-card class="inventory-card" rounded="xl" variant="flat">
      <div v-if="props.items.length" class="product-list">
        <PantryProductRow
          v-for="item in props.items"
          :key="item.id"
          :item="item"
          @decrease="emit('decrease', item)"
          @delete="emit('delete', item)"
          @increase="emit('increase', item)"
        />
      </div>
      <div v-else class="empty-state">
        <div class="empty-icon"><v-icon icon="mdi-basket-outline" size="34" /></div>
        <h3>{{ props.search ? 'No encontramos ese producto' : 'Tu despensa está lista para empezar' }}</h3>
        <p>
          {{
            props.search
              ? 'Prueba con otro nombre o cambia la categoría.'
              : 'Añade alimentos y productos de limpieza para tenerlos siempre controlados.'
          }}
        </p>
        <v-btn
          v-if="!props.search"
          color="primary"
          prepend-icon="mdi-plus"
          variant="tonal"
          @click="emit('addProduct')"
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
</template>
