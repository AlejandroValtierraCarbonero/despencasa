<script setup lang="ts">
import { reactive, ref } from 'vue'
import DeleteConfirmationDialog from '../components/DeleteConfirmationDialog.vue'
import PantryInventorySection from '../components/PantryInventorySection.vue'
import PantrySummary from '../components/PantrySummary.vue'
import ProductFormDialog from '../components/ProductFormDialog.vue'
import type { PantryItem, PantryItemDraft } from '../domain/pantry'
import { usePantryInventory } from '../composables/usePantryInventory'

const snackbar = reactive({ open: false, text: '', color: 'success' })
const addDialogOpen = ref(false)
const deleteDialogOpen = ref(false)
const itemToDelete = ref<PantryItem | null>(null)

function showMessage(text: string, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.open = true
}

const {
  activeFilter,
  addItem,
  changeQuantity,
  cleaningCount,
  deleteItem,
  deletedItems,
  filteredItems,
  foodCount,
  items,
  lowStockCount,
  search,
} = usePantryInventory(showMessage)

function addNewItem(draft: PantryItemDraft) {
  if (addItem(draft) === 'duplicate') {
    showMessage('Ya existe un producto con ese nombre en la categoría.', 'error')
    return
  }

  addDialogOpen.value = false
  showMessage('Producto añadido a la despensa.')
}

function openDeleteDialog(item: PantryItem) {
  itemToDelete.value = item
  deleteDialogOpen.value = true
}

function cancelDelete() {
  deleteDialogOpen.value = false
  itemToDelete.value = null
}

function confirmDelete() {
  if (!itemToDelete.value) return

  const item = itemToDelete.value
  deleteItem(item)
  deleteDialogOpen.value = false
  itemToDelete.value = null
  showMessage(`${item.name} se ha eliminado.`)
}
</script>

<template>
  <v-app>
    <v-main>
      <main class="pantry-page">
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
          <v-btn class="add-button" color="primary" prepend-icon="mdi-plus" @click="addDialogOpen = true">
            Añadir producto
          </v-btn>
        </header>

        <PantrySummary
          :cleaning-count="cleaningCount"
          :food-count="foodCount"
          :low-stock-count="lowStockCount"
        />
        <PantryInventorySection
          :active-filter="activeFilter"
          :cleaning-count="cleaningCount"
          :food-count="foodCount"
          :items="filteredItems"
          :search="search"
          :total-count="items.length"
          @add-product="addDialogOpen = true"
          @decrease="changeQuantity($event, -1)"
          @delete="openDeleteDialog"
          @increase="changeQuantity($event, 1)"
          @update:active-filter="activeFilter = $event"
          @update:search="search = $event"
        />
      </main>

      <ProductFormDialog
        v-model="addDialogOpen"
        :deleted-items="deletedItems"
        @submit="addNewItem"
      />
      <DeleteConfirmationDialog
        :item="itemToDelete"
        :open="deleteDialogOpen"
        @cancel="cancelDelete"
        @confirm="confirmDelete"
      />
      <v-snackbar
        v-model="snackbar.open"
        :color="snackbar.color"
        location="bottom end"
        timeout="3500"
      >
        {{ snackbar.text }}
        <template #actions>
          <v-btn
            aria-label="Cerrar aviso"
            icon="mdi-close"
            variant="text"
            @click="snackbar.open = false"
          />
        </template>
      </v-snackbar>
    </v-main>
  </v-app>
</template>
