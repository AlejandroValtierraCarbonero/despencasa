<script setup lang="ts">
defineProps<{
  foodCount: number
  cleaningCount: number
  lowStockCount: number
  formatCount: (count: number) => string
}>()

const emit = defineEmits<{
  add: []
  'update:filter': [filter: 'Por reponer']
}>()
</script>

<template>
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
    <v-btn class="add-button" color="primary" prepend-icon="mdi-plus" @click="emit('add')">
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
      @click="emit('update:filter', 'Por reponer')"
      @keydown.enter.prevent="emit('update:filter', 'Por reponer')"
    >
      <div class="summary-icon food-icon"><v-icon icon="mdi-food-apple" /></div>
      <div>
        <p class="summary-label">Alimentación</p>
        <p class="summary-value">{{ formatCount(foodCount) }}</p>
        <p class="summary-unit">productos</p>
      </div>
    </v-card>
    <v-card class="summary-card" rounded="xl" variant="flat">
      <div class="summary-icon cleaning-icon"><v-icon icon="mdi-spray-bottle" /></div>
      <div>
        <p class="summary-label">Limpieza</p>
        <p class="summary-value">{{ formatCount(cleaningCount) }}</p>
        <p class="summary-unit">productos</p>
      </div>
    </v-card>
    <v-card class="summary-card" rounded="xl" variant="flat">
      <div class="summary-icon low-icon"><v-icon icon="mdi-clipboard-list-outline" /></div>
      <div>
        <p class="summary-label">Por reponer</p>
        <p class="summary-value">{{ formatCount(lowStockCount) }}</p>
        <p class="summary-unit">productos</p>
      </div>
    </v-card>
  </section>
</template>
