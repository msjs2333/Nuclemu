<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import {linearScale, pointerChannels, drawSpectrum, spectrumExtent} from '/draw.js'
import {exposure, fmt, segmentName} from './display'
import {errorMessage} from './api'
import type {Act, Calibration, CalibrationContext, Course, Device, Segment, Series, State} from './types'
const props = defineProps<{
  course: Course; device: Device; session: string; segments: Segment[]; index: number | null; analysis: State['analysis']
  calibration: Calibration | null; calibrationContext: CalibrationContext; act: Act
  roiResult: State['roi_result']; roiContext: State['roi_context']
  referenceCalibration: Calibration | null
  instrument: State['instrument']
  savedMeasurements: State['saved_measurements']; selectedItemId: string | null; referenceItemId: string | null
  selectedObservation: State['selected_observation']; referenceObservation: State['reference_observation']
}>()
const emit = defineEmits<{task: [fn: () => Promise<void>]}>()
function segmentObservation(index: number | null) {
  const segment = index === null ? null : props.segments[index]
  return segment && index !== null ? {
    counts: segment.readings[props.device.id], exposure_s: exposure(segment), title: segmentName(segment, index)
  } : null
}
const selectedSegment = computed(() => segmentObservation(props.index))
const referenceSegment = computed(() => segmentObservation(props.analysis.reference))
const sample = computed(() => props.selectedObservation ?? selectedSegment.value ?? (
  props.instrument ? {counts: props.instrument.counts, exposure_s: props.instrument.readable_exposure_s, title: '本轮累计谱'} : null
))
const reference = computed(() => props.referenceObservation ?? referenceSegment.value)
const saved = computed(() => props.savedMeasurements.filter(item => item.device === props.device.id))
const selectedValue = computed(() => props.selectedItemId ?? (props.index == null ? '' : 'segment:' + props.index))
const referenceValue = computed(() => props.referenceItemId ?? (props.analysis.reference == null ? '' : 'segment:' + props.analysis.reference))
function selectSpectrum(event: Event, reference = false) {
  const value = (event.target as HTMLSelectElement).value
  if (reference) {
    instrumentAction('analysis', value.startsWith('segment:') ? {reference: Number(value.slice(8)), reference_item_id: null} : {reference_item_id: value || null})
  } else instrumentAction('select', value.startsWith('segment:') ? {index: Number(value.slice(8))} : value ? {item_id: value} : {index: null})
}
const quantityLabels: ReadonlyMap<string, string> = new Map([['energy', '能量'], ['velocity', '速度']])
function quantityLabel(quantity: string) { return quantityLabels.get(quantity) ?? quantity }
const axisLabel = computed(() => props.device.axis ? quantityLabel(props.device.axis.quantity) + ' / ' + props.device.axis.unit : '')
const calibrationFields = computed(() => {
  const axis = props.device.axis!
  const quantity = quantityLabel(axis.quantity)
  return ['参考道 1', quantity + ' 1 / ' + axis.unit, '参考道 2', quantity + ' 2 / ' + axis.unit]
})
const roundTrip = computed(() => {
  if (props.course.id !== 'mossbauer') return false
  const conditions = props.calibrationContext.settings
  if (conditions) return conditions.drive_mode === 1
  const segments = props.selectedObservation?.segments ?? props.segments.filter(segment =>
    segment.acquisition === props.instrument?.acquisition && props.device.id in segment.readings)
  return segments.length > 0 && segments.every(segment => segment.settings.drive_mode === 1)
})
const turnaround = computed(() => roundTrip.value ? props.device.channels / 2 : undefined)
const canCalibrate = computed(() => !roundTrip.value && props.calibrationContext.settings !== null)
const calibration = computed(() => roundTrip.value ? null : props.calibration)
const physicalScale = computed(() => {
  const active = calibration.value
  if (!active || !props.analysis.physical_axis) return null
  return {label: axisLabel.value, ...linearScale(active)}
})
const referenceIssue = computed(() => {
  if (!physicalScale.value || !reference.value) return ''
  const current = calibration.value!
  const saved = props.referenceCalibration
  if (!saved || (props.course.id === 'mossbauer' && saved.conditions.drive_mode === 1)) {
    return '参考谱没有适用的刻度。切回道号轴可叠加两张谱。'
  }
  if (current.quantity !== saved.quantity || current.unit !== saved.unit) return '参考谱的物理量或单位不同。切回道号轴可叠加两张谱。'
  return ''
})
const series = computed(() => {
  const lines: Series[] = []
  const current = sample.value, comparison = reference.value
  if (current?.counts && current.exposure_s > 0) {
    lines.push({label: '当前谱：' + current.title, counts: current.counts, splitAt: turnaround.value,
      divisor: props.analysis.rate_axis ? current.exposure_s : 1})
  }
  if (comparison?.counts && !referenceIssue.value) {
    const scale = physicalScale.value
    const saved = props.referenceCalibration
    const coordinate = scale && saved ? linearScale(saved).coordinate : null
    const referenceSegments = props.referenceObservation?.segments ?? [props.segments[props.analysis.reference ?? -1]]
    const splitAt = props.course.id === 'mossbauer' && referenceSegments.length > 0 &&
      referenceSegments.every(segment => segment?.settings.drive_mode === 1) ? props.device.channels / 2 : undefined
    lines.push({label: '参考谱：' + comparison.title, counts: comparison.counts, reference: true,
      splitAt,
      divisor: props.analysis.rate_axis ? comparison.exposure_s : 1,
      channelPosition: scale && coordinate ? channel => scale.channel(coordinate(channel)) : undefined})
  }
  return lines
})
const plot = ref<HTMLCanvasElement>()
const extent = computed(() => spectrumExtent(series.value, props.device.channels))
const heldRange = ref<[number, number] | null>(null)
const visibleRange = computed<[number, number]>(() => heldRange.value ??
  (roundTrip.value ? [0, props.device.channels - 1] : extent.value.range))
