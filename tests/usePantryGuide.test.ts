import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { usePantryGuide } from '../src/composables/usePantryGuide'

function mountGuide() {
  let guide: ReturnType<typeof usePantryGuide>
  const wrapper = mount(defineComponent({
    setup() {
      guide = usePantryGuide()
      return () => h('div')
    },
  }))

  return { wrapper, get guide() { return guide } }
}

describe('usePantryGuide', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('ofrece la guía en la primera visita y permite omitirla', async () => {
    const { guide, wrapper } = mountGuide()
    await nextTick()

    expect(guide.state.introOpen).toBe(true)
    guide.skipGuide()

    expect(guide.state.introOpen).toBe(false)
    expect(localStorage.getItem('despencasa.guide.v1')).toBe('seen')
    wrapper.unmount()
  })

  it('avanza, retrocede y reinicia el recorrido', async () => {
    const { guide, wrapper } = mountGuide()
    await nextTick()

    guide.startGuide()
    expect(guide.state.tourOpen).toBe(true)
    expect(guide.state.currentStep).toBe(0)

    guide.nextStep()
    expect(guide.state.currentStep).toBe(1)
    guide.previousStep()
    expect(guide.state.currentStep).toBe(0)

    guide.resetGuide()
    expect(guide.state.tourOpen).toBe(true)
    expect(guide.state.currentStep).toBe(0)
    wrapper.unmount()
  })

  it('no muestra la introducción después de haberla completado', async () => {
    localStorage.setItem('despencasa.guide.v1', 'seen')
    const { guide, wrapper } = mountGuide()
    await nextTick()

    expect(guide.state.introOpen).toBe(false)
    wrapper.unmount()
  })
})
