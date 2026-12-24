import { shallowMount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import InventorySection from '../src/components/InventorySection.vue'

describe('InventorySection', () => {
  it('sitúa el botón de reinicio sobre el aviso y emite su acción', async () => {
    const wrapper = shallowMount(InventorySection, {
      props: {
        items: [],
        totalCount: 0,
        foodCount: 0,
        cleaningCount: 0,
        lowStockCount: 0,
        search: '',
        activeFilter: 'Todo',
      },
      global: {
        stubs: {
          VBtn: {
            emits: ['click'],
            template: '<button @click="$emit(\'click\')"><slot /></button>',
          },
          VCard: true,
          VIcon: true,
          VTab: true,
          VTabs: true,
          VTextField: true,
        },
      },
    })

    const button = wrapper.get('.guide-reset-button')
    expect(button.element.nextElementSibling?.classList.contains('storage-note')).toBe(true)
    await button.trigger('click')
    expect(wrapper.emitted('resetGuide')).toHaveLength(1)
  })
})
