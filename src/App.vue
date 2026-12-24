<script setup lang="ts">
import InventorySection from './components/InventorySection.vue'
import PantryDialogs from './components/PantryDialogs.vue'
import PantryOverview from './components/PantryOverview.vue'
import PantryGuide from './components/PantryGuide.vue'
import type { CategoryFilter } from './composables/pantryTypes'
import { usePantry } from './composables/usePantry'
import { usePantryGuide } from './composables/usePantryGuide'

const {
  activeFilter,
  cancelDelete,
  changeQuantity,
  cleaningCount,
  confirmDelete,
  deleteDialogOpen,
  deletedItemSuggestions,
  dialogOpen,
  editingItemId,
  filteredItems,
  foodCount,
  form,
  formatCount,
  handleNameInput,
  itemToDelete,
  items,
  lowStockCount,
  markPurchased,
  nonNegativeRule,
  openDeleteDialog,
  openDialog,
  openEditDialog,
  requiredRule,
  saveItem,
  search,
  snackbar,
  undoLastAction,
} = usePantry()

const pantryGuide = usePantryGuide()

function toggleSummaryFilter(filter: Exclude<CategoryFilter, 'Todo'>) {
  activeFilter.value = activeFilter.value === filter ? 'Todo' : filter
}
</script>

<template>
  <v-app>
    <v-main>
      <main class="pantry-page">
        <PantryOverview
          :active-filter="activeFilter"
          :cleaning-count="cleaningCount"
          :food-count="foodCount"
          :format-count="formatCount"
          :low-stock-count="lowStockCount"
          :total-count="items.length"
          @add="openDialog"
          @toggle-filter="toggleSummaryFilter"
          @update:filter="activeFilter = $event"
        />
        <InventorySection
          v-model:search="search"
          :active-filter="activeFilter"
          :cleaning-count="cleaningCount"
          :food-count="foodCount"
          :items="filteredItems"
          :low-stock-count="lowStockCount"
          :total-count="items.length"
          @add="openDialog"
          @change-quantity="changeQuantity"
          @delete="openDeleteDialog"
          @edit="openEditDialog"
          @mark-purchased="markPurchased"
          @reset-guide="pantryGuide.resetGuide"
          @update:filter="activeFilter = $event"
        />
      </main>

      <PantryDialogs
        v-model:dialog-open="dialogOpen"
        v-model:delete-dialog-open="deleteDialogOpen"
        :deleted-item-suggestions="deletedItemSuggestions"
        :editing-item-id="editingItemId"
        :form="form"
        :item-to-delete="itemToDelete"
        :non-negative-rule="nonNegativeRule"
        :required-rule="requiredRule"
        @cancel-delete="cancelDelete"
        @confirm-delete="confirmDelete"
        @name-input="handleNameInput"
        @save="saveItem"
      />

      <PantryGuide :guide="pantryGuide" />

      <v-snackbar
        v-model="snackbar.open"
        :color="snackbar.color"
        location="bottom end"
        timeout="3500"
      >
        {{ snackbar.text }}
        <template #actions>
          <v-btn
            v-if="snackbar.undo"
            aria-label="Deshacer"
            variant="text"
            @click="undoLastAction"
          >
            Deshacer
          </v-btn>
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
