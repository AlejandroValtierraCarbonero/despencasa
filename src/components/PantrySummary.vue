<script setup lang="ts">
defineProps<{
  foodCount: number
  cleaningCount: number
  lowStockCount: number
}>()

function formatCount(count: number) {
  return `${count} ${count === 1 ? 'producto' : 'productos'}`
}
</script>

<template>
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
</template>
