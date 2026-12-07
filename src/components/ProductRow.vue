<script setup lang="ts">
import { needsRestocking, quantityToRestock, type PantryItem } from '../domain/pantry'
import type { CategoryFilter } from '../composables/pantryTypes'

defineProps<{ item: PantryItem; activeFilter: CategoryFilter }>()
const emit = defineEmits<{
  changeQuantity: [item: PantryItem, amount: number]
  delete: [item: PantryItem]
  edit: [item: PantryItem]
  markPurchased: [item: PantryItem]
}>()
</script>

<template>
  <article class="product-row">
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
        {{ activeFilter === 'Por reponer' ? `${quantityToRestock(item)} ${item.unit}` : `${item.quantity} ${item.unit}` }}
      </span>
    </div>
    <v-chip
      class="stock-chip"
      :color="needsRestocking(item) ? 'warning' : 'success'"
      size="small"
      variant="tonal"
    >
      {{ needsRestocking(item) ? 'Por reponer' : 'En despensa' }}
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
            @click="emit('markPurchased', item)"
          />
          <v-btn
            :aria-label="`Editar ${item.name}`"
            density="comfortable"
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            @click="emit('edit', item)"
          />
        </template>
        <template v-else>
          <v-btn
            :aria-label="`Editar ${item.name}`"
            density="comfortable"
            icon="mdi-pencil-outline"
            size="small"
            variant="text"
            @click="emit('edit', item)"
          />
          <v-btn
            :aria-label="`Eliminar ${item.name}`"
            color="error"
            density="comfortable"
            icon="mdi-trash-can-outline"
            size="small"
            variant="text"
            @click="emit('delete', item)"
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
          @click="emit('changeQuantity', item, -1)"
        />
        <v-btn
          aria-label="Sumar una unidad"
          density="comfortable"
          icon="mdi-plus"
          size="small"
          variant="text"
          @click="emit('changeQuantity', item, 1)"
        />
      </div>
    </div>
  </article>
</template>
