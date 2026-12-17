<script setup lang="ts">
import {computed, ref} from 'vue'
import ApparatusFigure from './ApparatusFigure.vue'
import type {Catalog, Open} from './types'
import {catalogIntros} from './catalogIntros'
import {courseAdapter} from './adapters/coursePresentation'

function courseIntro(course: Catalog['experiments'][number]) {
  const intro = Object.hasOwn(catalogIntros, course.id) ? catalogIntros[course.id] : undefined
  if (intro) return intro
  const text = (course.description.trim() || course.question).replace(/\s+/g, ' ').trim()
  const end = [...text.matchAll(/[。！？!?]+|\.(?=\s|$)/g)][1]
  const summary = (end ? text.slice(0, end.index + end[0].length) : text).trim()
  const characters = Array.from(summary)
  return characters.length > 70 ? characters.slice(0, 69).join('').trimEnd() + '…' : summary
}
const props = defineProps<{catalog: Catalog}>()
const groups = computed(() => {
  const entries = props.catalog.experiments.map(course => ({course, adapter: courseAdapter(course.id), intro: courseIntro(course)}))
  const grouped = new Map<string, typeof entries>()
  for (const entry of entries) {
    const {course} = entry
    const name = course.course || '核物理实验'
    if (!grouped.has(name)) grouped.set(name, [])
    grouped.get(name)!.push(entry)
  }
  return grouped
})
const emit = defineEmits<{open: [args: Open]; load: []; read: [id: string]}>()
const entryButtons = ref<HTMLButtonElement[]>([])
const documentButtons = ref<HTMLButtonElement[]>([])
function focusExperiment(id: string) {
  const button = entryButtons.value.find(b => b.dataset.experiment === id) ?? entryButtons.value[0]
  button?.focus()
}
function focusDocument(id: string, preventScroll: boolean) {
  documentButtons.value.find(button => button.dataset.document === id)?.focus({preventScroll})
}
defineExpose({focusExperiment, focusDocument})
</script>

<template>
  <section id="catalog">
    <div class="heading"><h1>实验目录</h1><button id="catalog-load" @click="emit('load')">从文件加载实验</button></div>
    <p v-if="!catalog.experiments.length" class="catalog-empty">没有可用实验。</p>
    <div id="catalog-list"><section v-for="[group, courses] in groups" :key="group">
      <h2>{{ group }}</h2><div class="catalog-list">
      <article v-for="{course, adapter, intro} in courses" :key="course.id" class="course">
        <div v-if="adapter || course.components.length" class="illustration" :class="{'schematic-preview': !adapter}"
          :style="!adapter ? {'--part-count': course.components.length} : undefined">
          <img v-if="adapter" :src="adapter.cover.src" :alt="adapter.cover.alt">
          <ApparatusFigure v-else :parts="course.components" :edges="course.connections"/>
        </div>
        <div class="course-body"><h3 :id="'catalog-title-' + course.id">{{ course.title }}</h3><p class="course-question course-intro">{{ intro }}</p></div>
        <div class="course-actions">
          <button ref="documentButtons" class="course-documents" :data-document="course.id" :aria-describedby="'catalog-title-' + course.id" @click="emit('read', course.id)">查看文档</button>
          <button ref="entryButtons" class="primary" :data-experiment="course.id" :aria-describedby="'catalog-title-' + course.id" @click="emit('open', {experiment: course.id})">进入实验</button>
        </div>
      </article>
    </div></section></div>

  </section>
</template>

<style scoped>
.course, #catalog-list h2 { overflow-wrap: anywhere; }
.course-actions { flex-direction: column; }
.course-actions .course-documents { border: 0; border-top: 1px solid var(--line); }
.course-actions button:focus-visible { outline-offset: -3px; }
.schematic-preview { overflow-x: auto; }
.schematic-preview :deep(.rig-figure) { min-width: calc(var(--part-count) * 5rem); }
.schematic-preview :deep(.rig-symbol) { max-height: calc(100% - 8px); overflow: hidden; }
</style>
