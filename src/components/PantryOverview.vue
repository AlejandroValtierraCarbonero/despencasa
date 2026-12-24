<script setup lang="ts">
import type { CategoryFilter } from '../composables/pantryTypes'

type SummaryFilter = Exclude<CategoryFilter, 'Todo'>

defineProps<{
  activeFilter: CategoryFilter
  foodCount: number
  cleaningCount: number
  lowStockCount: number
  totalCount: number
  formatCount: (count: number) => string
}>()

const emit = defineEmits<{
  add: []
  'toggle-filter': [filter: SummaryFilter]
  'update:filter': [filter: 'Todo']
}>()
</script>

<template>
  <header class="page-header" data-tour="purpose">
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
    <v-btn class="add-button" data-tour="add" color="primary" prepend-icon="mdi-plus" @click="emit('add')">
      Añadir producto
    </v-btn>
    <v-btn
      :aria-label="`Mostrar todos los productos: ${formatCount(totalCount)} en total`"
      :aria-pressed="activeFilter === 'Todo'"
      class="mobile-all-button"
      color="primary"
      rounded="lg"
      :variant="activeFilter === 'Todo' ? 'flat' : 'outlined'"
      @click="emit('update:filter', 'Todo')"
    >
      <span class="mobile-all-content">
        <span class="mobile-all-label">Todo</span>
        <span class="summary-value mobile-all-count">{{ formatCount(totalCount) }}</span>
      </span>
    </v-btn>
  </header>

  <section class="summary-grid" data-tour="summary" aria-label="Resumen de la despensa">
    <button
      :aria-label="`${activeFilter === 'Alimentación' ? 'Filtro activo. Pulsa de nuevo para ver todo.' : 'Filtrar por Alimentación.'} ${formatCount(foodCount)} productos.`"
      :aria-pressed="activeFilter === 'Alimentación'"
      class="summary-card"
      :class="{
        'is-active': activeFilter === 'Alimentación',
        'is-muted': activeFilter !== 'Todo' && activeFilter !== 'Alimentación',
      }"
      type="button"
      @click="emit('toggle-filter', 'Alimentación')"
    >
      <span class="summary-icon food-icon"><v-icon icon="mdi-food-apple" /></span>
      <span class="summary-copy">
        <span class="summary-label">Alimentación</span>
        <span class="summary-value">{{ formatCount(foodCount) }}</span>
        <span class="summary-unit">
          {{ activeFilter === 'Alimentación' ? 'Ver todo' : 'Toca para filtrar' }}
        </span>
      </span>
    </button>
    <button
      :aria-label="`${activeFilter === 'Limpieza' ? 'Filtro activo. Pulsa de nuevo para ver todo.' : 'Filtrar por Limpieza.'} ${formatCount(cleaningCount)} productos.`"
      :aria-pressed="activeFilter === 'Limpieza'"
      class="summary-card"
      :class="{
        'is-active': activeFilter === 'Limpieza',
        'is-muted': activeFilter !== 'Todo' && activeFilter !== 'Limpieza',
      }"
      type="button"
      @click="emit('toggle-filter', 'Limpieza')"
    >
      <span class="summary-icon cleaning-icon"><v-icon icon="mdi-spray-bottle" /></span>
      <span class="summary-copy">
        <span class="summary-label">Limpieza</span>
        <span class="summary-value">{{ formatCount(cleaningCount) }}</span>
        <span class="summary-unit">
          {{ activeFilter === 'Limpieza' ? 'Ver todo' : 'Toca para filtrar' }}
        </span>
      </span>
    </button>
    <button
      :aria-label="`${activeFilter === 'Por reponer' ? 'Filtro activo. Pulsa de nuevo para ver todo.' : 'Ver productos por reponer.'} ${formatCount(lowStockCount)} productos.`"
      :aria-pressed="activeFilter === 'Por reponer'"
      class="summary-card"
      :class="{
        'is-active': activeFilter === 'Por reponer',
        'is-muted': activeFilter !== 'Todo' && activeFilter !== 'Por reponer',
      }"
      type="button"
      @click="emit('toggle-filter', 'Por reponer')"
    >
      <span class="summary-icon low-icon"><v-icon icon="mdi-clipboard-list-outline" /></span>
      <span class="summary-copy">
        <span class="summary-label">Por reponer</span>
        <span class="summary-value">{{ formatCount(lowStockCount) }}</span>
        <span class="summary-unit">
          {{ activeFilter === 'Por reponer' ? 'Ver todo' : 'Toca para filtrar' }}
        </span>
      </span>
    </button>
  </section>
</template>
