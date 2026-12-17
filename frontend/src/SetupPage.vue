<script setup lang="ts">
import {computed, nextTick, onMounted, onBeforeUnmount, ref, watch} from 'vue'
import {drawConnections} from '/draw.js'
import ApparatusFigure from './ApparatusFigure.vue'
import ApparatusScene from './ApparatusScene.vue'
import MarkdownBody from './MarkdownBody.vue'
import {apparatusOverview} from './apparatusOverview'
import {courseAdapter} from './adapters/coursePresentation'
import {hasIllustration} from './adapters/rigAssets'
import {errorMessage} from './api'
import type {Act, Course, InstrumentBinding, Parameter, Part, State, SwitchBinding} from './types'

const props = defineProps<{course: Course; settings: Record<string, number>; act: Act;
  outputEnabled: Record<string, boolean>; gates: Record<string, boolean>; particleFlow?: State['particle_flow'];
  worldPaused?: boolean}>()
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(motion.matches)
const animate = ref(true)
function motionChanged() { reduced.value = motion.matches }
onMounted(() => motion.addEventListener('change', motionChanged))
onBeforeUnmount(() => motion.removeEventListener('change', motionChanged))
const emit = defineEmits<{device: [id: string]; notice: [message: string]}>()
const selection = ref<string | null>(null)
const overview = computed(() => apparatusOverview(props.course))
const part = computed(() => props.course.components.find(p => p.id === selection.value))
const panel = ref<'operation' | 'introduction'>('operation')
const adapter = computed(() => courseAdapter(props.course.id))
const presentation = computed(() => adapter.value?.setup(props))
const labels = computed(() => {
  const counts = new Map<string, number>()
  for (const p of props.course.components) counts.set(p.label, (counts.get(p.label) ?? 0) + 1)
  return new Map(props.course.components.map(p => [p.id,
    counts.get(p.label)! > 1 ? `${p.label}（${p.id}）` : p.label]))
})
const instruments = computed(() => {
  const groups = new Map<string | null, InstrumentBinding[]>()
  for (const binding of props.course.bindings.instruments) {
    const entries = groups.get(binding.component) ?? []
    entries.push(binding)
    groups.set(binding.component, entries)
  }
  return groups
})
const switches = computed(() => props.course.bindings.switches)
const outputsByPart = computed(() => {
  const groups = new Map<string, string[]>()
  for (const toggle of switches.value) {
    if (toggle.component === null) continue
    groups.set(toggle.component, [...(groups.get(toggle.component) ?? []), ...toggle.outputs])
  }
  return groups
})
const controls = computed(() => {
  // A shared physical parameter has one editor, owned by its first declared part.
  const owners = new Map<string, Part>()
  for (const part of props.course.components) for (const key of part.parameters) {
    if (!owners.has(key)) owners.set(key, part)
  }
  const groups = props.course.components.map(part => ({
    part: part as Part | null, parameters: props.course.parameters.filter(p => owners.get(p.key) === part),
  })).filter(group => group.parameters.length)
  const unbound = props.course.parameters.filter(p => !owners.has(p.key))
  if (unbound.length) groups.push({part: null, parameters: unbound})
  return groups
})
const powered = computed(() => props.course.bindings.switches.some(toggle =>
  toggle.outputs.some(id => props.outputEnabled[id])))
const connections = computed(() => props.course.connections.map(edge => {
  const outputs = outputsByPart.value.get(edge.source)
  return {...edge, active: edge.kind === 'particle' || !outputs?.length || outputs.some(id => props.outputEnabled[id])}
}))
function label(p: Part) { return labels.value.get(p.id) ?? p.label }
function instrumentLabel(binding: InstrumentBinding, p?: Part) {
  if (p && instruments.value.get(p.id)?.length === 1 && binding.label === p.label) return label(p)
  const duplicates = props.course.bindings.instruments.filter(other => other.label === binding.label)
  return duplicates.length > 1 ? `${binding.label}（${binding.devices[0]}）` : binding.label
}
function status(p: Part) {
  const special = presentation.value?.statuses[p.id]
  const outputs = outputsByPart.value.get(p.id)
  if (outputs?.length) {
    const output = outputs.some(id => props.outputEnabled[id]) ? '探测开启' : '探测关闭'
    return special ? special + ' · ' + output : output
  }
  if (special !== undefined) return special
  const bindings = instruments.value.get(p.id)
  if (bindings?.length) return bindings.some(binding => binding.devices.some(id => props.gates[id])) ? '采集中' : '待机'
  return ''
}
type Edit = {base: number; value: number | string}
const edits = ref(new Map<string, Edit>())
const pending = ref<ReadonlyMap<string, Edit> | null>(null)
const conflicts = computed(() => new Map([...edits.value]
  .filter(([key, edit]) => props.settings[key] !== edit.base)
  .map(([key]) => [key, props.settings[key]])))
