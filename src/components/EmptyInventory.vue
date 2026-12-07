<script setup lang="ts">
import type { CategoryFilter } from '../composables/pantryTypes'

defineProps<{ search: string; activeFilter: CategoryFilter }>()
const emit = defineEmits<{ add: [] }>()
</script>

<template>
  <div class="empty-state">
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
      @click="emit('add')"
    >
      Añadir primer producto
    </v-btn>
  </div>
</template>
