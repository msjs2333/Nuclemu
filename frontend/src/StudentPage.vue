<script setup lang="ts">
import {computed, nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue'
import MarkdownBody from './MarkdownBody.vue'
import {markdownSections, parseMarkdown} from './markdown'
import {studentDocument, studentMarkdown} from './studentMaterials'
import type {Course} from './types'

const props = withDefaults(defineProps<{course: Course; status?: string; active: boolean;
  readerId?: string; compact?: boolean}>(), {readerId: 'student-page'})
const emit = defineEmits<{back: []}>()
const catalogue = computed(() => props.readerId !== 'student-page')
const headingPrefix = computed(() => catalogue.value ? props.readerId + '-' : '')
const title = ref<HTMLElement>()
const scroller = ref<HTMLElement>()
const body = ref<HTMLElement>()
const current = ref('')
const documentPath = ref('')
let lessonScroll = 0
let lessonLink = -1
async function openDocument(path: string) {
  if (!studentDocument(path)) return
  if (!documentPath.value) {
    lessonScroll = scroller.value?.scrollTop ?? 0
    lessonLink = [...(body.value?.querySelectorAll('.reader-document-link') ?? [])].indexOf(document.activeElement!)
  }
  documentPath.value = path
  await nextTick()
  scroller.value?.scrollTo(0, 0)
  updateCurrent()
  title.value?.focus({preventScroll: true})
}
async function returnToLesson() {
  documentPath.value = ''
  await nextTick()
  scroller.value?.scrollTo(0, lessonScroll)
  updateCurrent()
  const link = body.value?.querySelectorAll<HTMLButtonElement>('.reader-document-link')[lessonLink]
  const target = link ?? scroller.value
  target?.focus({preventScroll: true})
}
function updateCurrent() {
  if (!props.active) return
  const container = scroller.value
  const headings = [...(body.value?.querySelectorAll<HTMLElement>('h2') ?? [])]
  if (!container || !headings.length) {
    current.value = ''
    return
  }
  const topEdge = container.getBoundingClientRect().top + 24
  const atBottom = container.scrollTop > 0 && container.scrollTop + container.clientHeight >= container.scrollHeight - 2
  current.value = (atBottom ? headings.at(-1) : headings.filter(h => h.getBoundingClientRect().top <= topEdge).at(-1) ?? headings[0])!.id
}
async function observeSections() {
  await nextTick()
  updateCurrent()
}
onMounted(() => { observeSections(); window.addEventListener('resize', updateCurrent) })
onBeforeUnmount(() => { window.removeEventListener('resize', updateCurrent) })
const source = computed(() => studentDocument(documentPath.value) || studentMarkdown(props.course))
const documentTitle = computed(() => documentPath.value === 'gui.md' ? '图形操作说明'
  : documentPath.value && documentPath.value !== props.course.id + '.md'
    ? /^#\s+(.+)$/m.exec(source.value)?.[1] ?? '实验资料'
    : catalogue.value ? props.course.title : '实验资料')
watch(source, observeSections, {flush:'post'})
watch(() => props.compact, observeSections, {flush:'post'})
watch(() => props.active, active => { if (active) observeSections() }, {flush:'post'})
watch(() => props.course.id, () => {
  documentPath.value = ''
  current.value = ''
  lessonScroll = 0
  lessonLink = -1
  scroller.value?.scrollTo(0, 0)
})
const blocks = computed(() => parseMarkdown(source.value))
const sections = computed(() => markdownSections(blocks.value).map(section =>
  ({...section, id: headingPrefix.value + section.id})))
function jump(id: string) {
  current.value = id
  const heading = body.value?.querySelector<HTMLElement>('#' + id)
  if (heading && scroller.value) {
    const targetTop = Math.max(0, scroller.value.scrollTop + heading.getBoundingClientRect().top - scroller.value.getBoundingClientRect().top - 16)
    scroller.value.scrollTo(0, targetTop)
    heading.tabIndex = -1
    heading.focus({preventScroll: true})
  }
}
</script>

<template>
  <section :id="readerId" class="page student-reader" :class="{compact}" :aria-labelledby="readerId + '-title'">
    <header class="section-title student-page-heading">
      <h2 ref="title" :id="readerId + '-title'" tabindex="-1" :class="{'reader-title-label': catalogue && !documentPath}">{{ documentTitle }}</h2>
      <slot name="controls"/>
      <span v-if="status" id="student-page-status">{{ status }}</span>
      <button v-if="documentPath" :id="catalogue ? undefined : 'reader-back-to-lesson'" @click="returnToLesson">返回实验资料</button>
      <button v-if="!catalogue" id="student-page-back" @click="emit('back')">返回实验</button>
      <div v-if="compact && sections.length" class="section-picker">
        <label :for="readerId + '-sections'">章节</label>
        <select :id="readerId + '-sections'" :value="current" @change="jump(($event.target as HTMLSelectElement).value)">
          <option v-for="section in sections" :key="section.id" :value="section.id">{{ section.title }}</option>
        </select>
      </div>
    </header>
    <div class="student-page-layout" :class="{'text-materials': !sections.length}">
      <nav v-if="sections.length && !compact" aria-label="实验资料目录" class="student-page-contents">
        <button v-for="section in sections" :key="section.id" :aria-current="current === section.id ? 'location' : undefined" type="button" @click="jump(section.id)">{{ section.title }}</button>
      </nav>
      <div ref="scroller" class="student-page-scroll" tabindex="0" role="region" :aria-labelledby="readerId + '-title'" @scroll.passive="updateCurrent">
        <article ref="body" :id="readerId + '-body'" class="student-page-body">
          <MarkdownBody v-if="source" :blocks="blocks" :heading-prefix="headingPrefix" @document="openDocument"/>
          <p v-else>这门课程暂无学生资料。</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.student-reader { flex: 1 1 auto; min-height: 0; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }
.student-page-layout.text-materials, .compact .student-page-layout { grid-template-columns: minmax(0, 1fr); }
.reader-title-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.section-picker { display: flex; align-items: center; gap: 8px; min-width: 0; white-space: nowrap; }
.section-picker select { min-width: 0; }
.compact .student-page-heading { flex-wrap: wrap; }
.compact .student-page-scroll { overscroll-behavior: contain; }
.compact .student-page-body :deep(th) { overflow-wrap: normal; }
.compact .student-page-body :deep(table:has(thead th:nth-child(6))) { min-width: 38rem; }
.compact .student-page-body :deep(table:has(thead th:nth-child(9))) { min-width: 52rem; }
</style>