const error = ref('')
const diagram = ref<HTMLElement>()
const wiring = ref<HTMLCanvasElement>()
const help = ref<HTMLDialogElement>()
let observer: ResizeObserver | undefined
function paint() {
  if (wiring.value?.clientWidth) drawConnections(wiring.value, connections.value)
}
onMounted(() => {
  if (!diagram.value) return
  observer = new ResizeObserver(paint)
  observer.observe(diagram.value)
  paint()
})
onBeforeUnmount(() => observer?.disconnect())
watch(connections, paint, {flush: 'post'})
watch(() => props.course.id, () => {
  selection.value = null
  panel.value = 'operation'
  edits.value = new Map()
  pending.value = null
  error.value = ''
  help.value?.close()
}, {immediate: true})
function edit(key: string, event: Event) {
  const raw = (event.target as HTMLInputElement).value
  const value = raw === '' ? '' : Number(raw)
  const base = edits.value.get(key)?.base ?? props.settings[key]
  if (!pending.value?.has(key) && value === props.settings[key]) edits.value.delete(key)
  else edits.value.set(key, {base, value})
}
function choose(p: Part) {
  selection.value = p.id
  panel.value = 'introduction'
}
async function tabKey(event: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  panel.value = event.key === 'Home' ? 'operation' : event.key === 'End' ? 'introduction'
    : panel.value === 'operation' ? 'introduction' : 'operation'
  await nextTick()
  document.getElementById(panel.value + '-tab')?.focus()
}
async function switchOutput(output: string, event: Event) {
  try { await props.act('output', {output, enabled: (event.target as HTMLInputElement).checked}) }
  catch (e) { error.value = errorMessage(e) }
}
function partLabel(id: string) { return labels.value.get(id) ?? id }
function outputLabel(toggle: SwitchBinding) {
  const name = toggle.component === null ? toggle.label : partLabel(toggle.component)
  return toggle.label.trimEnd().endsWith('输出') ? name : name + '输出'
}
function appliedValue(parameter: Parameter) {
  const value = conflicts.value.get(parameter.key)
  return parameter.options?.find(option => option.value === value)?.label
    ?? [value, parameter.unit].filter(item => item !== '').join(' ')
}
async function apply() {
  if (pending.value || !edits.value.size) return
  const editor = edits.value
  const submitted = new Map(editor)
  const values = Object.fromEntries([...submitted].map(([key, edit]) => [key, edit.value]))
  const expected = Object.fromEntries([...submitted].map(([key, edit]) => [key, conflicts.value.get(key) ?? edit.base]))
  pending.value = submitted
  error.value = ''
  try {
    await props.act('configure', {values, expected})
    await nextTick()
    if (editor !== edits.value) return
    for (const [key, sent] of submitted) {
      const edit = editor.get(key)
      if (edit === sent || edit?.value === props.settings[key]) editor.delete(key)
      else if (edit) editor.set(key, {base: props.settings[key], value: edit.value})
    }
    emit('notice', '已更新装置工况。')
  } catch (e) {
    if (editor === edits.value) {
      error.value = errorMessage(e)
      for (const [key, edit] of editor) if (edit.value === props.settings[key]) editor.delete(key)
    }
  } finally {
    if (editor === edits.value) pending.value = null
  }
}
</script>

