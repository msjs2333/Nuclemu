<script setup lang="ts">
import {computed} from 'vue'
import {radial} from './adapters/scene'
import type {Body, Scene} from './adapters/flowTypes'

const props = defineProps<{scene: Scene}>()
const plane = computed(() => props.scene.plane)
const detector = computed(() => props.scene.parts.detector)
const materialFill = {Al: 'url(#foil)', Cu: '#c78b68', Zr: '#8298ad', Pb: '#687484',
  'α-Fe': '#485662', 'SS-310': '#d5dde2', 'SNP': '#8e4c35', 'α-Fe₂O₃': '#ad513f'}

function pose(body: Body) {
  return `translate(${body.x} ${body.y}) rotate(${-body.angle})`
}
function arc(radius: number, from: number, to: number) {
  const origin = {x: 0, y: 0}
  const a = radial(origin, from, radius), b = radial(origin, to, radius)
  return `M${a.x} ${a.y} A${radius} ${radius} 0 0 0 ${b.x} ${b.y}`
}
</script>

<template>
  <g fill="none" stroke="#95a4af" stroke-width="1.2" stroke-linejoin="round">
    <defs>
      <linearGradient id="porcelain" x2=".3" y2="1">
        <stop stop-color="#fbfaf7"/><stop offset="1" stop-color="#e5e8e9"/>
      </linearGradient>
      <linearGradient id="foil">
        <stop stop-color="#eff4f8"/><stop offset="1" stop-color="#b7c8d5"/>
      </linearGradient>
    </defs>

    <g v-if="plane.kind === 'linear-bench'">
      <rect x="26" :y="plane.rail" width="629" height="6" rx="3" fill="#e7ecef" stroke="#bac6cd"/>
      <g v-if="plane.axialDrive" data-axial-drive :transform="`translate(${scene.parts.source.x} ${plane.rail})`">
        <rect x="-68" y="-1" width="136" height="9" rx="3" fill="#d2dde4" stroke="#8097a7"/>
        <path d="M-52 16H52M-46 12l-6 4 6 4m92-8 6 4-6 4" stroke="#647f92" stroke-width="1.6"/>
      </g>
      <g :transform="`translate(${detector.x - 7} ${plane.saddle})`">
        <rect x="-12" width="24" :height="plane.rail-plane.saddle" fill="url(#porcelain)"/>
        <rect x="-40" width="80" height="5" rx="2" fill="#ebeff1"/>
        <rect x="-41" :y="plane.rail-plane.saddle-5" width="82" height="5" rx="2" fill="url(#porcelain)"/>
      </g>
      <path :d="`M${scene.window.x} ${scene.window.y}H${scene.entrance.x}`" class="axis"/>
      <g v-if="plane.sheet" :transform="`translate(${plane.sheet.center.x} ${plane.sheet.center.y})`"
        :data-sheet="plane.sheet.count">
        <g v-if="scene.direct" :transform="`translate(0 ${plane.rail - scene.window.y})`">
          <path :d="`M-31 0V${scene.window.y-plane.sheet.center.y}M31 0V${scene.window.y-plane.sheet.center.y}`" stroke="#b4c1ca" stroke-width="3"/>
          <rect x="-36" width="72" height="5" rx="2" fill="url(#porcelain)"/>
        </g>
        <g v-if="plane.sheet.material && plane.sheet.count" :data-material="plane.sheet.material">
          <rect :x="-plane.sheet.width/2" :width="plane.sheet.width"
            :y="1-plane.sheet.height/2" :height="plane.sheet.height-2"
            :fill="materialFill[plane.sheet.material]"/>
          <g v-if="!plane.axialDrive && plane.sheet.material !== 'Pb'">
            <path v-for="i in Math.min(plane.sheet.count, 12) - 1" :key="i"
              :d="`M${plane.sheet.width * (i / Math.min(plane.sheet.count, 12) - .5)} ${1-plane.sheet.height/2}v${plane.sheet.height-2}`"
              stroke="#9aabba" stroke-width="1"/>
          </g>
          <text y="-41" class="material">{{ plane.sheet.material }}</text>
        </g>
      </g>
    </g>

    <g v-else-if="plane.kind === 'activation-bench'" :data-phase="plane.phase">
      <rect x="40" y="326" width="275" height="9" rx="3" fill="#d4dfe6"/>
      <rect x="446" y="326" width="271" height="9" rx="3" fill="#d4dfe6"/>
      <path d="M315 330H446" class="axis"/>
      <circle v-for="x in [265, 475]" :key="x" :cx="x" cy="232" r="11" stroke-dasharray="3 3"/>
      <path v-if="scene.loaded" :d="`M${scene.window.x} ${scene.window.y}H${scene.entrance.x}`" class="axis"/>
      <g :transform="pose(scene.parts.sample)">
        <rect x="-14" y="-27" width="28" height="54" rx="3" fill="url(#foil)" stroke="#657e90"/>
        <text y="5" class="material">Ag</text>
      </g>
    </g>
    <g v-else-if="plane.kind === 'rotary-plane'" :transform="`translate(${plane.center.x} ${plane.center.y})`">
      <circle r="275" fill="#eef1f3" stroke="#c4cfd6"/>
      <circle r="245" :fill="plane.chamber ? '#f1f7fa' : '#fcfdfe'" stroke="#d3dee4"/>
      <path v-for="n in 12" :key="n" :transform="`rotate(${-(n-1)*15})`"
        :d="n%2 ? 'M245 0h6' : 'M245 0h3'" :stroke="n%2 ? '#8396a5' : '#c1cdd3'"/>
      <g v-for="n in 6" :key="n" :transform="`rotate(${-(n-1)*30}) translate(262) rotate(${(n-1)*30})`">
        <text y="5">{{ (n-1)*30 }}°</text>
      </g>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="#d6e1e8" stroke-width="9" stroke-linecap="round"/>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="#a0b3bf"/>
      <path d="M-154 0H245" class="axis"/>
      <path v-if="scene.direct" d="M-16 0v54M16 0v54" class="axis"/>
      <path v-if="plane.angle" :d="arc(78, 0, plane.angle)" stroke="#7c9eb4" stroke-width="1.6"/>
      <g :transform="`rotate(${-plane.angle})`" :data-angle="plane.angle">
        <rect x="0" y="-6" :width="plane.track" height="12" fill="#e1eaf0" stroke="#a2b5c2"/>
        <g :transform="`translate(${plane.track})`">
          <rect x="-17" :y="-detector.height/2-7" width="34" :height="detector.height+14" rx="6" fill="#c2d3de"/>
        </g>
      </g>
      <circle v-if="scene.direct" r="8" fill="#f6f9fa"/>
      <g :transform="`translate(0 ${scene.parts.target.y-plane.center.y})`" :data-target="plane.target ?? 'empty'">
        <circle r="27" fill="url(#porcelain)"/>
        <circle v-if="!plane.chamber && plane.target" r="17" fill="url(#foil)"/>
        <rect v-if="plane.chamber && plane.target" x="-9" y="-21" width="18" height="42" rx="2"
          :fill="plane.target === 'Au' ? '#f1cd75' : 'url(#foil)'" :stroke="plane.target === 'Au' ? '#bf9a4e' : '#99aaba'"/>
        <path v-if="!plane.target" d="M-11 0h22M0 -11v22"/>
      </g>
    </g>

    <g v-else-if="plane.kind === 'magnetic-plane'" :transform="pose(scene.parts.magnet)">
      <rect x="-230" y="-104" width="460" height="208" rx="20" fill="#edf5fa" stroke="#b0c7d5"/>
      <g stroke="#6090ab" stroke-linecap="round" :opacity=".21 + plane.field / 800">
        <g v-for="row in [-1,0,1]" :key="row" :transform="`translate(0 ${row*68})`">
          <path v-for="col in 6" :key="col" :transform="`translate(${(col-3.5)*74})`" d="M-4 -4l8 8m0 -8-8 8"/>
        </g>
      </g>
      <g v-if="!scene.direct">
        <path :d="`M${-plane.radius} ${scene.window.y-plane.center.y+104}V104a${plane.radius} ${plane.radius} 0 0 1 ${2*plane.radius} 0V${scene.entrance.y-plane.center.y+104}`"
          :data-radius="plane.radius" stroke="#84adc1" stroke-width="1.6" stroke-dasharray="6 5"/>
        <path v-for="x in [-plane.radius,plane.radius]" :key="x" :transform="`translate(${x} 104)`"
          d="M-21 0h16M5 0h16" stroke="#91a9b7" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>
    <path v-if="scene.direct && plane.kind === 'magnetic-plane'"
      :d="`M${scene.window.x} ${scene.window.y}H${scene.entrance.x}`" class="axis"/>

  </g>
</template>

<style scoped>
.axis { stroke: #adbec9; stroke-dasharray: 7 5; }
text { text-anchor: middle; stroke: none; fill: #536c7e; font-size: 14px; font-variant-numeric: tabular-nums; }
.material { font-weight: 600; stroke: #fff; stroke-width: 3; paint-order: stroke; }
</style>
