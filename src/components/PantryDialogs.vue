<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { PantryItem } from '../domain/pantry'
import type { ItemForm } from '../composables/pantryTypes'

const props = defineProps<{
  dialogOpen: boolean
  deleteDialogOpen: boolean
  editingItemId: string | null
  itemToDelete: PantryItem | null
  deletedItemSuggestions: PantryItem[]
  form: ItemForm
  requiredRule: (value: unknown) => true | string
  nonNegativeRule: (value: unknown) => true | string
}>()
const emit = defineEmits<{
  'update:dialogOpen': [open: boolean]
  'update:deleteDialogOpen': [open: boolean]
  nameInput: [value: unknown]
  save: []
  cancelDelete: []
  confirmDelete: []
}>()

const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const purchaseQuantityOpen = ref(false)
const dialogModel = computed({
  get: () => props.dialogOpen,
  set: (open: boolean) => emit('update:dialogOpen', open),
})
const deleteDialogModel = computed({
  get: () => props.deleteDialogOpen,
  set: (open: boolean) => emit('update:deleteDialogOpen', open),
})

async function submitForm() {
  const result = await formRef.value?.validate()
  if (result?.valid) emit('save')
}

function togglePurchaseQuantity(open: boolean) {
  purchaseQuantityOpen.value = open
  if (open && formPurchaseQuantity.value === null) {
    props.form.purchaseQuantity = 1
  }
  if (!open) props.form.purchaseQuantity = null
}

function changePurchaseQuantity(amount: number) {
  props.form.purchaseQuantity = Math.max(
    1,
    (props.form.purchaseQuantity ?? 1) + amount,
  )
}

const formPurchaseQuantity = computed(() => props.form.purchaseQuantity)

watch(
  () => [props.dialogOpen, props.form.purchaseQuantity] as const,
  ([open, purchaseQuantity]) => {
    if (open) purchaseQuantityOpen.value = purchaseQuantity !== null
  },
)
</script>

<template>
  <v-dialog v-model="dialogModel" max-width="540">
    <v-card class="form-dialog" rounded="xl">
      <v-card-title class="dialog-title">
        <div>
          <p class="eyebrow">{{ editingItemId ? 'EDITA EL PRODUCTO' : 'ACTUALIZA TU INVENTARIO' }}</p>
          <h2>{{ editingItemId ? 'Editar producto' : 'Añadir producto' }}</h2>
        </div>
        <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="dialogModel = false" />
      </v-card-title>
      <v-card-text>
        <v-form ref="formRef" @submit.prevent="submitForm">
          <v-combobox
            :rules="[requiredRule]"
            :items="deletedItemSuggestions"
            :model-value="form.name"
            autofocus
            item-title="name"
            item-value="name"
            label="Nombre del producto"
            placeholder="Ej. Arroz, detergente..."
            prepend-inner-icon="mdi-tag-outline"
            variant="outlined"
            @update:model-value="emit('nameInput', $event)"
          >
            <template #item="{ props: itemProps, item }">
              <v-list-item
                v-bind="itemProps"
                :subtitle="`${item.category} · ${item.unit}`"
                :title="item.name"
              />
            </template>
          </v-combobox>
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
              append-inner-icon="mdi-cog-outline"
              @click:append-inner="togglePurchaseQuantity(!purchaseQuantityOpen)"
            />
          </div>
          <div v-if="purchaseQuantityOpen" class="purchase-quantity-config">
            <div>
              <p class="purchase-quantity-label">Cantidad a reponer</p>
              <p class="purchase-quantity-hint">Se suma al marcar una compra</p>
            </div>
            <div class="purchase-quantity-stepper">
              <v-btn
                aria-label="Restar cantidad a reponer"
                density="comfortable"
                icon="mdi-minus"
                size="small"
                variant="outlined"
                @click="changePurchaseQuantity(-1)"
              />
              <span>{{ formPurchaseQuantity }}</span>
              <v-btn
                aria-label="Sumar cantidad a reponer"
                density="comfortable"
                icon="mdi-plus"
                size="small"
                variant="outlined"
                @click="changePurchaseQuantity(1)"
              />
            </div>
            <v-btn
              aria-label="Desactivar cantidad a reponer"
              icon="mdi-close"
              size="small"
              variant="text"
              @click="togglePurchaseQuantity(false)"
            />
          </div>
          <v-text-field
            v-model="form.unit"
            label="Unidad"
            placeholder="unidades, paquetes, litros..."
            prepend-inner-icon="mdi-ruler"
            variant="outlined"
          />
          <div class="dialog-actions">
            <v-btn variant="text" @click="dialogModel = false">Cancelar</v-btn>
            <v-btn color="primary" prepend-icon="mdi-check" type="submit">
              {{ editingItemId ? 'Guardar cambios' : 'Guardar producto' }}
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>

  <v-dialog v-model="deleteDialogModel" max-width="440">
    <v-card class="form-dialog" rounded="xl">
      <v-card-title class="dialog-title">
        <div>
          <p class="eyebrow">CONFIRMAR ELIMINACIÓN</p>
          <h2>Eliminar producto</h2>
        </div>
        <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="emit('cancelDelete')" />
      </v-card-title>
      <v-card-text>
        <p>¿Quieres eliminar <strong>{{ itemToDelete?.name }}</strong> de tu despensa?</p>
        <div class="dialog-actions">
          <v-btn variant="text" @click="emit('cancelDelete')">Cancelar</v-btn>
          <v-btn color="error" prepend-icon="mdi-trash-can-outline" @click="emit('confirmDelete')">
            Eliminar
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
