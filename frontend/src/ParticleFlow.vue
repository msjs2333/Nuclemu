<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref, watch} from 'vue'
import {drawParticles, ParticlePool} from './adapters/particleDiagrams'
import type {Scene} from './adapters/flowTypes'

const props = defineProps<{scene: Scene; enabled: boolean}>()
const canvas = ref<HTMLCanvasElement>()
let frame = 0, last = 0, visible = false
let pool: ParticlePool
let resize: ResizeObserver, visibility: IntersectionObserver

function paint(now: number) {
  const surface = canvas.value!
  const g = surface.getContext('2d')!
  if (props.enabled && last) pool.advance(props.scene, (now - last) / 1000)
  last = now
  g.setTransform(surface.width / 1000, 0, 0, surface.height / 580, 0, 0)
  g.clearRect(0, 0, 1000, 580)
  drawParticles(g, props.scene, pool)
  if (props.enabled && visible && !document.hidden) frame = requestAnimationFrame(paint)
}
function restart() {
  cancelAnimationFrame(frame)
  last = 0
  paint(0)
}
function reset() {
  pool = props.enabled ? new ParticlePool() : ParticlePool.reference(props.scene)
  restart()
}
watch([() => props.scene, () => props.enabled], reset, {flush: 'post'})
onMounted(() => {
  const surface = canvas.value!
  reset()
  resize = new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect
    if (!width || !height) return
    surface.width = Math.round(width * window.devicePixelRatio)
    surface.height = Math.round(height * window.devicePixelRatio)
    restart()
  })
  resize.observe(surface)
  visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    restart()
  })
  visibility.observe(surface)
  document.addEventListener('visibilitychange', restart)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  resize.disconnect()
  visibility.disconnect()
  document.removeEventListener('visibilitychange', restart)
})
</script>

<template>
  <canvas ref="canvas" class="particle-flow" :role="scene.label ? 'img' : undefined"
    :aria-label="scene.label" :aria-hidden="!scene.label"></canvas>
</template>
