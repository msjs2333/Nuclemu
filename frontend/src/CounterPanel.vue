<script setup lang="ts">
import {computed, nextTick, reactive, watch} from 'vue'
import {fmt} from './display'
import {counterWindowName, deviceName, instrumentBinding} from './instrumentBindings'
import type {Course, Device, State} from './types'

type Window = State['counter_windows'][string][number]
const props = defineProps<{course: Course; device: Device; state: State}>()
const emit = defineEmits<{windowChange: [device: string, seconds: number, expected: number]}>()
const binding = computed(() => instrumentBinding(props.course, props.device.id))
const group = computed(() => binding.value.devices.length > 1 ? binding.value.component : undefined)
const panels = computed(() => binding.value.devices.filter(d => d.kind === 'counter').map(device => {
  const instrument = props.state.instruments[device.id]
  const windows = props.state.counter_windows[device.id] ?? []
  const last = windows.at(-1)
  const latest = last?.complete === false ? windows.at(-2) : last
  return {device, instrument, label: counterWindowName(props.course, device.id) ?? deviceName(props.course, device.id), windows, latest, running: props.state.gates[device.id]}
}))
function windowExposure(window: Window) { return window.end_exposure_s - window.start_exposure_s }
function counts(window: Window) { return window.counts.reduce((a, b) => a + b, 0) }
const timeline = computed(() => props.course.id === 'activation')
function physicalIntervals(window: Window) {
  const intervals: {start: number; end: number}[] = []
  for (const part of window.parts) {
    const previous = intervals.at(-1)
    if (previous?.end === part.start_s) previous.end = part.end_s
    else intervals.push({start: part.start_s, end: part.end_s})
  }
  return intervals.map(({start, end}) => `${fmt(start)}–${fmt(end)}`)
}
const windowDraft = reactive<Record<string, {value: string; expected: number}>>({})
function editWindow(device: string, value: string) {
  const instrument = props.state.instruments[device]
  const expected = windowDraft[device]?.expected ?? instrument.next_window_s ?? instrument.window_s
  windowDraft[device] = {value, expected}
}
function configureWindow(device: string, event: Event) {
  const input = event.target as HTMLInputElement
  const draft = windowDraft[device]
  if (draft && input.reportValidity()) {
    delete windowDraft[device]
    emit('windowChange', device, Number(input.value), draft.expected)
  }
}
const ledgers = new Map<string, HTMLElement>(), following = new Map<string, boolean>()
function follow(device: string, event: Event) {
  const box = event.target as HTMLElement
  following.set(device, box.scrollHeight - box.scrollTop - box.clientHeight < 24)
}
watch(() => panels.value.map(p => p.windows.length).join('/'), async () => {
  await nextTick()
  for (const [id, box] of ledgers) if (following.get(id) !== false) box.scrollTop = box.scrollHeight
})
</script>

<template>
  <div id="counter" class="counter-console" :class="{'single-counter': panels.length === 1}">
    <section v-for="panel in panels" :key="panel.device.id" class="counter-window" :data-device="panel.device.id" :aria-label="panel.label">
      <header><h2>{{ panel.label }}</h2><span class="window-state" :data-running="panel.running">{{ panel.running ? '采集中' : ['time_limit', 'count_limit'].includes(state?.instruments[panel.device.id]?.stop_reason ?? '') ? '到限暂停' : state?.instruments[panel.device.id]?.acquisition ? '暂停' : '等待开始' }}</span></header>
      <p class="window-caption">最近完整窗</p>
      <div class="window-reading"><strong>{{ panel.latest ? counts(panel.latest).toLocaleString('zh-CN') : '—' }}</strong><span>次</span>
        </div>
      <p v-if="panel.instrument && panel.instrument.readable_exposure_s > 0" class="counter-total">累计读数：<strong>{{ panel.instrument.counts.reduce((a, b) => a + b, 0).toLocaleString('zh-CN') }}</strong> 次 / <span>{{ fmt(panel.instrument.readable_exposure_s) }}</span> s</p>
      <p v-if="panel.instrument?.window_prefix_exposure_s" class="counter-history">含历史累计：<strong>{{ (panel.instrument.window_prefix_counts ?? []).reduce((a, b) => a + b, 0).toLocaleString('zh-CN') }}</strong> 次 / <span>{{ fmt(panel.instrument.window_prefix_exposure_s) }}</span> s（无逐窗明细）</p>
      <label v-if="group" class="window-setting">单次曝光 / s <input :id="'window-size-' + panel.device.id" type="number" min="0.000001" step="any" :value="windowDraft[panel.device.id]?.value ?? panel.instrument?.next_window_s ?? panel.instrument?.window_s" :disabled="panel.instrument?.clearing" @input="editWindow(panel.device.id, ($event.target as HTMLInputElement).value)" @change="configureWindow(panel.device.id, $event)"></label>
      <div :ref="el => { if (el) ledgers.set(panel.device.id, el as HTMLElement) }" class="window-ledger" tabindex="0" role="region" :aria-label="panel.label + ' 逐窗数据'" @scroll="follow(panel.device.id, $event)"><table>
        <thead><tr><th>窗号</th><th>实际曝光 / s</th><th>计数 / 次</th><th v-if="timeline">实验室时段 / s</th></tr></thead>
        <tbody><tr v-for="window in panel.windows" :key="window.number"><td>{{ window.number }}<small v-if="!window.complete" class="unfinished-window">{{ panel.running ? '未满窗' : '未满窗 · 已暂停' }}</small></td><td>{{ fmt(windowExposure(window)) }}</td><td>{{ counts(window).toLocaleString('zh-CN') }}</td>
          <td v-if="timeline"><div v-for="interval in physicalIntervals(window)" :key="interval">{{ interval }}</div></td></tr>
          <tr v-if="!panel.windows.length"><td :colspan="timeline ? 4 : 3">暂无逐窗读数</td></tr></tbody>
      </table></div>
    </section>
  </div>
</template>

<style scoped>
.counter-console { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; }
.single-counter { grid-template-columns:minmax(0,1fr); }
.counter-window { border:1px solid #aab6c0; border-top:3px solid #637786; background:#fff; padding:14px 18px; }
.counter-window header { display:flex; align-items:center; justify-content:space-between; }
.counter-window h2 { font-size:18px; margin:0; }
.window-state { font-size:13px; color:#53616d; }
.window-state[data-running="true"] { color:#197449; }
.window-reading { display:grid; grid-template-columns:auto 1fr; gap:0 9px; align-items:baseline; padding:12px 0; }
.window-caption { margin:12px 0 0; color:#53616d; font-size:13px; }
.counter-total, .counter-history { margin:6px 0; font-size:14px; font-variant-numeric:tabular-nums; }
.window-reading strong { font-size:48px; line-height:1.1; font-weight:600; font-variant-numeric:tabular-nums; color:#203c50; }
.window-setting { display:flex; align-items:center; gap:8px; margin:12px 0; }
.window-ledger { max-height:calc(100dvh - 310px); overflow:auto; border-top:1px solid #c5ccd3; }
table { width:100%; border-collapse:collapse; font-size:14px; }
.window-ledger table { table-layout:fixed; }
th, td { padding:7px 8px; text-align:right; font-variant-numeric:tabular-nums; }
th:first-child, td:first-child { text-align:left; }
.unfinished-window { display:block; font-size:12px; color:#65552e; }
th { position:sticky; top:0; background:#edf1f4; }
</style>