<template>
  <section id="setup" class="page" :class="{'pals-setup': course.id === 'pals'}">
    <div class="rig">
      <div class="apparatus-scene">
        <div class="section-title">
          <h2>装置示意</h2>
          <button v-if="overview || course.components.length" id="show-connections" type="button" @click="help?.showModal()">装置与接线</button>
        </div>
        <ApparatusScene v-if="presentation" :scene="presentation.scene" :parts="course.components"
          :selection="selection" :label="label" :status="status" :powered="powered" :output-enabled="outputEnabled"
          :animate="animate && !reduced && !worldPaused" @select="choose">
          <template #entry="{part: p}">
            <button v-for="(binding, index) in instruments.get(p.id)" :key="binding.id" :id="index === 0 ? 'open-instrument' : undefined"
              type="button" @click="emit('device', binding.devices[0])">打开{{ instrumentLabel(binding, p) }}</button>
          </template>
        </ApparatusScene>
        <div v-else class="schematic-scene">
          <div id="apparatus" ref="diagram" class="apparatus schematic-apparatus"
            :style="{'--part-count': course.components.length}" @load.capture="paint">
            <canvas class="wiring" ref="wiring" aria-hidden="true"></canvas>
            <div v-for="p in course.components" :key="p.id" class="apparatus-part">
              <button type="button" class="part-select" :data-part="p.id" :data-kind="p.kind" :aria-pressed="p.id === selection"
                :aria-label="[label(p), status(p)].filter(Boolean).join(' · ')" @click="choose(p)">
                <ApparatusFigure :parts="[p]" :labels="labels"/>
                <span class="part-caption">{{ hasIllustration(p.illustration) ? label(p) : '' }}<small>{{ status(p) }}</small></span>
              </button>
              <div class="part-entry" v-if="p.id === selection && instruments.has(p.id)">
                <button v-for="(binding, index) in instruments.get(p.id)" :key="binding.id" :id="index === 0 ? 'open-instrument' : undefined"
                  type="button" @click="emit('device', binding.devices[0])">打开{{ instrumentLabel(binding, p) }}</button>
              </div>
            </div>
          </div>
        </div>
        <div v-if="instruments.has(null)" class="unplaced-instruments" role="group" aria-label="仪器">
          <button v-for="binding in instruments.get(null)" :key="binding.id" type="button"
            @click="emit('device', binding.devices[0])">打开{{ instrumentLabel(binding) }}</button>
        </div>
        <div v-if="presentation" class="flow-note">
          <label><input type="checkbox" :checked="animate && !reduced" :disabled="reduced"
            @change="animate = !animate">动画</label>
        </div>
      </div>
      <aside id="component" class="setup-panel">
        <div class="setup-tabs" role="tablist" aria-label="装置工具">
          <button id="operation-tab" role="tab" :aria-selected="panel === 'operation'" :tabindex="panel === 'operation' ? 0 : -1" aria-controls="operation-panel" @click="panel = 'operation'" @keydown="tabKey">操作面板</button>
          <button id="introduction-tab" role="tab" :aria-selected="panel === 'introduction'" :tabindex="panel === 'introduction' ? 0 : -1" aria-controls="introduction-panel" @click="panel = 'introduction'" @keydown="tabKey">装置介绍</button>
        </div>
        <div v-show="panel === 'operation'" id="operation-panel" role="tabpanel" aria-labelledby="operation-tab">
        <form v-if="controls.length" @submit.prevent="apply">
          <fieldset v-for="group in controls" :key="group.part?.id">
          <legend>{{ group.part ? label(group.part) : '实验参数' }}</legend>
          <label v-for="p in group.parameters" :key="p.key">{{ p.label }}{{ p.unit ? ' / ' + p.unit : '' }}
            <select v-if="p.options?.length" :name="p.key" :value="edits.get(p.key)?.value ?? settings[p.key]" @change="edit(p.key, $event)">
              <option v-for="option in p.options" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
            <input v-else :name="p.key" :value="edits.get(p.key)?.value ?? settings[p.key]" @input="edit(p.key, $event)" type="number" :min="p.minimum" :max="p.maximum"
              :step="p.integer ? 1 : 'any'" required>
            <small v-if="conflicts.has(p.key)" class="setting-conflict" role="status">当前值已改为 {{ appliedValue(p) }}，应用参数将使用你的输入。</small>
          </label>
          <dl v-if="group.part && presentation?.summaries?.[group.part.id]?.length" class="foil-summary">
            <div v-for="entry in presentation.summaries[group.part.id]" :key="entry.label"><dt>{{ entry.label }}</dt><dd>{{ entry.value }}</dd></div>
          </dl>
          </fieldset>
          <button :disabled="!!pending || !edits.size">应用参数</button>
        </form>
        <div v-if="switches.length" class="output-controls">
          <label v-for="toggle in switches" :key="toggle.id" class="output-switch">
            <input :id="'output-' + toggle.id" type="checkbox" role="switch" :checked="outputEnabled[toggle.id]"
              @change="switchOutput(toggle.id, $event)"><span>{{ outputLabel(toggle) }}</span>
          </label>
        </div>
        </div>
        <div v-show="panel === 'introduction'" id="introduction-panel" role="tabpanel" aria-labelledby="introduction-tab">
          <template v-if="part"><h2>{{ label(part) }}</h2><p v-if="part.description" class="part-description">{{ part.description }}</p><p v-if="status(part)" class="part-status">{{ status(part) }}</p>
          </template>
          <p v-else>点击装置展示详情</p>
        </div>
        <p v-if="error" class="notice" role="alert">{{ error }}</p>
      </aside>
    </div>
    <dialog ref="help" id="connections" aria-labelledby="connections-title">
      <header class="connections-heading"><h2 id="connections-title">装置与接线</h2><button id="close-connections" type="button" @click="help?.close()">关闭</button></header>
      <MarkdownBody v-if="overview" :source="overview"/>
      <table v-else-if="course.connections.length" class="connection-table">
        <thead><tr><th scope="col">起点</th><th scope="col">终点</th><th scope="col">类型</th><th scope="col">连接</th></tr></thead>
        <tbody><tr v-for="(edge, index) in course.connections" :key="index">
          <td>{{ partLabel(edge.source) }}</td><td>{{ partLabel(edge.target) }}</td>
          <td>{{ edge.kind === 'particle' ? '粒子路径' : '信号线' }}</td><td>{{ edge.label }}</td>
        </tr></tbody>
      </table>
      <p v-else>这套装置没有接线。</p>
    </dialog>
  </section>
