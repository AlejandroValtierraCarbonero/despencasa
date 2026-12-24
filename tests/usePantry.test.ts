import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { usePantry } from '../src/composables/usePantry'
import type { PantryItem } from '../src/domain/pantry'

const rice: PantryItem = {
  id: '1',
  name: 'Arroz',
  category: 'Alimentación',
  quantity: 2,
  unit: 'paquetes',
  minimum: 3,
}

const soap: PantryItem = {
  id: '2',
  name: 'Jabón',
  category: 'Limpieza',
  quantity: 4,
  unit: 'botellas',
  minimum: 1,
}

function mountPantry(initialItems: PantryItem[] = []) {
  localStorage.setItem('despencasa.items.v1', JSON.stringify(initialItems))
  localStorage.setItem('despencasa.deletedItems.v1', '[]')

  let pantry: ReturnType<typeof usePantry>
  const wrapper = mount(defineComponent({
    setup() {
      pantry = usePantry()
      return () => h('div')
    },
  }))

  return { wrapper, get pantry() { return pantry } }
}

describe('usePantry', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('crypto', { randomUUID: () => 'generated-id' })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('carga productos y calcula filtros y conteos', async () => {
    const { pantry, wrapper } = mountPantry([rice, soap])
    await nextTick()

    expect(pantry.items.value).toEqual([rice, soap])
    expect(pantry.foodCount.value).toBe(1)
    expect(pantry.cleaningCount.value).toBe(1)
    expect(pantry.lowStockCount.value).toBe(1)
    expect(pantry.filteredItems.value).toEqual([rice, soap].sort((a, b) => a.name.localeCompare(b.name, 'es')))
    wrapper.unmount()
  })

  it('filtra por categoría, estado de reposición y búsqueda', async () => {
    const { pantry, wrapper } = mountPantry([rice, soap])
    await nextTick()

    pantry.activeFilter.value = 'Alimentación'
    pantry.search.value = 'ar'
    expect(pantry.filteredItems.value.map(item => item.id)).toEqual(['1'])

    pantry.activeFilter.value = 'Por reponer'
    pantry.search.value = ''
    expect(pantry.filteredItems.value.map(item => item.id)).toEqual(['1'])
    wrapper.unmount()
  })

  it('no permite bajar una cantidad por debajo de cero', async () => {
    const { pantry, wrapper } = mountPantry([{ ...rice, quantity: 0 }])
    await nextTick()
    pantry.changeQuantity(pantry.items.value[0], -1)
    expect(pantry.items.value[0].quantity).toBe(0)
    wrapper.unmount()
  })

  it('marca una compra y permite deshacerla', async () => {
    const { pantry, wrapper } = mountPantry([rice])
    await nextTick()
    pantry.markPurchased(pantry.items.value[0])
    expect(pantry.items.value[0].quantity).toBe(4)
    expect(pantry.snackbar.text).toContain('Compra registrada')

    pantry.undoLastAction()
    expect(pantry.items.value[0].quantity).toBe(2)
    expect(pantry.snackbar.open).toBe(false)
    wrapper.unmount()
  })

  it('marca una compra usando la cantidad personalizada', async () => {
    const { pantry, wrapper } = mountPantry([{ ...rice, purchaseQuantity: 6 }])
    await nextTick()
    pantry.markPurchased(pantry.items.value[0])
    expect(pantry.items.value[0].quantity).toBe(8)
    expect(pantry.snackbar.text).toContain('6 paquetes')
    wrapper.unmount()
  })

  it('elimina un producto y lo conserva en el historial', async () => {
    const { pantry, wrapper } = mountPantry([rice])
    await nextTick()
    pantry.openDeleteDialog(pantry.items.value[0])
    expect(pantry.deleteDialogOpen.value).toBe(true)
    pantry.confirmDelete()

    expect(pantry.items.value).toEqual([])
    await nextTick()
    expect(JSON.parse(localStorage.getItem('despencasa.deletedItems.v1') ?? '[]')).toEqual([rice])
    expect(pantry.snackbar.text).toBe('Arroz se ha eliminado.')
    wrapper.unmount()
  })

  it('añade y edita productos desde el formulario conectado', async () => {
    const { pantry, wrapper } = mountPantry([])
    await nextTick()
    pantry.openDialog()
    Object.assign(pantry.form, {
      name: 'Detergente',
      category: 'Limpieza',
      quantity: 2,
      unit: 'botellas',
      minimum: 1,
    })
    pantry.saveItem()

    expect(pantry.items.value[0]).toMatchObject({
      id: 'generated-id',
      name: 'Detergente',
      quantity: 2,
    })

    pantry.openEditDialog(pantry.items.value[0])
    pantry.form.quantity = 6
    pantry.saveItem()
    expect(pantry.items.value[0].quantity).toBe(6)
    wrapper.unmount()
  })
})
