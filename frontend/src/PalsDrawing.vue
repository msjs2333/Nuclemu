<script setup lang="ts">
import type {Body, Coincidence, Point} from './adapters/flowTypes'

const props = defineProps<{
  plane: Coincidence; parts: Record<string, Body>; source: Point; powered: boolean; animate: boolean
}>()

const samples = ['#b3c1ce', '#a3c8cc', '#d0bea2']

function line(start: Point, end: Point) {
  return `M${start.x} ${start.y}L${end.x} ${end.y}`
}

function electronics(arm: Coincidence['arms'][number]) {
  const gate = props.parts[`${arm.id}_gate`], timing = props.parts.timing
  const port = timing.y + (arm.id === 'start' ? -17 : 17)
  const cable = `M${arm.outlet.x} ${arm.outlet.y} Q${gate.x - gate.width / 2 - 23} ${gate.y} ${gate.x - gate.width / 2} ${gate.y}`
    + ` M${gate.x + gate.width / 2} ${gate.y} Q${timing.x - timing.width / 2} ${gate.y} ${timing.x - timing.width / 2} ${port}`
  return {gate, cable}
}
</script>

<template>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#afbec9" stroke-width="1.2">
      <rect x="58" y="334" width="155" height="9" rx="3" fill="#e1e8ed"/>
      <rect v-if="plane.mode !== 2" :x="source.x-32" :y="source.y-38" width="64" height="76" rx="12" fill="#eef3f6"/>
      <g v-if="plane.mode === 1" :data-sample="plane.sample" :transform="`translate(${source.x} ${source.y})`">
        <rect x="-21" y="-27" width="42" height="23" rx="4" :fill="samples[plane.sample]"/>
        <rect x="-21" y="4" width="42" height="23" rx="4" :fill="samples[plane.sample]"/>
        <circle r="4.5" fill="#c48b42" stroke="#996b33"/>
      </g>
      <g v-else-if="plane.mode === 2" :transform="`translate(${source.x} ${source.y})`">
        <rect x="-36" y="-31" width="72" height="62" rx="7" fill="#e5edf5"/>
        <path d="M-23 9h13v-18h20v18h13" stroke="#527c9e" stroke-width="3"/>
      </g>
    </g>
    <g v-for="arm in plane.arms" :key="arm.id" :data-arm="arm.id">
      <path v-if="plane.mode === 1" :d="line(source, arm.entrance)" :data-radiation="arm.id"
        stroke="#b6823e" stroke-width="2.2" stroke-dasharray="6 5"/>
      <circle v-if="plane.mode === 1 && animate" r="4" fill="#e4ad53">
        <animateMotion :path="line(source, arm.entrance)" dur="1.8s" repeatCount="indefinite"/>
      </circle>
      <path v-if="plane.mode === 2" :d="line(source, arm.entrance)" :data-reference="arm.id"
        stroke="#6c95b6" stroke-width="2.2" stroke-dasharray="4 5"/>
      <path :d="electronics(arm).cable" :data-gate-wire="arm.id" :stroke="powered ? '#647e91' : '#a4b2bd'"
        stroke-width="2.2" :stroke-dasharray="powered ? undefined : '8 5'"/>
      <g :transform="`translate(${electronics(arm).gate.x} ${electronics(arm).gate.y})`">
        <rect x="-58" y="-22.5" width="116" height="45" rx="6" fill="#dbe6ee" stroke="#95aaba"/>
        <path d="M-32 8h17v-16h30v16h17" stroke="#4c728d" stroke-width="2.2"/>
      </g>
    </g>
    <g :transform="`translate(${parts.timing.x} ${parts.timing.y})`">
      <rect x="-69" y="-31" width="138" height="62" rx="7" fill="#dce9f1" stroke="#95aaba"/>
      <path d="M-41 5h15v-15h20V5h15m7 0h15v-15h10" stroke="#4c728d" stroke-width="2.2"/>
    </g>
  </g>
</template>
