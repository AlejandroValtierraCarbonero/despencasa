<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Category, PantryItem, PantryItemDraft } from '../domain/pantry'

interface ItemForm {
  name: string
  category: Category
  quantity: number | null
  unit: string
  minimum: number | null
}

const props = defineProps<{
  modelValue: boolean
  deletedItems: PantryItem[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [item: PantryItemDraft]
}>()

const formRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const form = reactive<ItemForm>({
  name: '',
  category: 'Alimentación',
  quantity: 1,
  unit: 'unidades',
  minimum: 1,
})
const dialogOpen = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})
const deletedItemSuggestions = computed(() => {
  const query = form.name.trim().toLocaleLowerCase('es')
  if (!query) return []

  return props.deletedItems
    .filter(item => item.name.toLocaleLowerCase('es').includes(query))
    .sort((left, right) => left.name.localeCompare(right.name, 'es'))
    .slice(0, 8)
})

const requiredRule = (value: unknown) =>
  (typeof value === 'string' && value.trim().length > 0) || 'Este campo es obligatorio'
const nonNegativeRule = (value: unknown) =>
  (typeof value === 'number' && Number.isInteger(value) && value >= 0) ||
  'Introduce un número entero igual o mayor que cero'

function resetForm() {
  form.name = ''
  form.category = 'Alimentación'
  form.quantity = 1
  form.unit = 'unidades'
  form.minimum = 1
}

function applyDeletedSuggestion(item: PantryItem) {
  form.name = item.name
  form.category = item.category
  form.unit = item.unit
  form.minimum = item.minimum
}

function hasStringName(value: unknown): value is { name: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string'
  )
}

function handleNameInput(value: unknown) {
  if (hasStringName(value)) {
    const suggestion = props.deletedItems.find(item => item.name === value.name)
    if (suggestion) {
      applyDeletedSuggestion(suggestion)
      return
    }
  }

  form.name = typeof value === 'string' ? value : ''
  const typedName = form.name.trim().toLocaleLowerCase('es')
  if (!typedName) return

  const exactMatch = props.deletedItems.find(
    item => item.name.toLocaleLowerCase('es') === typedName,
  )
  if (exactMatch) applyDeletedSuggestion(exactMatch)
}

async function submitForm() {
  const result = await formRef.value?.validate()
  if (!result?.valid || form.quantity === null || form.minimum === null) return

  emit('submit', {
    name: form.name,
    category: form.category,
    quantity: form.quantity,
    unit: form.unit,
    minimum: form.minimum,
  })
}

watch(
  () => props.modelValue,
  open => {
    if (open) resetForm()
  },
)
</script>

<template>
  <v-dialog v-model="dialogOpen" max-width="540">
    <v-card class="form-dialog" rounded="xl">
      <v-card-title class="dialog-title">
        <div>
          <p class="eyebrow">ACTUALIZA TU INVENTARIO</p>
          <h2>Añadir producto</h2>
        </div>
        <v-btn aria-label="Cerrar" icon="mdi-close" variant="text" @click="dialogOpen = false" />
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
            @update:model-value="handleNameInput"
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
            <v-btn variant="text" @click="dialogOpen = false">Cancelar</v-btn>
            <v-btn color="primary" prepend-icon="mdi-check" type="submit">
              Guardar producto
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