function calculateRoi() {
  instrumentAction('calculate_roi', {roi: [first.value, last.value], roi_context: props.roiContext})
}
let observer: ResizeObserver
function paint() {
  if (plot.value?.clientWidth) drawSpectrum(plot.value, series.value, props.device.channels, props.analysis.roi,
    physicalScale.value, props.analysis.rate_axis ? '每道计数率 / s⁻¹' : '每道计数',
    visibleRange.value, extent.value.maximum, turnaround.value)
}
watch([series, physicalScale, visibleRange, turnaround, () => props.analysis.roi, () => props.analysis.rate_axis], paint, {flush: 'post'})
onMounted(() => {
  observer = new ResizeObserver(paint)
  observer.observe(plot.value!)
  void document.fonts.ready.then(paint)
})
onBeforeUnmount(() => observer.disconnect())
const first = ref(0), last = ref(0)
watch(() => props.analysis.roi.join('/'), (_next, previous) => {
  if (previous === undefined || [first.value, last.value].join('/') === previous) [first.value, last.value] = props.analysis.roi
}, {immediate: true})
const points = ref<(number | string)[]>([])
const calibrationFile = ref<HTMLInputElement>()
const calibrationNotice = ref('')
const calibrationSaveDialog = ref<HTMLDialogElement>()
const calibrationName = ref('')
const savingCalibration = ref(false)
const calibrationSaveError = ref('')
let calibrationSaveTarget: {device: string; session: string; context: CalibrationContext} | null = null
let submitted: number[] | null = null
function copyContext(context: CalibrationContext): CalibrationContext {
  return {...context, settings: context.settings === null ? null : {...context.settings}}
}
function calibrationPoints(calibration: Calibration | null) {
  return calibration ? [calibration.channel1, calibration.value1, calibration.channel2, calibration.value2] : ['', '', '', '']
}
let formContext: CalibrationContext
let fileTarget: {context: CalibrationContext; session: string} | null = null
watch(() => props.calibrationContext, context => {
  calibrationNotice.value = ''
  formContext = copyContext(context)
  points.value = calibrationPoints(calibration.value)
  submitted = null
}, {immediate: true})
watch(calibration, c => {
  calibrationNotice.value = ''
  const values = calibrationPoints(c)
  // An acknowledgement can arrive after the learner starts typing the next pair.
  if (!submitted || !values.every((v, i) => v === submitted![i])) points.value = values
  submitted = null
}, {immediate: true})
function applyCalibration() {
  if (!canCalibrate.value) return
  calibrationNotice.value = ''
  const calibration = points.value.map(Number)
  const context = copyContext(formContext)
  const session = props.session
  submitted = calibration
  emit('task', async () => {
    try { await props.act('calibrate', {points: calibration, calibration_context: context}, session) }
    finally { if (submitted === calibration) submitted = null }
  })
}
function instrumentAction(name: string, fields: Record<string, unknown>, device = props.device.id) {
  const session = props.session
  emit('task', async () => { await props.act(name, {device, ...fields}, session) })
}
function change(key: string, value: unknown, device = props.device.id) {
  instrumentAction('analysis', {[key]: value}, device)
}
function checked(e: Event) { return (e.target as HTMLInputElement).checked }
let drag: {first: number; device: string; channelAt: (clientX: number) => number} | null = null
function startDrag(e: PointerEvent) {
  if (e.button !== 0 || !e.isPrimary) return
  heldRange.value = visibleRange.value
  const channelAt = pointerChannels(plot.value!, heldRange.value)
  drag = {first: channelAt(e.clientX), device: props.device.id, channelAt}
  plot.value!.setPointerCapture(e.pointerId)
}
function endDrag(e: PointerEvent) {
  if (!e.isPrimary || drag === null || !heldRange.value) return
  const finish = drag.channelAt(e.clientX)
  change('roi', [Math.min(drag.first, finish), Math.max(drag.first, finish)], drag.device)
  cancelDrag()
}
function cancelDrag() {
  drag = null
  heldRange.value = null
}
function chooseCalibrationFile() {
  if (!canCalibrate.value) return
  fileTarget = {context: copyContext(formContext), session: props.session}
  calibrationFile.value?.click()
}
function nameCalibration() {
  if (!calibration.value) return
  calibrationSaveError.value = ''
  const now = new Date(), pad = (n: number) => String(n).padStart(2, '0')
  calibrationName.value = `${props.course.short_code ?? props.course.id}_${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}_calibration`
  calibrationSaveTarget = {device: props.device.id, session: props.session,
    context: copyContext(props.calibrationContext)}
  calibrationSaveDialog.value?.showModal()
}
function saveCalibration() {
  const target = calibrationSaveTarget, title = calibrationName.value.trim()
  if (!target || !title || savingCalibration.value || !calibration.value) return
  savingCalibration.value = true
  calibrationSaveError.value = ''
  calibrationNotice.value = ''
  emit('task', async () => {
    try {
      await props.act('cache_calibration', {device: target.device, calibration_context: target.context, title}, target.session)
      calibrationNotice.value = '刻度已保存到本场记录'
      calibrationSaveDialog.value?.close()
    } catch (error) {
      calibrationSaveError.value = errorMessage(error)
      throw error
    } finally { savingCalibration.value = false }
  })
}
function load(e: Event) {
  const input = e.target as HTMLInputElement, file = input.files?.[0]
  const target = fileTarget ?? {context: copyContext(formContext), session: props.session}
  fileTarget = null
  input.value = ''
  if (file && canCalibrate.value) emit('task', async () => {
    let calibration: unknown
    try { calibration = JSON.parse(await file.text()) }
    catch { throw Error('无法读取刻度文件，请选择有效的 JSON 文件。') }
    await props.act('load_calibration', {calibration, calibration_context: target.context}, target.session)
  })
}
</script>

