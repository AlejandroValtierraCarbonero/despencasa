<script setup lang="ts">
interface PantryRowItem {
  name: string
  category: string
  quantity: number
  unit: string
  minimum: number
}

defineProps<{ item: PantryRowItem }>()

const emit = defineEmits<{
  decrease: []
  increase: []
  delete: []
}>()
</script>

<template>
  <article class="product-row">
    <div
      class="product-symbol"
      :class="item.category === 'Alimentación' ? 'food-icon' : 'cleaning-icon'"
    >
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
        @click="emit('decrease')"
      />
      <v-btn
        aria-label="Sumar una unidad"
        density="comfortable"
        icon="mdi-plus"
        size="small"
        variant="text"
        @click="emit('increase')"
      />
      <v-btn
        :aria-label="`Eliminar ${item.name}`"
        color="error"
        density="comfortable"
        icon="mdi-trash-can-outline"
        size="small"
        variant="text"
        @click="emit('delete')"
      />
    </div>
  </article>
</template>
