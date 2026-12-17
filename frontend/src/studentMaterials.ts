import activation from '../../docs/student/activation.md?raw'
import alpha from '../../docs/student/alpha.md?raw'
import beta from '../../docs/student/beta.md?raw'
import counting from '../../docs/student/counting.md?raw'
import compton from '../../docs/student/compton.md?raw'
import relativistic from '../../docs/student/relativistic.md?raw'
import rutherford from '../../docs/student/rutherford.md?raw'
import scintillation from '../../docs/student/scintillation.md?raw'
import mossbauer from '../../docs/student/mossbauer.md?raw'
import muon from '../../docs/student/muon.md?raw'
import pals from '../../docs/student/pals.md?raw'
import xray from '../../docs/student/xray.md?raw'
import gui from '../../docs/student/gui.md?raw'
import type {Course} from './types'

type StudentCourse = Pick<Course, 'id' | 'description' | 'guide'>
const lessons: ReadonlyMap<string, string> = new Map([
  ['activation', activation],
  ['muon', muon],
  ['alpha', alpha], ['beta', beta], ['counting', counting], ['compton', compton], ['rutherford', rutherford],
  ['relativistic', relativistic], ['scintillation', scintillation], ['mossbauer', mossbauer], ['pals', pals], ['xray', xray],
])
const documents: ReadonlyMap<string, string> = new Map([
  ...[...lessons].map(([id, markdown]): [string, string] => [`${id}.md`, markdown]),
  ['gui.md', gui],
])
export function studentDocument(path: string): string {
  return documents.get(path) ?? ''
}
export function studentMarkdown(course: StudentCourse): string {
  return lessons.get(course.id) ??
    [...new Set([course.description, ...course.guide].filter(text => text.trim()))].join('\n\n')
}