<template>
  <div id="spectrum">
    <Teleport defer to="#spectrum-analysis-tools"><div class="menu-fields spectrum-selection">
      <label>当前谱 <select id="sample" :value="selectedValue" @change="selectSpectrum($event)">
        <option value="">本轮累计谱</option>
        <optgroup v-if="saved.length" label="已保存道谱"><option v-for="item in saved" :key="item.id" :value="item.id">{{ item.title }} · {{ fmt(item.exposure_s) }} s</option></optgroup>
        <option v-if="!selectedItemId && selectedSegment" :value="selectedValue">{{ selectedSegment.title }}</option>
      </select></label>
      <label>参考谱 <select id="reference" :value="referenceValue" @change="selectSpectrum($event, true)">
        <option value="">无参考谱</option>
        <optgroup v-if="saved.length" label="已保存道谱"><option v-for="item in saved" :key="item.id" :value="item.id">{{ item.title }} · {{ fmt(item.exposure_s) }} s</option></optgroup>
        <option v-if="!referenceItemId && referenceSegment" :value="referenceValue">{{ referenceSegment.title }}</option>
      </select></label>
      <label><input type="checkbox" id="energy" :disabled="!calibration" :checked="!!physicalScale" @change="calibration && change('physical_axis', checked($event))"> {{ device.axis?.unit }} 横轴</label>
      <label><input type="checkbox" id="rate" :checked="analysis.rate_axis" @change="change('rate_axis', checked($event))"> 按曝光归一</label>
    </div></Teleport>
    <div v-if="turnaround" id="scan-directions" class="scan-directions">
      <span>0–{{ turnaround - 1 }} 道　正向扫描 · 速度递增</span>
      <span>{{ turnaround }}–{{ device.channels - 1 }} 道　反向扫描 · 速度递减</span>
    </div>
    <canvas id="plot" ref="plot" :aria-label="`道谱，显示 ${visibleRange[0]} 至 ${visibleRange[1]} 道。${physicalScale ? '横轴为' + physicalScale.label + '。' : ''}可在谱分析中输入选区道号。`" :aria-describedby="roundTrip ? 'scan-directions' : undefined" height="420"
      @pointerdown="startDrag" @lostpointercapture="cancelDrag" @pointerup="endDrag"></canvas>
    <div id="legend" class="legend"><span v-for="line in series" :key="line.label" :class="{'reference-series': line.reference}">{{ line.label }}</span></div>
    <p v-if="referenceIssue" id="reference-axis-notice" class="notice" role="status">{{ referenceIssue }}</p>
    <Teleport defer to="#spectrum-analysis-tools">
    <form id="roi" class="menu-fields" @submit.prevent="calculateRoi"><strong>选区 ROI</strong>
      <label>起道 <input id="first" v-model.number="first" type="number" min="0" :max="device.channels - 1" required step="1"></label>
      <label>止道 <input id="last" v-model.number="last" type="number" min="0" :max="device.channels - 1" required step="1"></label>
      <button>计算 ROI 重心</button>
    </form>
    <output v-show="roiResult" id="roi-result" aria-live="polite">
      <template v-if="roiResult">
        <strong>ROI {{ roiResult.roi[0] }}–{{ roiResult.roi[1] }} 道 · 截止曝光 {{ fmt(roiResult.exposure_s) }} s</strong>
        <span>选区计数 {{ fmt(roiResult.readout.roi_counts ?? 0) }} 次</span>
        <span>重心 {{ roiResult.readout.centroid == null ? '无计数' : fmt(roiResult.readout.centroid) + ' 道' }}</span>
        <span v-if="!roundTrip && roiResult.readout.coordinate != null && roiResult.readout.quantity">{{ quantityLabel(roiResult.readout.quantity) }} {{ Number(roiResult.readout.coordinate.toPrecision(7)) }} {{ roiResult.readout.unit }}</span>
      </template>
    </output>
    <details v-if="device.axis" class="calibration-tools"><summary>两点{{ quantityLabel(device.axis.quantity) }}刻度</summary>
      <p v-if="roundTrip" class="notice">往返谱按原始道号显示。请导出后分程分析，或选择单程谱建立两点速度刻度。</p>
      <p v-else-if="calibrationContext.settings === null" class="notice">这份读数包含不同刻度工况。请选择工况一致的读数进行刻度。</p>
      <form id="calibrate" class="menu-fields" @submit.prevent="applyCalibration">
        <label v-for="(field, i) in calibrationFields" :key="field">{{ field }}
          <input :name="['c1','e1','c2','e2'][i]" v-model.number="points[i]" type="number" step="any" :disabled="!canCalibrate" required></label>
        <button :disabled="!canCalibrate">应用刻度</button>
      </form>
      <div class="calibration-file-actions">
        <button id="load-calibration" type="button" :disabled="!canCalibrate" @click="chooseCalibrationFile">载入刻度</button>
        <button id="save-calibration" type="button" :disabled="!calibration" @click="nameCalibration">保存刻度</button>
      </div>
      <input ref="calibrationFile" id="cal-file" type="file" accept=".json" :disabled="!canCalibrate" hidden @cancel="fileTarget = null" @change="load">
      <output v-if="calibrationNotice" id="calibration-notice" role="status">{{ calibrationNotice }}</output>
    </details></Teleport>
    <dialog id="calibration-save-dialog" ref="calibrationSaveDialog" aria-labelledby="calibration-save-title"
      @cancel="savingCalibration && $event.preventDefault()">
      <h2 id="calibration-save-title">保存{{ device.axis ? quantityLabel(device.axis.quantity) : '' }}刻度</h2>
      <form class="calibration-name-form" @submit.prevent="saveCalibration">
        <label>名称 <input id="calibration-name" v-model="calibrationName" required autofocus :disabled="savingCalibration"></label>
        <p v-if="calibrationSaveError" id="calibration-save-error" role="alert">{{ calibrationSaveError }}</p>
        <div class="dialog-actions">
          <button id="calibration-save-cancel" type="button" :disabled="savingCalibration" @click="calibrationSaveDialog?.close()">取消</button>
          <button id="calibration-save-confirm" class="primary" :disabled="savingCalibration || !calibrationName.trim()">保存刻度</button>
        </div>
      </form>
    </dialog>
  </div>