</template>

<style scoped>
#setup .rig { grid-template-columns: minmax(0, 1fr) 300px; gap: 20px; align-items: stretch; min-height: calc(100dvh - 74px); }
.apparatus-scene { display: flex; flex-direction: column; min-height: 0; min-width: 0; }
#setup .apparatus { flex: 1; height: auto; min-height: 320px; background-image: none; --rig-image-height: clamp(175px, 28vh, 270px); gap: 4px; padding: 12px 8px; }
.schematic-scene { display: flex; flex: 1; overflow-x: auto; }
#setup .schematic-apparatus { min-width: calc(var(--part-count) * 8.75rem); min-height: 225px; align-items: center; --rig-image-height: 100px; }
#setup .schematic-apparatus .part-select { grid-template-rows: var(--rig-image-height) minmax(44px, auto); }
.schematic-apparatus :deep(.rig-symbol) { max-height: calc(100% - 8px); overflow: auto; }
#setup .schematic-apparatus .part-entry { display: grid; height: auto; gap: 4px; margin-top: 4px; justify-content: stretch; }
#setup .schematic-apparatus .part-entry button { white-space: normal; overflow-wrap: anywhere; }
.unplaced-instruments { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.apparatus-part { flex: 1 1 0; min-width: 0; }
#setup .apparatus .part-select { width: 100%; display: grid; grid-template-rows: var(--rig-image-height) 52px; align-items: start; padding: 0; border: 1px solid transparent; border-bottom-width: 4px; border-radius: 3px; }
#setup .apparatus .part-select:hover { border-color: var(--line); background: var(--accent-soft); }
#setup .apparatus .part-select[aria-pressed=true] { border-color: #7396ca; border-bottom-color: var(--accent); background: #edf3fc; }
#setup .apparatus .part-select[aria-pressed=true] .part-caption { box-shadow: none; }
#setup .apparatus .part-select:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
#setup .apparatus .part-caption { padding: 6px 4px; font-size: 14px; line-height: 1.4; overflow-wrap: anywhere; }
#setup .apparatus .part-caption small { font-size: 12px; }
.part-entry { height: 44px; display: flex; justify-content: center; align-items: end; }
#setup .apparatus .part-entry button { flex: none; width: auto; display: block; padding: 6px 10px; border: 1px solid var(--line); border-radius: 3px; background: #fff; font-size: 13px; }
#setup .apparatus .part-entry button:hover { border-color: var(--accent); background: var(--accent-soft); }
#setup #component { margin-top: 0; padding: 0 16px 18px; background: #f2f4f6; border: 1px solid #c6cdd5; border-radius: 3px; min-height: 0; align-self: stretch; }
.setup-tabs { display: flex; margin: 0 -16px 18px; border-bottom: 1px solid #c6cdd5; }
.setup-tabs button { flex: 1; border: 0; border-radius: 0; background: transparent; padding: 12px 6px; color: #394354; }
.setup-tabs button[aria-selected=true] { background: #fff; color: #3859d9; box-shadow: inset 0 -3px #3859d9; font-weight: 600; }
#setup #component form { display: grid; gap: 14px; margin: 0; }
#setup #component fieldset { min-width: 0; margin: 0; padding: 0; border: 0; display: grid; gap: 12px; }
#setup #component fieldset + fieldset { padding-top: 16px; border-top: 1px solid #c6cdd5; }
#setup #component legend { padding: 0; margin-bottom: 10px; font-size: 14px; font-weight: 600; }
#setup #component label { width: 100%; font-size: 14px; color: #283442; }
#setup.pals-setup #component form { gap: 10px; }
#setup.pals-setup #component fieldset { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
#setup.pals-setup #component fieldset + fieldset { padding-top: 10px; }
#setup.pals-setup #component legend { margin-bottom: 6px; }
#setup.pals-setup #component fieldset label { align-self: end; }
.setting-conflict { display: block; color: #765018; margin-top: 4px; }
#setup #component, .connection-table { overflow-wrap: anywhere; }
.part-description { white-space: pre-wrap; }
#component input, #component select { width: 100%; }
#component .output-controls { margin-top: 20px; padding-top: 16px; border-top: 1px solid #c6cdd5; display: grid; gap: 12px; }
#component .output-switch input { appearance: none; flex: 0 0 34px; width: 34px; height: 20px; margin: 0; padding: 0; border: 1px solid #7b8792; border-radius: 12px; background: #a6afb7; position: relative; cursor: pointer; }
#component .output-switch input::after { content: ''; position: absolute; width: 14px; height: 14px; top: 2px; left: 2px; background: #fff; border-radius: 50%; }
#component .output-switch input:checked { background: var(--accent); border-color: var(--accent); }
#component .output-switch input:checked::after { left: 16px; }
#component .output-switch input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
#component .output-switch input:disabled { cursor: default; opacity: .55; }
#setup #component .foil-summary { display: grid; gap: 6px; margin: 0; padding-top: 4px; color: #394354; font-size: 13px; font-variant-numeric: tabular-nums; }
.foil-summary > div { display: flex; justify-content: space-between; gap: 12px; }
.foil-summary dd { margin: 0; text-align: right; }
#show-connections { font-size: 13px; }
#connections { width: min(720px, calc(100vw - 64px)); max-width: none; max-height: calc(100dvh - 64px); margin: auto; padding: 20px 24px; font-size: 15px; }
.connection-table { width: 100%; table-layout: fixed; }
.connections-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 16px; }
.connections-heading h2 { margin: 0; }
#connections :deep(.markdown-body) { max-width: none; font-size: 15px; line-height: 1.75; }
.flow-note { display: flex; align-items: baseline; gap: 12px; padding: 10px 0 0; color: #536170; font-size: 13px; }
.flow-note label { white-space: nowrap; }
</style>
