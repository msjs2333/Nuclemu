<script setup lang="ts">
import {computed} from 'vue'
import {radial} from './adapters/scene'
import type {Body, Scene} from './adapters/flowTypes'

const props = defineProps<{scene: Scene}>()
const plane = computed(() => props.scene.plane)
const source = computed(() => props.scene.parts.source)
const detector = computed(() => props.scene.parts.detector)
const rack = computed(() => props.scene.parts.foil ?? props.scene.parts.absorber)

function pose(body: Body) {
  return `translate(${body.x} ${body.y}) rotate(${-body.angle})`
}
function arc(radius: number, from: number, to: number) {
  const origin = {x: 0, y: 0}
  const a = radial(origin, from, radius), b = radial(origin, to, radius)
  return `M${a.x} ${a.y} A${radius} ${radius} 0 0 0 ${b.x} ${b.y}`
}
const symbol = computed(() => ({alpha: 'α', electron: 'β', gamma: 'γ', pulse: '•'})[props.scene.particle])
const probeMark = computed(() => plane.value.kind === 'magnetic-plane' ? 'Al'
  : props.scene.particle === 'gamma' ? 'NaI' : props.scene.particle === 'alpha' ? 'Si' : '')
</script>

<template>
  <g fill="none" stroke="#95a4af" stroke-width="1.2" stroke-linejoin="round">
    <defs>
      <linearGradient id="porcelain" x2=".3" y2="1">
        <stop stop-color="#fbfaf7"/><stop offset="1" stop-color="#e5e8e9"/>
      </linearGradient>
      <linearGradient id="probe" x2="0" y2="1">
        <stop stop-color="#e9edef"/><stop offset=".28" stop-color="#f9faf9"/>
        <stop offset="1" stop-color="#d9e1e6"/>
      </linearGradient>
      <linearGradient id="foil">
        <stop stop-color="#eff4f8"/><stop offset="1" stop-color="#b7c8d5"/>
      </linearGradient>
    </defs>

    <g v-if="plane.kind === 'linear-bench'" :transform="`translate(0 ${source.y})`">
      <rect x="38" y="107" width="605" height="6" rx="3" fill="#e7ecef" stroke="#bac6cd"/>
      <g v-for="part in rack && !scene.direct ? [source, rack, detector] : [source, detector]"
        :key="part.x" :transform="`translate(${part.x})`">
        <rect x="-5" :y="part === rack ? 63 : 38" width="10" :height="part === rack ? 40 : 65" fill="#edf0f1"/>
        <rect x="-27" y="101" width="54" height="6" rx="3" fill="url(#porcelain)"/>
      </g>
      <path :d="`M${scene.window.x} 0H${scene.entrance.x}`" class="axis"/>
    </g>

    <g v-if="plane.kind === 'linear-bench' && plane.sheet" :transform="pose(rack)" :data-sheet="plane.sheet.count">
      <g v-if="scene.direct">
        <path d="M-40 61V242M40 61V242" stroke="#b4c1ca" stroke-width="3"/>
      </g>
      <rect x="-43" y="-63" width="86" height="126" rx="7" fill="#f6f9fb" fill-opacity=".42"/>
      <rect x="-37" y="-45" width="74" height="101" rx="3" stroke="#bbc7ce"/>
      <g v-if="plane.sheet.count" :data-material="plane.sheet.material">
        <rect :x="-plane.sheet.width/2" :width="plane.sheet.width" y="-45" height="101"
          :fill="plane.sheet.material === 'Pb' ? '#687484' : 'url(#foil)'"/>
        <g v-if="plane.sheet.material === 'Al'">
          <path v-for="i in Math.min(plane.sheet.count, 12) - 1" :key="i"
            :d="`M${plane.sheet.width * (i / Math.min(plane.sheet.count, 12) - .5)} -45v101`" stroke="#9aabba" stroke-width="1"/>
        </g>
        <text y="-49" class="marking">{{ plane.sheet.material }}</text>
      </g>
    </g>

    <g v-else-if="plane.kind === 'rotary-plane'" :transform="`translate(${plane.center.x} ${plane.center.y})`">
      <circle r="232" fill="#eef1f3" stroke="#c4cfd6"/>
      <circle r="198" :fill="plane.chamber ? '#f1f7fa' : '#fcfdfe'" stroke="#d3dee4"/>
      <path v-for="n in 12" :key="n" :transform="`rotate(${-(n-1)*15})`"
        :d="n%2 ? 'M198 0h9' : 'M198 0h5'" :stroke="n%2 ? '#8396a5' : '#c1cdd3'"/>
      <g v-for="n in 6" :key="n" :transform="`rotate(${-(n-1)*30}) translate(219) rotate(${(n-1)*30})`">
        <text y="5">{{ (n-1)*30 }}°</text>
      </g>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="#d6e1e8" stroke-width="9" stroke-linecap="round"/>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="#a0b3bf"/>
      <path d="M-212 0H198" class="axis"/>
      <path v-if="scene.direct" d="M-16 0v50M16 0v50" class="axis"/>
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
      <rect x="-226" y="-109" width="452" height="218" rx="20" fill="#edf5fa" stroke="#b0c7d5"/>
      <g stroke="#6090ab" stroke-linecap="round" :opacity=".21 + plane.field / 800">
        <g v-for="row in [-1,0,1]" :key="row" :transform="`translate(0 ${row*68})`">
          <path v-for="col in 6" :key="col" :transform="`translate(${(col-3.5)*74})`" d="M-4 -4l8 8m0 -8-8 8"/>
        </g>
      </g>
      <g v-if="!scene.direct">
        <path :d="`M${-plane.radius} ${scene.window.y-plane.center.y+109}V109a${plane.radius} ${plane.radius} 0 0 1 ${2*plane.radius} 0V${scene.entrance.y-plane.center.y+109}`"
          :data-radius="plane.radius" stroke="#84adc1" stroke-width="1.6" stroke-dasharray="6 5"/>
        <path v-for="x in [-plane.radius,plane.radius]" :key="x" :transform="`translate(${x} 109)`"
          d="M-21 0h16M5 0h16" stroke="#91a9b7" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>
    <path v-if="scene.direct && plane.kind === 'magnetic-plane'"
      :d="`M${scene.window.x} ${source.y}H${scene.entrance.x}`" class="axis"/>

    <g :transform="pose(source)" :data-loaded="scene.loaded">
      <rect :x="source.width/2-22" y="-12" width="22" height="24" rx="4" fill="url(#probe)"/>
      <path :d="`M${source.width/2-17} 0h17`" stroke="#778e9d" :stroke-width="plane.kind === 'linear-bench' ? 8 : 5"/>
      <rect :x="-source.width/2" :y="-source.height/2" :width="source.width-17" :height="source.height"
        rx="11" fill="url(#porcelain)" class="shell"/>
      <g :transform="`translate(-8.5) rotate(${source.angle})`">
        <circle :r="source.height * .29" :fill="scene.loaded ? '#f8e7c5' : '#f6f8f9'"
          :stroke="scene.loaded ? '#cfaf73' : '#a8b8c3'" :stroke-dasharray="scene.loaded ? undefined : '4 3'"/>
        <text v-if="scene.loaded" class="isotope" y="7">{{ symbol }}</text>
      </g>
    </g>

    <g :transform="pose(detector)" data-probe="">
      <rect :x="detector.width/2-16" y="-6" width="16" height="12" rx="3" fill="#e0e6ea"/>
      <rect :x="-detector.width/2+4" :y="-detector.height*.45" :width="detector.width-16"
        :height="detector.height*.9" :rx="detector.height*.16" fill="url(#probe)" class="shell"/>
      <rect :x="-detector.width/2" :y="-detector.height*.36" width="8" :height="detector.height*.72"
        rx="3" :fill="plane.kind === 'magnetic-plane' ? 'url(#foil)' : '#aac1ce'"/>
      <text v-if="probeMark" class="marking" :transform="`rotate(${detector.angle})`" y="5">{{ probeMark }}</text>
    </g>
  </g>
</template>

<style scoped>
.shell { filter: drop-shadow(0 2px 2px #475c6e16); }
.axis { stroke: #adbec9; stroke-dasharray: 7 5; }
text { text-anchor: middle; stroke: none; fill: #536c7e; font-size: 14px; font-variant-numeric: tabular-nums; }
.marking { font-weight: 550; }
.isotope { font-size: 24px; font-weight: 600; fill: #786139; }
</style>