</template>

<style scoped>
#spectrum { height:100%; min-height:0; display:flex; flex-direction:column; }
#spectrum #plot { display:block; width:100%; height:0; flex:1; min-height:240px; background:#fff; border:2px solid #71818e; border-radius:0; }
.legend { flex-shrink:0; padding:8px 0; }
.scan-directions { display:grid; grid-template-columns:1fr 1fr; gap:8px; padding:4px 27px 6px 62px; text-align:center; font-size:13px; color:#485d6c; }
.menu-fields { display:grid; gap:10px; }
.menu-fields label { display:grid; gap:4px; }
.spectrum-selection { grid-template-columns:repeat(2,minmax(0,1fr)); }
.spectrum-selection select { min-width:0; width:100%; }
.spectrum-selection details { grid-column:1/-1; }
.spectrum-selection label:has(input[type=checkbox]) { display:flex; align-items:center; gap:6px; }
.calibration-tools summary, #roi-result span { overflow-wrap:anywhere; }
#calibrate { grid-template-columns:repeat(2,minmax(0,1fr)); }
#calibrate input { width:100%; min-width:0; }
#calibrate button { grid-column:1/-1; }
#roi { grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px 10px; margin-top:12px; }
#roi strong, #roi button { grid-column:1/-1; }
#roi input { width:100%; min-width:0; }
.calibration-file-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
#calibration-notice { display: block; margin-top: 8px; font-size: 13px; }
#roi-result { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4px; margin:8px 0 14px; font-size:13px; overflow-wrap:anywhere; }
#roi-result strong { grid-column:1/-1; }
.calibration-name-form { display:grid; gap:12px; }
.calibration-name-form label { display:grid; gap:6px; }
#calibration-name { width:100%; min-width:min(320px,70vw); }
</style>
