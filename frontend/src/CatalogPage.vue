<script setup lang="ts">
import {computed, ref} from 'vue'
import ApparatusFigure from './ApparatusFigure.vue'
import type {Catalog, Open} from './types'
import {studentIntro} from './studentMaterials'
import {courseAdapter} from './adapters/coursePresentation'

const props = defineProps<{catalog: Catalog}>()
const groups = computed(() => {
  const entries = props.catalog.experiments.map(course => ({course, adapter: courseAdapter(course.id), intro: studentIntro(course)}))
  const grouped = new Map<string, typeof entries>()
  for (const entry of entries) {
    const {course} = entry
    const name = course.course || '核物理实验'
    if (!grouped.has(name)) grouped.set(name, [])
    grouped.get(name)!.push(entry)
  }
  return grouped
})
const emit = defineEmits<{open: [args: Open]; load: []}>()
const entryButtons = ref<HTMLButtonElement[]>([])
function focusExperiment(id: string) {
  const button = entryButtons.value.find(b => b.dataset.experiment === id) ?? entryButtons.value[0]
  button?.focus()
}
defineExpose({focusExperiment})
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
          <img v-if="adapter?.cover" :src="adapter.cover.src" :alt="adapter.cover.alt">
          <ApparatusFigure v-else :parts="course.components" :edges="course.connections" :figures="adapter?.figures"/>
        </div>
        <p v-if="adapter?.cover" class="course-caption">跨尺度定性示意，非按比例</p>
        <div class="course-body"><h3>{{ course.title }}</h3><p class="course-question course-intro">{{ intro || course.question }}</p></div>
        <div class="course-actions"><button ref="entryButtons" class="primary" :data-experiment="course.id" @click="emit('open', {experiment: course.id})">进入实验</button></div>
      </article>
    </div></section></div>

  </section>
</template>

<style scoped>
.course, #catalog-list h2 { overflow-wrap: anywhere; }
.schematic-preview { overflow-x: auto; }
.schematic-preview :deep(.rig-figure) { min-width: calc(var(--part-count) * 5rem); }
.schematic-preview :deep(.rig-symbol) { max-height: calc(100% - 8px); overflow: hidden; }
</style>
