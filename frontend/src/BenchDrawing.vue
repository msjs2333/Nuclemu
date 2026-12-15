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
</script>

<template>
  <g fill="none" stroke="#5e7282" stroke-width="1.25" stroke-linejoin="round">
    <defs>
      <linearGradient id="alloy" x2="0" y2="1">
        <stop stop-color="#8a9ba9"/><stop offset=".1" stop-color="#d5dfe6"/>
        <stop offset=".28" stop-color="#fcfdff"/><stop offset=".5" stop-color="#e0e7ed"/>
        <stop offset=".84" stop-color="#adbfcb"/><stop offset="1" stop-color="#8094a2"/>
      </linearGradient>
      <linearGradient id="enamel" x2="0" y2="1">
        <stop stop-color="#2d4c66"/><stop offset=".22" stop-color="#6791af"/>
        <stop offset=".48" stop-color="#476c8b"/><stop offset="1" stop-color="#243e55"/>
      </linearGradient>
      <linearGradient id="panel" x2=".55" y2="1">
        <stop stop-color="#fcfdff"/><stop offset=".6" stop-color="#dce5eb"/><stop offset="1" stop-color="#bfccd6"/>
      </linearGradient>
      <linearGradient id="target-gold">
        <stop stop-color="#c68719"/><stop offset=".4" stop-color="#ffeb93"/><stop offset="1" stop-color="#d49220"/>
      </linearGradient>
      <pattern id="flux" width="27" height="27" patternUnits="userSpaceOnUse">
        <circle cx="13.5" cy="13.5" r="6" stroke="#52809a"/>
        <path d="M11 11l5 5m0-5-5 5" stroke="#376882"/>
      </pattern>
      <g id="screw">
        <circle r="4.2" fill="#8395a3" stroke="#f7fbfd"/>
        <path d="M-2 1.5l4-3" stroke="#405568"/>
      </g>
      <g id="mount">
        <rect x="-13" y="25" width="26" height="80" fill="url(#panel)"/>
        <path d="M-7 30V90M7 30V90" stroke="#fff"/>
        <rect x="-25" y="69" width="50" height="18" rx="3" fill="url(#alloy)"/>
        <rect x="-49" y="85" width="98" height="21" rx="3" fill="url(#panel)"/>
        <path d="M-45 102H45" stroke="#8b9eac" stroke-width="3"/>
        <use href="#screw" x="-37" y="94"/><use href="#screw" x="37" y="94"/>
      </g>
    </defs>

    <g v-if="plane.kind === 'linear-bench'" :transform="`translate(0 ${source.y})`">
      <rect x="38" y="94" width="605" height="30" rx="4" fill="url(#alloy)"/>
      <path d="M40 111H641" stroke="#4e6678" stroke-width="5"/>
      <path d="M40 113H641" stroke="#99aebd"/>
      <path v-for="n in 97" :key="n" :d="`M${47 + n * 6} 116v${n%5 ? 3 : 6}`" stroke-width="1"/>
      <rect v-for="x in [58, 569]" :key="x" :x="x" y="124" width="54" height="8" rx="2" fill="#445360"/>
      <use v-for="part in [source, detector]" :key="part.x" href="#mount" :x="part.x"/>
      <use v-if="rack" href="#mount" :x="rack.x"/>
      <path :d="`M${scene.window.x} 0H${scene.entrance.x}`" stroke="#96aab9" stroke-dasharray="9 5 2 5"/>
    </g>

    <g v-if="plane.kind === 'linear-bench' && plane.sheet" :transform="pose(rack)" :data-sheet="plane.sheet.count">
      <g v-if="scene.direct">
        <rect v-for="x in [-39,33]" :key="x" :x="x" y="65" width="6" height="155" fill="url(#panel)" stroke="#96a9b6"/>
        <rect x="-44" y="207" width="88" height="13" rx="2" fill="url(#alloy)"/>
      </g>
      <rect x="-44" y="-64" width="88" height="128" rx="7" fill="#d0dfeb" fill-opacity=".16"/>
      <rect x="-36" y="-45" width="72" height="90" rx="2" stroke="#a6b6c3"/>
      <g v-if="plane.sheet.count" :data-material="plane.sheet.material">
        <rect :x="-plane.sheet.width/2" :width="plane.sheet.width" y="-50" height="100"
          :fill="plane.sheet.material === 'Pb' ? '#5f6b82' : 'url(#alloy)'"/>
        <g v-if="plane.sheet.material === 'Al'">
          <path v-for="i in Math.min(plane.sheet.count, 12) - 1" :key="i"
            :d="`M${plane.sheet.width * (i / Math.min(plane.sheet.count, 12) - .5)} -45v90`" stroke="#778699" stroke-width=".9"/>
        </g>
        <path :d="`M${2-plane.sheet.width/2} -44v88`" stroke="#fff" stroke-opacity=".72"/>
      </g>
      <g v-for="y in [-55,55]" :key="y" :transform="`translate(0 ${y})`">
        <rect x="-48" y="-10" width="96" height="20" rx="3" fill="url(#alloy)"/>
        <use href="#screw" x="-37"/><use href="#screw" x="37"/>
      </g>
      <text v-if="plane.sheet.count" y="-50" class="engraved">{{ plane.sheet.material }}</text>
    </g>

    <g v-else-if="plane.kind === 'rotary-plane'" :transform="`translate(${plane.center.x} ${plane.center.y})`">
      <circle r="233" fill="url(#panel)" stroke="#8296a6" stroke-width="2"/>
      <circle r="227" stroke="white" stroke-width="2"/>
      <circle r="198" :fill="plane.chamber ? '#e3edf2' : '#f4f7f9'" stroke="#839ba9"/>
      <circle r="194" stroke="#fff"/>
      <circle v-if="plane.chamber" r="188" stroke="#9ab1bf" stroke-width="3"/>
      <g v-for="n in 12" :key="n" :transform="`rotate(${n*30+15})`">
        <use href="#screw" x="216"/>
      </g>
      <path v-for="n in 180" :key="n" :transform="`rotate(${n*2})`"
        :d="`M200 0h${n%5 ? 5 : 11}`" :stroke-width="n%5 ? .8 : 1.6"/>
      <g v-for="n in 7" :key="n" :transform="`rotate(${-(n-1)*30}) translate(217) rotate(${(n-1)*30})`">
        <text class="engraved" y="5">{{ (n-1)*30 }}°</text>
      </g>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="#8198a9" stroke-width="19"/>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="white" stroke-width="15"/>
      <path :d="arc(plane.track, -5, plane.chamber ? 59 : 145)" stroke="#526976" stroke-width="6"/>
      <path d="M-212 0H229" stroke="#8397a9" stroke-dasharray="8 4 2 4"/>
      <path v-if="scene.direct" d="M-16 0v50M16 0v50" stroke="#8397a9" stroke-dasharray="4 4"/>
      <path v-if="plane.angle" :d="arc(78, 0, plane.angle)" stroke="#337da5" stroke-width="2"/>
      <g :transform="`rotate(${-plane.angle})`" :data-angle="plane.angle">
        <rect x="0" y="-10" :width="plane.track" height="20" fill="#bacfda" stroke="#819aaf"/>
        <path :d="`M0 -6H${plane.track} M0 6H${plane.track}`" stroke="#fff"/>
        <g :transform="`translate(${plane.track})`">
          <rect x="-21" y="-35" width="42" height="70" rx="6" fill="url(#enamel)"/>
          <use v-for="y in [-29,29]" :key="y" href="#screw" :y="y"/>
        </g>
      </g>
      <circle v-if="scene.direct" r="11" fill="url(#alloy)"/>
      <g :transform="`translate(0 ${scene.parts.target.y-plane.center.y})`" :data-target="plane.target ?? 'empty'">
        <circle r="29" fill="url(#panel)"/><circle r="21" fill="#f9fcfe"/>
        <circle v-if="!plane.chamber && plane.target" r="17" fill="url(#alloy)"/>
        <rect v-if="plane.chamber && plane.target" x="-10" y="-23" width="20" height="46" rx="2"
          :fill="plane.target === 'Au' ? 'url(#target-gold)' : 'url(#alloy)'"/>
        <path v-if="!plane.target" d="M-12 0h24M0 -12v24" stroke="#9babb6"/>
        <use href="#screw" y="-25"/><use href="#screw" y="25"/>
      </g>
    </g>

    <g v-else-if="plane.kind === 'magnetic-plane'" :transform="pose(scene.parts.magnet)">
      <rect x="-226" y="-109" width="452" height="218" rx="23" fill="url(#panel)"/>
      <rect x="-211" y="-98" width="422" height="204" rx="14" fill="#e3eff4" stroke="#93aab9"/>
      <rect x="-210" y="-98" width="420" height="204" rx="14" fill="url(#flux)" stroke="none"
        :opacity=".18 + plane.field / 380"/>
      <g v-for="x in [-218,218]" :key="x">
        <use v-for="y in [-80,0,80]" :key="y" href="#screw" :x="x" :y="y"/>
      </g>
      <g v-if="!scene.direct">
        <path :d="`M${-plane.radius} ${scene.window.y-plane.center.y+109}V109a${plane.radius} ${plane.radius} 0 0 1 ${2*plane.radius} 0V${scene.entrance.y-plane.center.y+109}`"
          :data-radius="plane.radius" stroke="#5792af" stroke-width="2" stroke-dasharray="6 5"/>
        <g v-for="x in [-plane.radius,plane.radius]" :key="x" :transform="`translate(${x} 109)`">
          <path d="M-26 -5h22V7h-22zM4 -5h22V7H4z" fill="url(#alloy)"/>
        </g>
      </g>
    </g>
    <path v-if="scene.direct && plane.kind === 'magnetic-plane'"
      :d="`M${scene.window.x} ${source.y}H${scene.entrance.x}`" stroke-dasharray="7 4"/>

    <g :transform="pose(source)" :data-loaded="scene.loaded">
      <g :transform="`scale(${source.width/106} ${source.height/68})`">
        <rect x="-53" y="-34" width="86" height="68" rx="5" fill="url(#panel)"/>
        <rect x="-47" y="-28" width="73" height="56" rx="3" fill="#bdcbd6"/>
        <path d="M16 -24H46V-13H53V13H46V24H16Z" fill="url(#alloy)"/>
        <path d="M28 0H53" stroke="#263e50" :stroke-width="plane.kind === 'linear-bench' ? 12 : 6"/>
        <path d="M45 -22v9m0 26v9" stroke="#355772" stroke-width="4"/>
        <circle cx="-10" r="24" fill="url(#alloy)"/>
        <circle cx="-10" r="18" :fill="scene.loaded ? '#ffd170' : '#e6ecef'"/>
        <circle v-if="!scene.loaded" cx="-10" r="12" stroke-dasharray="3 3"/>
        <text v-else class="isotope" :transform="`translate(-10) rotate(${source.angle})`" y="7">{{ symbol }}</text>
        <use v-for="y in [-25,25]" :key="y" href="#screw" x="-44" :y="y"/>
      </g>
    </g>

    <g :transform="pose(detector)" data-probe="">
      <g :transform="`scale(${detector.width/160} ${detector.height/80})`">
        <rect x="55" y="-12" width="25" height="24" rx="3" fill="url(#alloy)"/>
        <path d="M70 -11v22M75 -11v22"/>
        <rect x="-65" y="-34" width="128" height="68" rx="6" fill="url(#enamel)"/>
        <rect x="-78" y="-30" width="55" height="60" rx="3" fill="url(#alloy)"/>
        <rect x="-69" y="-40" width="13" height="80" rx="3" fill="url(#alloy)"/>
        <rect x="-29" y="-38" width="9" height="76" rx="2" fill="url(#alloy)"/>
        <rect x="-80" y="-24" width="4" height="48" :fill="plane.kind === 'magnetic-plane' ? '#edf4ff' : '#2a465a'"/>
        <path v-for="i in 5" :key="i" :d="`M${i*4+34} -30v60`" stroke="#213d52" stroke-width="2"/>
        <path d="M-17 -23H35M-17 23H35" stroke="#8aa7bd"/>
        <circle cx="27" r="4" :fill="scene.particle === 'gamma' && plane.kind !== 'magnetic-plane' ? '#c0f0de' : '#b9ddf9'"/>
        <path d="M-8 -12h21v24H-8z" fill="#daebf4"/>
        <path d="M-6 3h4l3-9 3 12 3-7h4" stroke="#335d7b" stroke-width="2"/>
        <text v-if="plane.kind === 'magnetic-plane'" x="-42" y="5" class="engraved">Al</text>
        <g v-else-if="plane.kind === 'linear-bench'">
          <path v-if="scene.particle === 'electron' || scene.particle === 'pulse'"
            d="M-49 -28v56m6 -56v56m6 -56v56" stroke="#6f8393" stroke-width="2"/>
          <text v-else x="-43" y="5" class="engraved">{{ scene.particle === 'gamma' ? 'NaI' : 'Si' }}</text>
        </g>
      </g>
    </g>
  </g>
</template>

<style scoped>
text { text-anchor: middle; stroke: none; fill: #273f53; font-variant-numeric: tabular-nums; }
.engraved { font-size: 14px; font-weight: 600; }
.isotope { font-size: 24px; font-weight: 650; }
</style>
