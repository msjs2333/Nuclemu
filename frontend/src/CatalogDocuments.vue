<script setup lang="ts">
import {nextTick, onMounted, ref} from 'vue'
import StudentPage from './StudentPage.vue'
import type {Course} from './types'

const props = defineProps<{courses: Course[]; primary: Course; secondary?: Course}>()
const emit = defineEmits<{change: [primary: string, secondary?: string]; back: []}>()
const heading = ref<HTMLElement>()
onMounted(async () => {
  await nextTick()
  heading.value?.focus({preventScroll: true})
})

function toggleComparison() {
  const other = props.secondary ? undefined : props.courses.find(course => course.id !== props.primary.id)
  emit('change', props.primary.id, other?.id)
}
</script>

<template>
  <section id="catalog-documents" aria-labelledby="catalog-documents-title">
    <header class="documents-header">
      <h1 id="catalog-documents-title" ref="heading" tabindex="-1">课程文档</h1>
      <button v-if="courses.length > 1" type="button" :aria-pressed="!!secondary" @click="toggleComparison">
        {{ secondary ? '退出对照' : '对照阅读' }}
      </button>
      <button type="button" @click="emit('back')">返回实验目录</button>
    </header>
    <div class="document-panes" :class="{comparison: secondary}">
      <StudentPage reader-id="catalog-left" :course="primary" active :compact="!!secondary">
        <template #controls>
          <div class="course-picker">
            <label for="catalog-left-course">{{ secondary ? '左栏课程' : '课程' }}</label>
            <select id="catalog-left-course" :value="primary.id" @change="emit('change', ($event.target as HTMLSelectElement).value, secondary?.id)">
              <option v-for="course in courses" :key="course.id" :value="course.id" :disabled="course.id === secondary?.id">{{ course.title }}</option>
            </select>
          </div>
        </template>
      </StudentPage>
      <StudentPage v-if="secondary" reader-id="catalog-right" :course="secondary" active compact>
        <template #controls>
          <div class="course-picker">
            <label for="catalog-right-course">右栏课程</label>
            <select id="catalog-right-course" :value="secondary.id" @change="emit('change', primary.id, ($event.target as HTMLSelectElement).value)">
              <option v-for="course in courses" :key="course.id" :value="course.id" :disabled="course.id === primary.id">{{ course.title }}</option>
            </select>
          </div>
        </template>
      </StudentPage>
    </div>
  </section>
</template>

<style scoped>
#catalog-documents { height: 100dvh; display: flex; flex-direction: column; padding: 0 clamp(16px, 3vw, 44px); background: white; }
.documents-header { display: flex; align-items: center; gap: 10px; padding: 11px 0; border-bottom: 1px solid var(--line); }
.documents-header h1 { margin: 0 auto 0 0; font-size: 22px; font-weight: 650; }
.document-panes { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr); }
.document-panes.comparison { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
#catalog-right { border-inline-start: 1px solid var(--line); padding-inline-start: 18px; }
.document-panes :deep(.student-page-heading) { display: flex; align-items: center; gap: 8px 16px; min-height: 58px; }
.document-panes :deep(.student-page-heading h2) { margin: 0; font-size: 16px; }
.course-picker { display: flex; align-items: center; gap: 8px; min-width: 0; white-space: nowrap; }
.course-picker select { min-width: 0; text-overflow: ellipsis; }
.document-panes :deep(.student-page-scroll:focus-visible) { outline-offset: -3px; }
</style>
