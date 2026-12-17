<script setup lang="ts">
import {computed, nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import CatalogPage from './CatalogPage.vue'
import CatalogDocuments from './CatalogDocuments.vue'
import SetupPage from './SetupPage.vue'
import InstrumentPage from './InstrumentPage.vue'
import RecordsPage from './RecordsPage.vue'
import CommandBar from './CommandBar.vue'
import StudentPage from './StudentPage.vue'
import MeasurementLoader from './MeasurementLoader.vue'
import {fmt, inputValue} from './display'
import {useSession} from './session'
import {downloadExperiment} from './api'
import type {Open, Page} from './types'
import {deviceName} from './instrumentBindings'

const {state, catalog, page, confirming, replacing, message, error, act, report, open, openPackage, askExit, downloadForExit, cancelExit, finish, setPage} = useSession()
const tabs = computed<{id: Page; label: string}[]>(() => [{id: 'setup', label: '实验装置'}, {id: 'instrument', label: kind.value === 'spectrum' ? '多道谱仪' : kind.value === 'counter' ? '计数器' : '仪器'}, {id: 'records', label: '实验记录'}, {id: 'materials', label: '实验资料'}])
const dialog = ref<HTMLDialogElement>()
const menu = ref<InstanceType<typeof CatalogPage>>()
function documentLocation() {
  const query = new URLSearchParams(location.search)
  return {primary: query.get('docs'), secondary: query.get('compare')}
}
const documentRoute = ref(documentLocation())
const primaryDocument = computed(() => catalog.value?.experiments.find(course => course.id === documentRoute.value.primary))
const secondaryDocument = computed(() => catalog.value?.experiments.find(course =>
  course.id === documentRoute.value.secondary && course.id !== primaryDocument.value?.id))
const readingCatalog = computed(() => !state.value && !!primaryDocument.value)
let catalogueReturn: {id: string; y?: number} | undefined = history.state?.catalogueReturn
function readDocuments(primary: string, secondary?: string) {
  const query = new URLSearchParams({docs: primary})
  if (secondary) query.set('compare', secondary)
  const url = '/?' + query
  if (readingCatalog.value) {
    history.replaceState(history.state, '', url)
  } else {
    catalogueReturn = {id: primary, y: window.scrollY}
    history.pushState({catalogueReturn}, '', url)
  }
  documentRoute.value = documentLocation()
}
function backToCatalog() {
  if (history.state?.catalogueReturn) history.back()
  else {
    catalogueReturn = {id: primaryDocument.value!.id}
    history.replaceState(null, '', '/')
    documentRoute.value = documentLocation()
  }
}
function followDocumentLocation() {
  if (history.state?.catalogueReturn) catalogueReturn = history.state.catalogueReturn
  documentRoute.value = documentLocation()
}
onMounted(() => window.addEventListener('popstate', followDocumentLocation))
onBeforeUnmount(() => window.removeEventListener('popstate', followDocumentLocation))
watch(() => !!state.value, inLab => {
  if (inLab) documentRoute.value = {primary: null, secondary: null}
})
watch(readingCatalog, async reading => {
  if (state.value) return
  document.title = reading ? '课程文档 · Nuclemu' : 'Nuclemu · 核物理实验台'
  if (!reading && catalogueReturn) {
    const {id, y} = catalogueReturn
    await nextTick()
    requestAnimationFrame(() => {
      if (readingCatalog.value || state.value) return
      if (y !== undefined) window.scrollTo(0, y)
      menu.value?.focusDocument(id, y !== undefined)
    })
  }
})
const instruments = ref<InstanceType<typeof InstrumentPage>>()
const commands = ref<InstanceType<typeof CommandBar>>()
const experimentFile = ref<HTMLInputElement>()
const previousPage = ref<Page>('setup')
const measurementLoader = ref<InstanceType<typeof MeasurementLoader>>()
function requestMeasurementLoad(device: string, source: 'cache' | 'file') { measurementLoader.value?.open(device, source) }
const title = ref<HTMLHeadingElement>()
const kind = computed(() => state.value?.definition.devices.find(d => d.id === state.value?.device)?.kind)
function toggleWorldClock() {
  const current = state.value
  if (current) report(() => act('pause', {paused: !current.paused}))
}
const readingStatus = computed(() => {
  const s = state.value
  if (!s?.any_running) return undefined
  const active = Object.entries(s.instruments).filter(([, item]) => item.running)
  return '采集中 · ' + (active.length ? active.map(([id, item]) => deviceName(s.definition, id) + ' 实际曝光 ' + fmt(item.exposure_s) + ' s').join('；') : '实际曝光 ' + fmt(s.exposure_s ?? 0) + ' s')
})
const exitDownloadStarted = ref(false)
const navIcons = {
  setup: 'M3 6h4v12H3z M10 9h4v6h-4z M17 4h4v16h-4z M7 12h3m4 0h3',
  instrument: 'M3 4v16h18 M5 15h3l2-7 3 9 3-6 2 3h3',
  records: 'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
  materials: 'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3z M12 6v16',
}
function navigate(tab: Page) {
  commands.value?.close()
  if (tab === 'materials' && page.value !== 'materials') previousPage.value = page.value
  setPage(tab)
}
async function openLab(args: Open) {
  await open(args)
  await nextTick()
  if (page.value === 'instrument') instruments.value?.focusDevice()
  else title.value?.focus()
}
function requestExit() {
  commands.value?.close(true)
  void report(askExit)
}
watch(confirming, async value => {
  if (value) exitDownloadStarted.value = false
  if (value) commands.value?.close(true)
  await nextTick()
  if (value && !dialog.value?.open) dialog.value?.showModal()
  if (!value && dialog.value?.open) dialog.value.close()
})
const hasUncachedReadings = computed(() => !!state.value?.unsaved.measurements.length)
function toDevice(id: string) {
  void report(async () => {
    await act('device', {device: id})
    setPage('instrument')
    await nextTick()
    instruments.value?.focusDevice()
  })
}
function leave(save: boolean) {
  const experiment = state.value!.experiment
  if (save) {
    void report(async () => { exitDownloadStarted.value = await downloadForExit() })
    return
  }
  void report(async () => {
    await finish()
    await nextTick()
    menu.value?.focusExperiment(experiment)
  })
}
function save() { void report(async () => {
  commands.value?.close(true)
  await downloadExperiment(state.value!.id)
  message.value = '已发起整场实验文件下载。'
}) }
function loadExperiment(event: Event) {
  const input = event.target as HTMLInputElement, file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (state.value) {
    void report(() => askExit(file))
  } else void report(async () => { await openPackage(file); await nextTick(); instruments.value?.focusDevice() })
}
function chooseExperiment() { commands.value?.close(); experimentFile.value?.click() }
</script>

<template>
  <header v-if="!state && !readingCatalog" class="mast"><div class="wrap brand"><span class="mark" aria-hidden="true">N</span><span>Nuclemu</span><a class="github-link" href="https://github.com/msjs2333/Nuclemu" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 查看 Nuclemu 源码"><svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="currentColor"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.12.68-3.78-1.33-3.78-1.33-.5-1.29-1.25-1.63-1.25-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.49-.28-5.11-1.25-5.11-5.54 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.3-2.63 5.25-5.13 5.53.4.35.76 1.03.76 2.07v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/></svg></a></div></header>
  <main :class="state ? 'workbench-wrap' : readingCatalog ? undefined : 'wrap'">
    <p id="error" role="alert" :hidden="!error || confirming">{{ error }}</p>
    <input ref="experimentFile" id="open-package" type="file" accept=".nuclemu" hidden @change="loadExperiment">
    <CatalogPage v-if="catalog && !state" v-show="!readingCatalog" ref="menu" :catalog="catalog"
      @open="args => report(() => openLab(args))" @load="chooseExperiment" @read="readDocuments"/>
    <CatalogDocuments v-if="catalog && readingCatalog && primaryDocument" :courses="catalog.experiments"
      :primary="primaryDocument" :secondary="secondaryDocument" @change="readDocuments" @back="backToCatalog"/>
    <section v-if="state" id="workspace" class="lab-shell" :class="{'spectrum-workspace': page === 'instrument' && kind === 'spectrum', 'instrument-page-open': page === 'instrument', 'materials-page-open': page === 'materials'}" :key="state.id">
      <header class="lab-topbar">
        <h1 ref="title" id="lab-title" tabindex="-1">{{ state.definition.title }}</h1>
        <CommandBar ref="commands">
          <template #file>
            <button id="load-experiment" @click="chooseExperiment">载入实验</button>
            <button id="save" @click="save">保存实验</button>
            <button id="leave" class="danger" @click="requestExit">退出实验</button>
          </template>
          <template #simulation>
            <div class="menu-fields clock-settings">
              <label>仿真倍率 <select id="speed" :value="state.speed" @change="report(() => act('speed', {speed: Number(inputValue($event))}))">
                <option v-for="n in [0.25, 1, 2, 5, 10, 60]" :key="n" :value="n">{{ n }}×</option></select></label>
              <button v-if="state.definition.id === 'activation'" id="pause-world" :disabled="state.frozen"
                @click="toggleWorldClock">{{ state.paused ? '恢复仿真' : '暂停仿真' }}</button>
            </div>
          </template>
        </CommandBar>
        <span v-if="state.definition.id === 'activation'" id="lab-clock">
          实验室时刻 {{ fmt(state.time_s) }} s{{ state.paused ? ' · 已暂停' : '' }}
        </span>

      </header>
      <nav class="lab-rail" aria-label="实验工作区"><button v-for="tab in tabs" :key="tab.id" :data-page="tab.id"
        :aria-current="tab.id === page ? 'page' : 'false'" @click="navigate(tab.id)">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path :d="navIcons[tab.id]"/></svg>
        <span>{{ tab.label }}</span></button></nav>
      <div class="lab-main">
      <p v-if="state.clock_error" class="notice" role="alert">{{ state.clock_error }}
        <button v-if="!state.frozen" @click="report(() => act('pause', {paused: false}))">恢复仿真</button>
      </p>
      <p v-if="state.portable_loaded && (state.selected_item_id || state.selected !== null)" id="portable-view" class="notice">正在查看文件中已保存的读数。仪器当前门关闭，开始后建立新的测量轮次。</p>
      <p v-if="state.portable_unresolved && Object.keys(state.portable_unresolved).length" class="notice">部分分析引用未对应完整保存的读数。请选择已保存的记录核对工况。</p>
      <SetupPage v-show="page === 'setup'" :course="state.definition" :settings="state.settings" :act="act"
        :particle-flow="state.particle_flow" :output-enabled="state.output_enabled" :gates="state.gates"
        :world-paused="state.definition.id === 'activation' && state.paused" @device="toDevice" @notice="message = $event"/>
      <InstrumentPage ref="instruments" v-show="page === 'instrument'" :active="page === 'instrument'" :state="state" :act="act" @task="fn => { message = ''; report(fn) }"
        @load-measurement="requestMeasurementLoad"/>
      <RecordsPage v-show="page === 'records'" :session="state.id" :course="state.definition"
        :records="state.records"
        :snapshots="state.snapshots"
        :calibrations="state.cached_calibrations"
        :imported="state.imported_items" :act="act"
        @task="report" @notice="message = $event"/>
      <output v-show="message" id="message" role="status">{{ message }}</output>
      <StudentPage v-show="page === 'materials'" :active="page === 'materials'" :course="state.definition" :status="readingStatus" @back="navigate(previousPage)"/>
      <MeasurementLoader ref="measurementLoader" :session="state.id" :course="state.definition" :act="act" @task="report" @notice="message = $event"/>
      </div>
    </section>
  </main>
  <dialog id="confirm" ref="dialog" aria-labelledby="exit-title" @cancel.prevent="report(cancelExit)">
    <h2 id="exit-title">{{ replacing ? '载入前是否保存实验？' : '退出前是否保存实验？' }}</h2>
    <p v-if="!exitDownloadStarted && hasUncachedReadings" id="exit-message">尚有未保存的测量读数。</p>
    <p v-if="!exitDownloadStarted && state?.unsaved.physical_progress">尚有未保存的样品进度。保存整场实验可保留当前进度。</p>
    <p v-if="exitDownloadStarted" id="exit-download-status">请确认文件已保存，再{{ replacing ? '载入' : '退出' }}。</p>
    <p id="exit-error" role="alert" :hidden="!error">{{ error }}</p>
    <div class="dialog-actions">
      <button id="cancel" autofocus @click="report(cancelExit)">取消</button>
      <button id="discard" :hidden="exitDownloadStarted" @click="leave(false)">放弃</button>
      <button id="save-exit" class="primary" :hidden="exitDownloadStarted" @click="leave(true)">保存</button>
      <button v-if="exitDownloadStarted" id="exit-after-download" class="primary" @click="leave(false)">{{ replacing ? '确认载入' : '确认退出' }}</button>
    </div>
  </dialog>
</template>
