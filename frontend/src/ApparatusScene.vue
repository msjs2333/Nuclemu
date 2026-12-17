<script setup lang="ts">
import {computed, onBeforeUnmount, ref, watch} from 'vue'
import {rigImage} from './adapters/rigAssets'
import {cable, rotary} from './adapters/scene'
import type {Body, Point, Scene} from './adapters/flowTypes'
import type {Part} from './types'
import BenchDrawing from './BenchDrawing.vue'
import MuonDrawing from './MuonDrawing.vue'
import PalsDrawing from './PalsDrawing.vue'
import ParticleFlow from './ParticleFlow.vue'

const props = defineProps<{
  scene: Scene; parts: Part[]; selection: string | null; animate: boolean; powered: boolean
  outputEnabled: Record<string, boolean>
  label: (part: Part) => string; status: (part: Part) => string
}>()
const emit = defineEmits<{select: [part: Part]}>()
const moving = ref<number>()
const axialMotion = computed(() => props.animate && props.scene.loaded &&
  props.scene.plane.kind === 'linear-bench' && props.scene.plane.axialDrive)
let frame = 0
const drawing = computed(() => {
  const {plane, loaded} = props.scene
  if (plane.kind !== 'rotary-plane' || moving.value === undefined) return props.scene
  return rotary(plane.chamber, Number(loaded), plane.target, moving.value)
})
watch([() => props.scene, () => props.animate], ([scene, animate], [old]) => {
  cancelAnimationFrame(frame)
  const {plane} = scene
  const from = moving.value ?? (old.plane.kind === 'rotary-plane' ? old.plane.angle : 0)
  moving.value = undefined
  if (!animate || plane.kind !== 'rotary-plane' || old.direct || scene.direct || plane.angle === from) return
  const angle = plane.angle
  const start = performance.now()
  function turn(now: number) {
    const u = Math.min(1, Math.max(0, (now - start) / 350))
    moving.value = u === 1 ? undefined : from + (angle - from) * u * u * (3 - 2 * u)
    if (u < 1) frame = requestAnimationFrame(turn)
  }
  turn(start)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const instruments = computed(() => {
  const scene = drawing.value
  const ports = 'readoutPorts' in scene.plane ? scene.plane.readoutPorts : null
  const readouts = ports ? Object.keys(ports).map(id => ({id, asset: id === 'counter' ? 'counter' as const : 'mca' as const})) :
    scene.readouts.map(asset => ({id: asset === 'mca' ? 'mca' : 'counter', asset}))
  return Object.fromEntries(readouts.map(({id, asset}) => {
    const port = rigImage(asset).port
    const body = scene.parts[id]
    const end = {x: body.x + body.width * (port.inX - .5), y: body.y + body.height * (port.beamY - .5)}
    const start = ports?.[id]
    const path = start ? `M${start.x} ${start.y} C${start.x + 58} ${start.y} ${end.x - 60} ${end.y} ${end.x} ${end.y}` : cable(scene, end)
    return [id, {asset, port, path}]
  }))
})

function wirePowered(id: string) {
  if (props.scene.plane.kind !== 'muon-bench') return props.powered
  return props.outputEnabled[id === 'time_mca' ? 'muon_time' : 'muon_angles']
}

function position(point: Point) {
  return {left: point.x / 10 + '%', top: point.y / 5.8 + '%'}
}
function caption(body: Body) {
  return {left: 50 + (body.caption.x - body.x) * 100 / body.width + '%',
    top: 50 + (body.caption.y - body.y) * 100 / body.height + '%'}
}
function hit(body: Body) {
  return {width: body.width / 10 + '%', height: body.height / 5.8 + '%',
    left: (body.x - body.width / 2) / 10 + '%', top: (body.y - body.height / 2) / 5.8 + '%'}
}
</script>

<template>
  <div id="apparatus" class="scene" :data-plane="scene.plane.kind" :data-direct="scene.direct"
    :role="'readoutPorts' in scene.plane ? 'group' : undefined"
    :aria-label="'readoutPorts' in scene.plane ? scene.label : undefined">
    <div class="stage">
      <svg class="hardware" viewBox="0 0 1000 580" aria-hidden="true">
        <PalsDrawing v-if="drawing.plane.kind === 'coincidence-plane'" :plane="drawing.plane"
          :parts="drawing.parts" :source="drawing.window" :animate="animate" :powered="powered"/>
        <MuonDrawing v-else-if="drawing.plane.kind === 'muon-bench'" :plane="drawing.plane" :parts="drawing.parts"/>
        <BenchDrawing v-else :scene="drawing"/>
        <g v-for="({path}, id) in instruments" :key="id" :data-wire="id" :data-powered="wirePowered(id)">
          <path :d="path" fill="none" stroke="#fff" stroke-width="4"/>
          <path :d="path" fill="none" :stroke="wirePowered(id) ? '#647e91' : '#a4b2bd'" stroke-width="2.2"
            :stroke-dasharray="wirePowered(id) ? undefined : '8 5'" stroke-linecap="round"/>
          <circle v-if="wirePowered(id) && animate" r="3" fill="#a4d7ea" stroke="#5d8298">
            <animateMotion dur="2.4s" repeatCount="indefinite" :path="path"/>
          </circle>
        </g>
      </svg>
      <ParticleFlow v-if="!('readoutPorts' in scene.plane)" :scene="scene" :enabled="animate"/>
      <template v-for="p in parts" :key="p.id">
        <button class="part-select" type="button" :style="hit(drawing.parts[p.id])"
          :data-part="p.id" :data-kind="p.kind" :aria-pressed="selection === p.id"
          @click="emit('select', p)">
          <span class="part-caption" :style="caption(drawing.parts[p.id])">{{ label(p) }}<small>{{ status(p) }}</small></span>
          <span class="hit" :style="{transform: `rotate(${-drawing.parts[p.id].angle}deg)`}">
            <img v-if="drawing.parts[p.id].image" :src="drawing.parts[p.id].image"
              :class="{'axial-motion': p.id === 'source' && axialMotion}"
              :data-loaded="p.id === 'source' ? scene.loaded : undefined" alt="" draggable="false">
            <img v-else-if="instruments[p.id]" :src="'/rig-' + instruments[p.id].asset + '.webp'"
              :data-asset="instruments[p.id].asset" :data-in-x="instruments[p.id].port.inX"
              :data-beam-y="instruments[p.id].port.beamY" alt="" draggable="false">
          </span>
        </button>
        <div v-if="selection === p.id && instruments[p.id]" class="entry"
          :style="position(drawing.parts[p.id].caption)">
          <slot name="entry" :part="p"/>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.scene {
  flex: 1; min-height: 320px; container-type: size; display: grid; place-items: center;
  border: 1px solid #d6dfe5; border-radius: 4px;
  background: radial-gradient(ellipse at 45% 44%, #fff, #f4f7f9);
  box-shadow: inset 0 2px 6px #33506508;
}
.stage { width: min(100cqw, 172.414cqh); aspect-ratio: 1000/580; position: relative; }
.hardware, .particle-flow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.scene .part-select {
  position: absolute; color: #20384c; border: 0; padding: 0; background: transparent;
  outline: none; pointer-events: none;
}
.part-caption, .hit, .entry { position: absolute; pointer-events: auto; }
.part-caption, .entry {
  transform: translate(-50%, -50%); white-space: nowrap; text-align: center;
  font-size: clamp(14px, 1.7cqw, 21px); line-height: 1.45; font-weight: 600;
}
.part-caption { padding: 4px 8px; border-radius: 5px; }
.part-caption small {
  display: block; color: #485d6c; font-size: .87em; font-weight: 450; font-variant-numeric: tabular-nums;
}
.hit { inset: 0; }
.hit::after { content: ""; position: absolute; inset: 0; border-radius: 5px; }
/* Exclude the transparent margins from the instrument focus ring. */
[data-kind=instrument] .hit::after { inset: 11% 1% 12%; }
[data-plane=rotary-plane] [data-part=detector] .hit::after { inset: -7% 0; }
.hit img { display: block; width: 100%; height: 100%; object-fit: contain; }
.hit img.axial-motion { animation: axial-motion 1.2s ease-in-out infinite alternate; }
@keyframes axial-motion { from { translate: -5% 0; } to { translate: 5% 0; } }
.entry { margin-top: clamp(48px, 5.5cqw, 68px); }
[data-plane=coincidence-plane] .entry { margin-top: clamp(24px, 3.4cqw, 35px); }
[data-plane=coincidence-plane] .part-caption { font-size: clamp(13px, 1.55cqw, 18px); }
[data-plane=muon-bench] .part-caption { font-size: clamp(13px, 1.55cqw, 18px); }
.part-select:hover .part-caption, .part-select[aria-pressed=true] .part-caption {
  color: var(--accent); background: #e7effb; box-shadow: inset 0 -2px #7396ca;
}
.part-select:hover .hit::after, .part-select[aria-pressed=true] .hit::after,
.part-select:focus-visible .hit::after, .part-select:focus-visible .part-caption {
  outline: 2px solid var(--accent); outline-offset: 3px;
}
</style>
