<script lang="ts">
// Setup has a figure per selectable part; the catalog has one for the whole rig.
// Coordinate once per root, with a single read phase followed by style writes.
const layouts = new WeakMap<HTMLElement, {observer: ResizeObserver; schedule: () => void; cancel: () => void; users: number}>()
function joinLayout(root: HTMLElement, figure: HTMLElement) {
  let shared = layouts.get(root)
  if (!shared) {
    let frame = 0
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; layout(root) })
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(root)
    shared = {observer, schedule, cancel: () => cancelAnimationFrame(frame), users: 0}
    layouts.set(root, shared)
  }
  shared.users++
  shared.observer.observe(figure)
  shared.schedule()
  return {schedule: shared.schedule, release: () => {
    shared.observer.unobserve(figure)
    if (--shared.users === 0) {
      shared.observer.disconnect()
      shared.cancel()
      layouts.delete(root)
    }
  }}
}
function layout(root: HTMLElement) {
  const images = Array.from(root.querySelectorAll<HTMLImageElement>('.rig-cell img'))
  const scatteringRig = images.some(image => image.dataset.scatteringAngle !== undefined)
  const metrics = images.map(image => {
    const cell = image.parentElement!
    const [width,height,left,top,right,foot] = image.dataset.bounds!.split(',').map(Number)
    const cellWidth = cell.clientWidth, cellHeight = cell.clientHeight
    const physical = image.dataset.alignBeam === 'true'
    const scale = Math.min(cellWidth * .90 / (right-left), cellHeight * (scatteringRig && physical ? .62 : .82) / (foot-top))
    return {image,cellWidth,cellHeight,width,height,left,top,right,foot,scale,physical,
      beam: foot-height*Number(image.dataset.beamY),
      scatteringAngle: image.dataset.scatteringAngle}
  })
  const physical = metrics.filter(m => m.physical)
  const beamHeight = physical.length ? Math.min(...physical.map(m => m.beam*m.scale)) : 0
  const symbols = Array.from(root.querySelectorAll<HTMLElement>('.rig-symbol')).map(symbol => ({
    symbol, height: symbol.parentElement!.clientHeight,
  }))
  for (const m of metrics) {
    let scale = m.physical ? beamHeight/m.beam : m.scale
    let top = m.cellHeight*.90-m.foot*scale
    if (m.scatteringAngle !== undefined) {
      // Leave headroom for the raised detector and compress its travel to fit the scene.
      scale *= .8
      const detectorBeam = m.foot - m.beam
      const directBeamY = m.cellHeight*.90 - beamHeight
      const availableLift = Math.max(0, directBeamY - (detectorBeam - m.top)*scale - m.cellHeight*.04)
      const lift = availableLift * Math.tan(Number(m.scatteringAngle) * Math.PI / 180)
      top = directBeamY - detectorBeam*scale - lift
    }
    // All physical feet sit on the same plane, including instruments whose
    // transparent canvases have very different bottom padding.
    Object.assign(m.image.style, {
      width: `${m.width*scale}px`, height: `${m.height*scale}px`,
      left: `${(m.cellWidth-(m.right+m.left)*scale)/2}px`,
      top: `${top}px`,
    })
    const material = m.image.parentElement!.querySelector<HTMLElement>('.foil-material')
    if (material) Object.assign(material.style, {
      left: `${(m.cellWidth-(m.right+m.left)*scale)/2 + m.width*scale*.53}px`,
      top: `${top + m.height*scale*.44}px`,
    })
  }
  for (const {symbol, height} of symbols) {
    // An unknown part remains a named schematic node on the particle axis.
    symbol.style.top = `${physical.length ? height*.90-beamHeight : height*.5}px`
  }
  const outer = root.querySelector<HTMLCanvasElement>('canvas.wiring')
  if (outer) outer.dispatchEvent(new Event('rig-layout'))
  const inner = root.querySelector<HTMLCanvasElement>('canvas.rig-lines')
  if (inner) inner.dispatchEvent(new Event('rig-layout'))
  root.dispatchEvent(new Event('apparatus-layout'))
}
</script>

<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import {drawConnections} from '/draw.js'
import type {Part, Edge} from './types'
import type {RigFigures} from './adapters/coursePresentation'
import {hasIllustration, rigImage} from './adapters/rigAssets'

const props = defineProps<{parts: Part[]; edges?: Edge[]; figures?: RigFigures; labels?: ReadonlyMap<string, string>}>()
const nodes = computed(() => props.parts.map(part => ({
  part, image: props.figures?.[part.id] ??
    (hasIllustration(part.illustration) ? rigImage(part.illustration) : undefined),
})))
const figure = ref<HTMLElement>()
const wiring = ref<HTMLCanvasElement>()
let shared: ReturnType<typeof joinLayout> | undefined
function paint() { shared?.schedule() }
onMounted(() => {
  const root = figure.value!.closest<HTMLElement>('.apparatus') ?? figure.value!
  shared = joinLayout(root, figure.value!)
  if (wiring.value && props.edges) drawConnections(wiring.value, props.edges)
})
onBeforeUnmount(() => shared?.release())
watch(nodes, paint, {flush: 'post'})
watch(() => props.edges, edges => {
  if (wiring.value && edges) drawConnections(wiring.value, edges)
}, {flush: 'post'})
</script>

<template>
  <div ref="figure" class="rig-figure" aria-hidden="true" @load.capture="paint">
    <canvas v-if="edges?.length" ref="wiring" class="rig-lines"></canvas>
    <div v-for="{part, image} in nodes" :key="part.id" class="rig-cell">
      <img v-if="image" :data-node="part.id" :data-illustration="image.illustration" :data-asset="image.asset"
        :data-in-x="image.port.inX" :data-out-x="image.port.outX" :data-beam-y="image.port.beamY" :data-out-y="image.port.outY"
        :data-bounds="image.bounds.join(',')" :data-align-beam="image.alignBeam"
        :data-scattering-angle="image.angle" :src="'/rig-' + image.asset + '.webp'" alt="" draggable="false">
      <div v-else class="rig-symbol" :data-node="part.id">{{ labels?.get(part.id) ?? part.label }}</div>
      <span v-if="image?.material" class="foil-material">{{ image.material }}</span>
    </div>
  </div>
</template>

<style scoped>
.foil-material { position: absolute; transform: translate(-50%, -50%); color: #394354; font-size: 15px; font-weight: 600; pointer-events: none; }
</style>
