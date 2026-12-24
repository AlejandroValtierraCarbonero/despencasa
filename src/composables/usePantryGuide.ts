import { computed, onMounted, reactive } from 'vue'

const guideStorageKey = 'despencasa.guide.v1'

export interface GuideStep {
  selector: string
  title: string
  description: string
}

const guideSteps: GuideStep[] = [
  {
    selector: '[data-tour="purpose"]',
    title: 'Tu despensa, siempre controlada',
    description: 'Aquí puedes ver todos los productos que tienes en casa y saber cuándo conviene reponerlos.',
  },
  {
    selector: '[data-tour="add"]',
    title: 'Añade un producto',
    description: 'Usa este botón para registrar un alimento o producto de limpieza con su cantidad y unidad.',
  },
  {
    selector: '[data-tour="summary"]',
    title: 'Consulta el resumen',
    description: 'Estas tarjetas muestran cuántos productos tienes por categoría y cuántos deben reponerse.',
  },
  {
    selector: '[data-tour="search"]',
    title: 'Encuentra rápido',
    description: 'Escribe el nombre de un producto o combina la búsqueda con los filtros del inventario.',
  },
  {
    selector: '[data-tour="inventory"]',
    title: 'Gestiona tu inventario',
    description: 'Desde cada producto puedes sumar o restar unidades, editar sus datos o eliminarlo.',
  },
  {
    selector: '[data-tour="replenish"]',
    title: 'Reponer es sencillo',
    description: 'Activa «Por reponer» para ver la lista de compra y marcar los productos que ya has comprado.',
  },
]

export function usePantryGuide() {
  const state = reactive({
    introOpen: false,
    tourOpen: false,
    currentStep: 0,
  })

  const currentStep = computed(() => guideSteps[state.currentStep])
  const isLastStep = computed(() => state.currentStep === guideSteps.length - 1)

  function markGuideSeen() {
    localStorage.setItem(guideStorageKey, 'seen')
  }

  function startGuide() {
    state.introOpen = false
    state.currentStep = 0
    state.tourOpen = true
  }

  function skipGuide() {
    markGuideSeen()
    state.introOpen = false
    state.tourOpen = false
  }

  function finishGuide() {
    markGuideSeen()
    state.tourOpen = false
  }

  function nextStep() {
    if (isLastStep.value) {
      finishGuide()
      return
    }
    state.currentStep += 1
  }

  function previousStep() {
    state.currentStep = Math.max(0, state.currentStep - 1)
  }

  function resetGuide() {
    state.introOpen = false
    startGuide()
  }

  onMounted(() => {
    if (localStorage.getItem(guideStorageKey) !== 'seen') {
      state.introOpen = true
    }
  })

  return {
    state,
    currentStep,
    isLastStep,
    guideSteps,
    startGuide,
    skipGuide,
    finishGuide,
    nextStep,
    previousStep,
    resetGuide,
  }
}
