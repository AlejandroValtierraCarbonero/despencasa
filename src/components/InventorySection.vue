<script setup lang="ts">
import { computed } from 'vue'
import type { PantryItem } from '../domain/pantry'
import type { CategoryFilter } from '../composables/pantryTypes'
import EmptyInventory from './EmptyInventory.vue'
import ProductRow from './ProductRow.vue'

const props = defineProps<{
  items: PantryItem[]
  totalCount: number
  foodCount: number
  cleaningCount: number
  lowStockCount: number
  search: string
  activeFilter: CategoryFilter
}>()

const emit = defineEmits<{
  add: []
  changeQuantity: [item: PantryItem, amount: number]
  delete: [item: PantryItem]
  edit: [item: PantryItem]
  markPurchased: [item: PantryItem]
  resetGuide: []
  'update:search': [search: string]
  'update:filter': [filter: CategoryFilter]
}>()

const searchModel = computed({
  get: () => props.search,
  set: (search: string) => emit('update:search', search),
})
const filterModel = computed({
  get: () => props.activeFilter,
  set: (filter: CategoryFilter) => emit('update:filter', filter),
})
</script>

<template>
  <section class="inventory-section">
    <div class="inventory-heading">
      <div>
        <p class="eyebrow">
          {{
            activeFilter === 'Todo'
              ? 'INVENTARIO DE CASA'
              : activeFilter === 'Por reponer'
                ? 'LISTA PARA LA COMPRA'
                : 'FILTRO ACTIVO'
          }}
        </p>
        <h2>
          {{
            activeFilter === 'Todo'
              ? 'Productos'
              : activeFilter === 'Por reponer'
                ? 'Productos por reponer'
                : `Productos de ${activeFilter}`
          }}
        </h2>
      </div>
      <v-btn
        class="inventory-add-button"
        data-tour="add"
        color="primary"
        prepend-icon="mdi-plus"
        @click="emit('add')"
      >
        Añadir producto
      </v-btn>
      <v-text-field
        v-model="searchModel"
        :aria-label="activeFilter === 'Por reponer' ? 'Buscar producto por reponer' : 'Buscar producto'"
        class="search-field"
        data-tour="search"
        density="comfortable"
        hide-details
        :placeholder="activeFilter === 'Por reponer' ? 'Buscar en la lista...' : 'Buscar producto...'"
        prepend-inner-icon="mdi-magnify"
        rounded="lg"
        variant="outlined"
      />
    </div>

    <v-tabs v-model="filterModel" class="category-tabs" data-tour="replenish" color="primary" hide-slider>
      <v-tab value="Todo">Todo <span class="tab-count">{{ totalCount }}</span></v-tab>
      <v-tab value="Alimentación">Alimentación <span class="tab-count">{{ foodCount }}</span></v-tab>
      <v-tab value="Limpieza">Limpieza <span class="tab-count">{{ cleaningCount }}</span></v-tab>
      <v-tab value="Por reponer">Por reponer <span class="tab-count">{{ lowStockCount }}</span></v-tab>
    </v-tabs>

    <v-card class="inventory-card" data-tour="inventory" rounded="xl" variant="flat">
      <div v-if="items.length" class="product-list">
        <ProductRow
          v-for="item in items"
          :key="item.id"
          :active-filter="activeFilter"
          :item="item"
          @change-quantity="(product, amount) => emit('changeQuantity', product, amount)"
          @delete="emit('delete', $event)"
          @edit="emit('edit', $event)"
          @mark-purchased="emit('markPurchased', $event)"
        />
      </div>
      <EmptyInventory
        v-else
        :active-filter="activeFilter"
        :search="search"
        @add="emit('add')"
      />
    </v-card>
    <v-btn
      class="guide-reset-button"
      prepend-icon="mdi-information-outline"
      variant="text"
      @click="emit('resetGuide')"
    >
      Reiniciar guía
    </v-btn>
    <p class="storage-note">
      <v-icon icon="mdi-lock-outline" size="16" />
      Tus datos se guardan en este dispositivo.
    </p>
  </section>
</template>
