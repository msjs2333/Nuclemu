<script setup lang="ts">
import type {Body, MuonBench} from './adapters/flowTypes'

defineProps<{plane: MuonBench; parts: Record<string, Body>}>()
</script>

<template>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g :transform="`translate(${parts.stop_detector.x} ${parts.stop_detector.y})`" data-muon-stopper>
      <path d="M-92 43H91" stroke="#c2cdd6" stroke-width="5"/>
      <rect x="-73" y="-36" width="146" height="72" rx="12" fill="#c1d8e1" stroke="#658498" stroke-width="2"/>
      <path d="M-59 -24H59M-59 22H59" stroke="#eaf4f7" stroke-width="2"/>
      <path v-if="plane.mode === 0" d="M-18 -107V-3m-5-6 5 6 5-6M-18 0l28 24" stroke="#ae753d" stroke-width="2" stroke-dasharray="5 4"/>
      <circle v-if="plane.mode === 0" cx="-18" cy="0" r="4" fill="#ae753d"/>
      <rect x="63" y="-8" width="22" height="16" rx="3" fill="#b9c5ce" stroke="#728a9c"/>
    </g>
    <path d="M255 154H420" stroke="#71889a" stroke-width="2.2"/>
    <g :transform="`translate(${parts.timing.x} ${parts.timing.y})`">
      <rect x="-80" y="-38" width="160" height="76" rx="8" fill="#e1ebf2" stroke="#758d9f" stroke-width="2"/>
      <path d="M-58 9h16V-13h16V9h27m12 0h12V-13h16V9h17" stroke="#52758e" stroke-width="2.2"/>
    </g>
    <g :transform="`translate(${parts.telescope.x} ${parts.telescope.y})`">
      <path d="M-93 99H96M-62 95L0 0l50 96" stroke="#9aabba" stroke-width="4"/>
      <path d="M0 -110V-85" stroke="#8196a7" stroke-width="1.7" stroke-dasharray="3 4"/>
      <text x="-14" y="-95" text-anchor="end" fill="#526879" font-size="19" stroke="none">竖直</text>
      <g :transform="`rotate(${plane.zenith})`" :data-zenith-deg="plane.zenith">
        <path d="M0 -107V72m-5 -7 5 7 5 -7" stroke="#ae753d" stroke-width="2" stroke-dasharray="5 4"/>
        <path d="M-64 -54V54m128 -108V54" stroke="#849caf" stroke-width="3"/>
        <rect v-for="offset in [-56, 40]" :key="offset" data-muon-paddle
          x="-76" :y="offset" width="152" height="16" rx="4" fill="#bdd4e0" stroke="#658498" stroke-width="2"/>
      </g>
      <circle r="8" fill="#e2eaf0" stroke="#71889a" stroke-width="2"/>
      <path d="M8 0H136" stroke="#71889a" stroke-width="2.2"/>
    </g>
  </g>
</template>
