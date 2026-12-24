<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { usePantryGuide } from '../composables/usePantryGuide'

const props = defineProps<{
  guide: ReturnType<typeof usePantryGuide>
}>()

const spotlight = ref({ top: 0, left: 0, width: 0, height: 0 })
const cardPosition = ref({ top: 0, left: 0 })
const cardRef = ref<HTMLElement | null>(null)

const stepNumber = computed(
  () => `${props.guide.state.currentStep + 1} de ${props.guide.guideSteps.length}`,
)

function positionGuide() {
  if (!props.guide.state.tourOpen) return

  const candidates = Array.from(document.querySelectorAll(props.guide.currentStep.value.selector))
  const target = candidates.find(
    candidate => candidate instanceof HTMLElement &&
      candidate.getBoundingClientRect().width > 0 &&
      candidate.getBoundingClientRect().height > 0,
  )
  if (!(target instanceof HTMLElement)) return

  const rect = target.getBoundingClientRect()
  const padding = 8
  spotlight.value = {
    top: rect.top - padding,
    left: rect.left - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  }

  const cardWidth = Math.min(360, window.innerWidth - 32)
  const cardHeight = cardRef.value?.offsetHeight ?? 210
  let top = rect.bottom + 16
  if (top + cardHeight > window.innerHeight - 16) {
    top = rect.top - cardHeight - 16
  }
  top = Math.max(16, top)

  let left = rect.left
  left = Math.max(16, Math.min(left, window.innerWidth - cardWidth - 16))
  cardPosition.value = { top, left }
}

async function refreshGuide() {
  await nextTick()
  const target = Array.from(document.querySelectorAll(props.guide.currentStep.value.selector)).find(
    candidate => candidate instanceof HTMLElement &&
      candidate.getBoundingClientRect().width > 0 &&
      candidate.getBoundingClientRect().height > 0,
  )
  if (target instanceof HTMLElement) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
  await nextTick()
  positionGuide()
}

watch(
  () => [props.guide.state.tourOpen, props.guide.state.currentStep],
  () => refreshGuide(),
)

onMounted(() => {
  window.addEventListener('resize', positionGuide)
  window.addEventListener('scroll', positionGuide, true)
  window.addEventListener('keydown', handleGuideKeydown)
})

onUnmounted(() => {
  window.removeEventListener('resize', positionGuide)
  window.removeEventListener('scroll', positionGuide, true)
  window.removeEventListener('keydown', handleGuideKeydown)
})

function handleGuideKeydown(event: KeyboardEvent) {
  if (!props.guide.state.tourOpen) return
  if (event.key === 'Escape') props.guide.finishGuide()
  if (event.key === 'ArrowRight') props.guide.nextStep()
  if (event.key === 'ArrowLeft') props.guide.previousStep()
}
</script>

<template>
  <v-dialog v-model="guide.state.introOpen" max-width="460">
    <v-card class="guide-intro-card" rounded="xl">
      <v-card-text>
        <div class="guide-intro-icon" aria-hidden="true">
          <v-icon icon="mdi-home-heart" size="28" />
        </div>
        <p class="eyebrow">BIENVENIDO A TU DESPENSA</p>
        <h2>¿Quieres conocer cómo usarla?</h2>
        <p class="guide-intro-description">
          Te mostraremos un recorrido breve por sus funciones. Puedes omitirlo y repetirlo cuando quieras.
        </p>
        <div class="guide-actions intro-actions">
          <v-btn variant="text" @click="guide.skipGuide()">Ahora no</v-btn>
          <v-btn color="primary" prepend-icon="mdi-play" @click="guide.startGuide()">
            Mostrar guía
          </v-btn>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>

  <template v-if="guide.state.tourOpen">
    <div
      class="guide-spotlight"
      :style="{
        top: `${spotlight.top}px`,
        left: `${spotlight.left}px`,
        width: `${spotlight.width}px`,
        height: `${spotlight.height}px`,
      }"
      aria-hidden="true"
    />
    <div
      ref="cardRef"
      class="guide-card"
      role="dialog"
      aria-modal="true"
      :aria-label="guide.currentStep.value.title"
      :style="{
        top: `${cardPosition.top}px`,
        left: `${cardPosition.left}px`,
      }"
    >
      <div class="guide-card-heading">
        <p class="eyebrow">{{ stepNumber }}</p>
        <v-btn
          aria-label="Cerrar guía"
          icon="mdi-close"
          size="small"
          variant="text"
          @click="guide.finishGuide()"
        />
      </div>
      <h3>{{ guide.currentStep.value.title }}</h3>
      <p>{{ guide.currentStep.value.description }}</p>
      <div class="guide-actions">
        <v-btn variant="text" @click="guide.skipGuide()">Saltar</v-btn>
        <div class="guide-navigation">
          <v-btn
            v-if="guide.state.currentStep > 0"
            variant="text"
            @click="guide.previousStep()"
          >
            Anterior
          </v-btn>
          <v-btn color="primary" @click="guide.nextStep()">
            {{ guide.isLastStep.value ? 'Finalizar' : 'Siguiente' }}
          </v-btn>
        </div>
      </div>
    </div>
  </template>
</template>
