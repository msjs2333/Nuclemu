<script setup lang="ts">
import {onBeforeUnmount, onMounted, ref, watch} from 'vue'
import type {FlowDiagram} from './adapters/flowTypes'

const props = defineProps<{diagram: FlowDiagram; enabled: boolean}>()
const canvas = ref<HTMLCanvasElement>()
let frame = 0
let width = 0, height = 0, ratio = 1, visible = false
let draw: ReturnType<FlowDiagram['prepare']> | undefined
let resize: ResizeObserver, visibility: IntersectionObserver

function geometry() {
  const surface = canvas.value
  if (!surface) return
  const bounds = surface.getBoundingClientRect()
  width = bounds.width
  height = bounds.height
  ratio = window.devicePixelRatio || 1
  const pixelsWide = Math.round(width * ratio), pixelsHigh = Math.round(height * ratio)
  if (surface.width !== pixelsWide) surface.width = pixelsWide
  if (surface.height !== pixelsHigh) surface.height = pixelsHigh
  draw = props.diagram.prepare(surface.parentElement!, bounds)
  restart()
}

function paint(now: number) {
  const context = canvas.value?.getContext('2d')
  if (!context) return
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)
  draw?.(context, props.enabled ? now / 2300 : .38)
  frame = props.enabled && visible && !document.hidden ? requestAnimationFrame(paint) : 0
}
function restart() {
  cancelAnimationFrame(frame)
  frame = 0
  paint(performance.now())
}
watch(() => props.diagram, geometry, {flush: 'post'})
watch(() => props.enabled, restart)
onMounted(() => {
  const surface = canvas.value!
  resize = new ResizeObserver(geometry)
  resize.observe(surface)
  visibility = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; geometry() })
  visibility.observe(surface)
  surface.parentElement!.addEventListener('load', geometry, true)
  surface.parentElement!.addEventListener('apparatus-layout', geometry)
  document.addEventListener('visibilitychange', restart)
  geometry()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  resize.disconnect()
  visibility.disconnect()
  canvas.value?.parentElement?.removeEventListener('load', geometry, true)
  canvas.value?.parentElement?.removeEventListener('apparatus-layout', geometry)
  document.removeEventListener('visibilitychange', restart)
})
</script>

<template>
  <canvas ref="canvas" class="particle-flow" :class="{'flow-inset': diagram.placement === 'below'}"
    :role="diagram.label ? 'img' : undefined" :aria-label="diagram.label" :aria-hidden="!diagram.label"></canvas>
</template>

<style scoped>
.particle-flow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2; }
.flow-inset { top: auto; height: 180px; border-top: 1px solid #d9e1e8; }
</style>
