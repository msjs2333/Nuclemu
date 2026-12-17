type ListItem = {text: string; code?: string}
export type MarkdownBlock = {kind: 'heading'; level: number; text: string; id: string}
  | {kind: 'image'; alt: string; src: string}
  | {kind: 'paragraph' | 'code'; text: string}
  | {kind: 'list'; start?: number; items: ListItem[]}
  | {kind: 'table'; rows: string[][]}
const fence = /^(\s*)(`{3,}|~{3,})(.*)$/
const listItem = /^(\s*)(?:(\d+)\. |[-*] )(.+)$/
function fencedCode(lines: string[], start: number, opening: RegExpExecArray) {
  const indent = opening[1].length
  const delimiter = opening[2]
  const text: string[] = []
  let end = start + 1
  while (end < lines.length) {
    const closing = fence.exec(lines[end])
    if (closing && closing[2].startsWith(delimiter) && !closing[3].trim()) break
    const line = lines[end++]
    text.push(line.slice(Math.min(indent, /^\s*/.exec(line)![0].length)))
  }
  return {text: text.join('\n'), next: Math.min(end + 1, lines.length)}
}
export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.split(/\r?\n/), result: MarkdownBlock[] = []
  let i = 0, heading = 0
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim())
  const startsBlock = (line: string) => /^(#{1,6}\s|!\[|\s*(?:[-*] |\d+\. )|\|)/.test(line) || fence.test(line)
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    const picture = /^!\[([^\]]*)\]\(([^)]+)\)\s*$/.exec(line)
    if (picture && /^(?:https?:\/\/|\/(?!\/))/.test(picture[2])) {
      result.push({kind:'image', alt:picture[1], src:picture[2]}); i++; continue
    }
    const title = /^(#{1,6})\s+(.+)$/.exec(line)
    if (title) {
      if (title[1].length > 1) result.push({kind: 'heading', level: title[1].length,
        text: title[2], id: 'student-section-' + heading++})
      i++; continue
    }
    const opening = fence.exec(line)
    if (opening) {
      const code = fencedCode(lines, i, opening)
      result.push({kind: 'code', text: code.text}); i = code.next; continue
    }
    if (line.trim().startsWith('|') && i + 1 < lines.length && cells(lines[i + 1]).every(cell => /^:?-+:?$/.test(cell))) {
      const rows = [cells(line)]; i += 2
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]))
      result.push({kind: 'table', rows}); continue
    }
    const list = listItem.exec(line)
    if (list) {
      const start = list[2] === undefined ? undefined : Number(list[2]), ordered = start !== undefined
      const items: ListItem[] = []
      while (i < lines.length) {
        const item = listItem.exec(lines[i])
        if (!item || !!item[2] !== ordered) break
        const entry: ListItem = {text: item[3]}
        i++
        const nestedFence = fence.exec(lines[i] ?? '')
        const contentIndent = item[1].length + (item[2] ? item[2].length + 2 : 2)
        if (nestedFence && nestedFence[1].length >= contentIndent) {
          const code = fencedCode(lines, i, nestedFence)
          entry.code = code.text; i = code.next
        }
        items.push(entry)
      }
      result.push({kind: 'list', start, items}); continue
    }
    const paragraph = [line]; i++
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i])) paragraph.push(lines[i++])
    result.push({kind: 'paragraph', text: paragraph.join(' ')})
  }
  return result
}

export function markdownSections(content: readonly MarkdownBlock[]) {
  return content.flatMap(block => block.kind === 'heading' && block.level === 2
    ? [{id: block.id, title: block.text}] : [])
}
