import { shallowMount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProductRow from '../src/components/ProductRow.vue'
import type { PantryItem } from '../src/domain/pantry'

const item: PantryItem = {
  id: '1',
  name: 'Arroz',
  category: 'Alimentación',
  quantity: 1,
  unit: 'paquetes',
  minimum: 2,
}

describe('ProductRow', () => {
  it('emite editar y eliminar desde el inventario normal', () => {
    const wrapper = shallowMount(ProductRow, {
      props: { item, activeFilter: 'Todo' },
      global: {
        stubs: {
          VIcon: true,
          VChip: true,
          VBtn: {
            template: '<button @click="$emit(\'click\')"><slot /></button>',
          },
        },
      },
    })

    wrapper.get('button[aria-label="Editar Arroz"]').trigger('click')
    expect(wrapper.emitted('edit')?.[0]).toEqual([item])
  })

  it('emite marcar comprado en la vista de reposición', () => {
    const wrapper = shallowMount(ProductRow, {
      props: { item, activeFilter: 'Por reponer' },
      global: {
        stubs: {
          VIcon: true,
          VChip: true,
          VBtn: {
            template: '<button @click="$emit(\'click\')"><slot /></button>',
          },
        },
      },
    })

    wrapper.get('button[aria-label="Marcar Arroz como comprado"]').trigger('click')
    expect(wrapper.emitted('markPurchased')?.[0]).toEqual([item])
  })
})
