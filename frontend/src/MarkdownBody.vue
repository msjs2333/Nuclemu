<script lang="ts">
import {computed, defineComponent, h} from 'vue'
import type {PropType, VNodeChild} from 'vue'
import {parseMarkdown} from './markdown'
import type {MarkdownBlock} from './markdown'
import {studentDocument} from './studentMaterials'

function inline(text: string, openDocument?: (path: string) => void): VNodeChild[] {
  const parts: VNodeChild[] = [], token = /(`[^`]+`|\*\*[^*]+\*\*|\[([^\]]+)\]\(([^)]+)\))/g
  let from = 0
  for (const match of text.matchAll(token)) {
    parts.push(text.slice(from, match.index))
    if (match[0].startsWith('`')) parts.push(h('code', match[0].slice(1, -1)))
    else if (match[0].startsWith('**')) parts.push(h('strong', match[0].slice(2, -2)))
    else if (/^https?:\/\//i.test(match[3])) parts.push(h('a', {href: match[3], target: '_blank', rel: 'noopener noreferrer'}, match[2]))
    else if (openDocument && studentDocument(match[3])) parts.push(h('button', {type: 'button', class: 'reader-document-link', onClick: () => openDocument(match[3])}, match[2]))
    else parts.push(match[2])
    from = match.index! + match[0].length
  }
  parts.push(text.slice(from))
  return parts
}
export default defineComponent({
  emits: ['document'],
  props: {
    source: {type: String, default: ''},
    blocks: Array as PropType<readonly MarkdownBlock[]>,
    headingPrefix: {type: String, default: ''},
  },
  setup(props, {emit}) {
    const content = computed(() => props.blocks ?? parseMarkdown(props.source))
    const renderInline = (text: string) => inline(text, path => emit('document', path))
    return () => h('div', {class: 'markdown-body'}, content.value.map(block => {
      if (block.kind === 'image') return h('figure', [h('img', {src:block.src, alt:block.alt}), h('figcaption', block.alt)])
      if (block.kind === 'heading') return h('h' + block.level, {id: props.headingPrefix + block.id}, renderInline(block.text))
      if (block.kind === 'paragraph') return h('p', renderInline(block.text))
      if (block.kind === 'code') return h('pre', [h('code', block.text)])
      if (block.kind === 'list') return h(block.start === undefined ? 'ul' : 'ol', {start: block.start}, block.items.map(item => h('li', [
        ...renderInline(item.text), item.code === undefined ? null : h('pre', [h('code', item.code)]),
      ])))
      if (block.kind === 'table') return h('div', {class: 'reader-table', tabindex: 0, role: 'region', 'aria-label': '学生记录表，可横向滚动'},
        [h('table', [h('thead', [h('tr', block.rows[0].map(cell => h('th', {scope: 'col'}, renderInline(cell))))]),
          h('tbody', block.rows.slice(1).map(row => h('tr', row.map(cell => h('td', renderInline(cell))))))])])
    }))
  },
})
</script>

<style scoped>
.markdown-body { color: var(--ink, #000); line-height: 1.85; overflow-wrap: anywhere; }
.markdown-body :deep(h2) { margin: 30px 0 12px; font-size: 20px; }
.markdown-body :deep(h2:first-child) { margin-top: 0; }
.markdown-body :deep(h3) { margin: 24px 0 8px; font-size: 17px; }
.markdown-body :deep(p), .markdown-body :deep(ul), .markdown-body :deep(ol) { margin: 0 0 15px; }
.markdown-body :deep(li) { padding-left: 4px; margin-bottom: 10px; }
.markdown-body :deep(pre) { margin: 16px 0; padding: 14px 16px; background: #f7f9fa; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.65; }
.markdown-body :deep(code) { font-size: .9em; }
.markdown-body :deep(figure) { margin: 18px 0; }
.markdown-body :deep(figcaption) { color: var(--muted); font-size: 13px; }
.markdown-body :deep(a) { color: var(--accent, #3859d9); text-underline-offset: 3px; }
.markdown-body :deep(.reader-document-link) { display:inline; min-height:0; padding:0; border:0; border-radius:0; background:transparent; color:var(--accent, #3859d9); text-decoration:underline; text-underline-offset:3px; }
.markdown-body :deep(.reader-table) { max-width: 100%; margin: 18px 0; overflow: auto; }
.markdown-body :deep(table) { min-width: 100%; font-size: 14px; }
.markdown-body :deep(td), .markdown-body :deep(th) { padding: 9px 12px; }
</style>
