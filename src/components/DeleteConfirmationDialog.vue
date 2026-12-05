<script setup lang="ts">
import type { PantryItem } from '../domain/pantry'

defineProps<{
  open: boolean
  item: PantryItem | null
}>()

const emit = defineEmits<{
  cancel: []
  confirm: []
}>()
</script>

<template>
  <v-dialog
    :model-value="open"
    max-width="440"
    @update:model-value="value => !value && emit('cancel')"
  >
    <v-card class="form-dialog" rounded="xl">
      <v-card-title class="dialog-title">
        <div>
          <p class="eyebrow">CONFIRMAR ELIMINACIÓN</p>
          <h2>Eliminar producto</h2>
        </div>
        <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="emit('cancel')" />
      </v-card-title>
      <v-card-text>
        <p>
          ¿Quieres eliminar
          <strong>{{ item?.name }}</strong>
          de tu despensa?
        </p>
        <div class="dialog-actions">
          <v-btn variant="text" @click="emit('cancel')">Cancelar</v-btn>
          <v-btn color="error" prepend-icon="mdi-trash-can-outline" @click="emit('confirm')">
            Eliminar
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
