import source from '../../docs/student/apparatus-overview.md?raw'
import type {Course} from './types'

const overviews = new Map(source.split(/^## /m).slice(1).flatMap(section => {
  const marker = /^[^\r\n]+\r?\n<!-- course: (\S+) -->\r?\n/.exec(section)
  return marker ? [[marker[1], section.slice(marker[0].length).trim()] as const] : []
}))

export function apparatusOverview(course: Pick<Course, 'id'>): string {
  return overviews.get(course.id) ?? ''
}
