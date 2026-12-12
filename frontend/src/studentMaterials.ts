import alpha from '../../docs/student/alpha.md?raw'
import beta from '../../docs/student/beta.md?raw'
import counting from '../../docs/student/counting.md?raw'
import compton from '../../docs/student/compton.md?raw'
import rutherford from '../../docs/student/rutherford.md?raw'
import gui from '../../docs/student/gui.md?raw'
import type {Course} from './types'

type StudentCourse = Pick<Course, 'id'> | string
const materials: ReadonlyMap<string, string> = new Map([
  ['alpha.md', alpha], ['beta.md', beta], ['counting.md', counting],
  ['compton.md', compton], ['rutherford.md', rutherford], ['gui.md', gui],
])
export function studentDocument(path: string): string {
  return materials.get(path) ?? ''
}
export function studentMarkdown(course: StudentCourse): string {
  const id = typeof course === 'string' ? course : course.id
  return id === 'gui' ? '' : studentDocument(`${id}.md`)
}
export function studentIntro(course: StudentCourse): string {
  const lines = studentMarkdown(course).split(/\r?\n/)
  const start = lines.findIndex(line => /^##\s+(?:实验)?简介与目的\s*$/.test(line))
  if (start < 0) return ''
  const end = lines.findIndex((line, index) => index > start && /^##\s/.test(line))
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim()
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*]/g, '')
}
