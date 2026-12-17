import type {Catalog} from './types'

export function documentLocation() {
  const query = new URLSearchParams(location.pathname === '/' ? location.search : '')
  return {primary: query.get('docs'), secondary: query.get('compare')}
}

export function findDocumentCourse(catalog: Catalog | undefined, id: string | null) {
  return catalog?.experiments.find(course => course.id === id)
}
