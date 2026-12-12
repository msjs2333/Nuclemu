<script lang="ts">
// Ports refer to the original transparent image, not its visible bounding box.
const ports = new Map(Object.entries({
  source:       {inX: .36, outX: .65, beamY: .255, outY: .255},
  foil:         {inX: .31, outX: .72, beamY: .48, outY: .48},
  silicon:      {inX: .085, outX: .945, beamY: .42, outY: .325},
  'beta-probe': {inX: .06, outX: .97, beamY: .45, outY: .35},
  mca:          {inX: .025, outX: .95, beamY: .60, outY: .52},
  counter:      {inX: .05, outX: .94, beamY: .53, outY: .53},
  // The dual-window housing has no drawn socket: these are schematic edge anchors.
  'counter-dual': {inX: 12 / 426, outX: 399 / 426, beamY: .53, outY: .53},
}))
// Visible image bounds measured at opacity > 180/255, excluding soft shadows.
const silhouettes: Record<string, number[]> = {
  source: [420,480,43,34,366,444], foil: [442,480,28,18,409,463],
  silicon: [496,430,22,55,469,388], 'beta-probe': [510,450,16,63,495,415],
  mca: [560,416,7,56,533,361], counter: [426,480,12,47,403,428],
  'counter-dual': [426,480,11,46,399,426],
}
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
    const box = silhouettes[image.dataset.asset!] ?? silhouettes[image.dataset.illustration!]
    const cell = image.parentElement!
    const [width,height,left,top,right,foot] = box
    const cellWidth = cell.clientWidth, cellHeight = cell.clientHeight
    const physical = ['source','foil','silicon','beta-probe'].includes(image.dataset.illustration!)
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

const props = defineProps<{parts: Part[]; edges?: Edge[]; variants?: Record<string, string>;
  foilMaterial?: string | null; scatteringAngle?: number}>()
const material = computed(() => props.foilMaterial === undefined ? 'Al' : props.foilMaterial)
const nodes = computed(() => props.parts.map(part => {
  const asset = props.variants?.[part.id] ?? part.illustration ?? ''
  return {part, asset, port: ports.get(asset) ?? ports.get(part.illustration ?? '')}
}))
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
watch(() => props.parts.map(p => `${p.id}:${p.illustration}`).join('|'), paint, {flush: 'post'})
watch(() => props.variants, paint, {flush: 'post'})
watch(() => props.scatteringAngle, paint, {flush: 'post'})
watch(() => props.edges, edges => {
  if (wiring.value && edges) drawConnections(wiring.value, edges)
}, {flush: 'post'})
</script>

<template>
  <div ref="figure" class="rig-figure" aria-hidden="true" @load.capture="paint">
    <canvas v-if="edges?.length" ref="wiring" class="rig-lines"></canvas>
    <div v-for="{part, asset, port} in nodes" :key="part.id" class="rig-cell">
      <img v-if="port" :data-node="part.id" :data-illustration="part.illustration" :data-asset="asset" :data-in-x="port.inX" :data-out-x="port.outX"
        :data-beam-y="port.beamY" :data-out-y="port.outY"
        :data-scattering-angle="part.parameters.includes('scattering_angle_deg') ? scatteringAngle : undefined"
        :src="'/rig-' + asset + '.webp'" alt="" draggable="false">
      <div v-else class="rig-symbol" :data-node="part.id">{{ part.label }}</div>
      <span v-if="port && part.illustration === 'foil' && asset !== 'foil-empty' && material" class="foil-material">{{ material }}</span>
    </div>
  </div>
</template>

<style scoped>
.foil-material { position: absolute; transform: translate(-50%, -50%); color: #394354; font-size: 15px; font-weight: 600; pointer-events: none; }
</style>
