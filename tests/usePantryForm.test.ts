import { ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import type { PantryItem } from '../src/domain/pantry'
import { usePantryForm } from '../src/composables/usePantryForm'

function setup() {
  const items = ref<PantryItem[]>([])
  const deletedItems = ref<PantryItem[]>([])
  const showMessage = vi.fn()
  const pantryForm = usePantryForm(items, deletedItems, showMessage)
  return { items, deletedItems, showMessage, pantryForm }
}

describe('formulario de despensa', () => {
  it('abre el formulario con valores iniciales', () => {
    const { pantryForm } = setup()
    pantryForm.openDialog()
    expect(pantryForm.dialogOpen.value).toBe(true)
    expect(pantryForm.editingItemId.value).toBeNull()
    expect(pantryForm.form).toMatchObject({
      name: '',
      category: 'Alimentación',
      quantity: 1,
      unit: 'unidades',
      minimum: 1,
      purchaseQuantity: null,
    })
  })

  it('añade un producto nuevo con el identificador generado', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'new-id' })
    const { items, showMessage, pantryForm } = setup()
    pantryForm.openDialog()
    Object.assign(pantryForm.form, {
      name: '  Arroz  ',
      category: 'Alimentación',
      quantity: 3,
      unit: 'paquetes',
      minimum: 1,
      purchaseQuantity: 4,
    })
    pantryForm.saveItem()

    expect(items.value).toEqual([{
      id: 'new-id',
      name: 'Arroz',
      category: 'Alimentación',
      quantity: 3,
      unit: 'paquetes',
      minimum: 1,
      purchaseQuantity: 4,
    }])
    expect(showMessage).toHaveBeenCalledWith('Producto añadido a la despensa.')
  })

  it('impide duplicados dentro de la misma categoría', () => {
    const { items, showMessage, pantryForm } = setup()
    items.value = [{
      id: '1',
      name: 'Arroz',
      category: 'Alimentación',
      quantity: 2,
      unit: 'paquetes',
      minimum: 1,
      purchaseQuantity: null,
    }]
    pantryForm.openDialog()
    Object.assign(pantryForm.form, {
      name: 'arroz',
      category: 'Alimentación',
      quantity: 4,
      unit: 'paquetes',
      minimum: 1,
    })
    pantryForm.saveItem()

    expect(items.value).toHaveLength(1)
    expect(showMessage).toHaveBeenCalledWith(
      'Ya existe un producto con ese nombre en la categoría.',
      'error',
    )
  })

  it('permite editar un producto existente', () => {
    const { items, showMessage, pantryForm } = setup()
    const item: PantryItem = {
      id: '1',
      name: 'Leche',
      category: 'Alimentación',
      quantity: 2,
      unit: 'botellas',
      minimum: 1,
      purchaseQuantity: 6,
    }
    items.value = [item]
    pantryForm.openEditDialog(item)
    Object.assign(pantryForm.form, { quantity: 5, unit: 'cartones', purchaseQuantity: 8 })
    pantryForm.saveItem()

    expect(items.value[0]).toMatchObject({ quantity: 5, unit: 'cartones', purchaseQuantity: 8 })
    expect(showMessage).toHaveBeenCalledWith('Producto actualizado.')
  })

  it('recupera datos de un producto eliminado al seleccionar una sugerencia', () => {
    const { deletedItems, pantryForm } = setup()
    deletedItems.value = [{
      id: 'old',
      name: 'Jabón',
      category: 'Limpieza',
      quantity: 0,
      unit: 'botellas',
      minimum: 2,
    }]
    pantryForm.openDialog()
    pantryForm.handleNameInput(deletedItems.value[0])
    expect(pantryForm.form).toMatchObject({
      name: 'Jabón',
      category: 'Limpieza',
      unit: 'botellas',
      minimum: 2,
    })
  })
})
