<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue'
type ComptonDiagram = {sourceMode: number; targetPresent: boolean; angleDeg: number}
const props = defineProps<{
  sourcePresent: boolean; spectrum: boolean; foilPresent: boolean;
  scatteringAngle?: number; scattering?: boolean; enabled: boolean; compton?: ComptonDiagram
}>()
const comptonLabel = computed(() => {
  if (!props.compton) return undefined
  const {sourceMode, targetPresent, angleDeg} = props.compton
  if (sourceMode === 2) return 'γ 刻度参考源直达 NaI(Tl) 探测器'
  if (sourceMode === 0) return `空源座，探测臂 ${angleDeg}°`
  return targetPresent ? `入射 γ 光子经铝散射柱散射，探测角 ${angleDeg}°`
    : `入射 γ 光子到达空靶位，探测臂 ${angleDeg}°`
})
const canvas = ref<HTMLCanvasElement>()
let frame = 0
// A qualitative apparatus illustration, independent of measurement data and random streams.
type Point = {x: number; y: number}
let width = 0, height = 0, ratio = 1, visible = false
let source: Point | null = null, foilIn: Point | null = null, foilOut: Point | null = null, detector: Point | null = null
let resize: ResizeObserver, visibility: IntersectionObserver
function geometry() {
  const surface = canvas.value
  if (!surface) return
  const bounds = surface.getBoundingClientRect()
  width = bounds.width; height = bounds.height; ratio = window.devicePixelRatio || 1
  surface.width = Math.round(width * ratio); surface.height = Math.round(height * ratio)
  if (props.compton) { restart(); return }
  const root = surface.parentElement!
  const point = (illustration: string, output: boolean) => {
    const node = root.querySelector<HTMLElement>(`[data-illustration="${illustration}"]`)
    if (!node) return null
    const box = node.getBoundingClientRect()
    return {x: box.left - bounds.left + box.width * Number(output ? node.dataset.outX : node.dataset.inX),
      y: box.top - bounds.top + box.height * Number(node.dataset.beamY)}
  }
  source = point('source', true); foilIn = point('foil', false); foilOut = point('foil', true)
  detector = point('silicon', false) ?? point('beta-probe', false)
  restart()
}
function comptonBeam(g: CanvasRenderingContext2D, start: Point, end: Point, color: string, phase: number) {
  const angle = Math.atan2(end.y - start.y, end.x - start.x)
  g.strokeStyle = g.fillStyle = color
  g.lineWidth = 1.5
  g.beginPath(); g.moveTo(start.x, start.y); g.lineTo(end.x, end.y)
  for (const offset of [-.5, .5]) {
    g.moveTo(end.x, end.y)
    g.lineTo(end.x - 8 * Math.cos(angle + offset), end.y - 8 * Math.sin(angle + offset))
  }
  g.stroke()
  for (let i = 0; i < 3; i++) {
    const fraction = (phase + i / 3) % 1
    g.beginPath()
    g.arc(start.x + fraction * (end.x - start.x), start.y + fraction * (end.y - start.y), 2.4, 0, Math.PI * 2)
    g.fill()
  }
}
function paintCompton(g: CanvasRenderingContext2D, {sourceMode, targetPresent, angleDeg}: ComptonDiagram, phase: number) {
  const reference = sourceMode === 2
  const angle = -angleDeg * Math.PI / 180
  const radius = Math.min(width / 4, height * .64)
  const target = {x: width / 2, y: height * .77}
  const origin = {x: target.x - radius * 1.65, y: reference ? height * .4 : target.y}
  const probe = reference ? {x: target.x + radius, y: origin.y}
    : {x: target.x + radius * Math.cos(angle), y: target.y + radius * Math.sin(angle)}

  if (!reference) {
    // The angle is measured from the forward extension of the incident beam.
    g.strokeStyle = '#8494a4'
    g.lineWidth = 1
    g.setLineDash([4, 4])
    g.beginPath(); g.moveTo(target.x, target.y); g.lineTo(target.x + radius, target.y)
    g.moveTo(target.x, target.y); g.lineTo(probe.x, probe.y); g.stroke()
    g.setLineDash([])
    const arc = radius * .33
    g.beginPath(); g.arc(target.x, target.y, arc, angle, 0); g.stroke()
    g.fillStyle = '#344758'
    g.textAlign = 'center'
    g.font = '13px system-ui, sans-serif'
    g.fillText(`${angleDeg}°`, target.x + (arc + 20) * Math.cos(angle / 2),
      target.y + (arc + 20) * Math.sin(angle / 2) - 4)
  }
  if (reference) comptonBeam(g, origin, probe, '#a95d28', phase)
  if (sourceMode === 1) {
    comptonBeam(g, origin, target, '#a95d28', phase)
    if (targetPresent) comptonBeam(g, target, probe, '#246aab', phase)
  }

  g.fillStyle = g.strokeStyle = '#344758'
  g.lineWidth = 1.5
  g.textAlign = 'center'
  g.font = '13px system-ui, sans-serif'
  for (const [point, name, labelOffset, filled] of [
    [origin, '源座', 20, sourceMode !== 0],
    [target, targetPresent ? '铝散射柱' : '空靶位', 20, targetPresent],
    [probe, 'NaI(Tl)', -9, true],
  ] as const) {
    g.beginPath(); g.arc(point.x, point.y, 3.5, 0, Math.PI * 2)
    if (filled) g.fill()
    else { g.clearRect(point.x - 3, point.y - 3, 6, 6); g.stroke() }
    g.fillText(name, point.x, point.y + labelOffset)
  }
}
function beam(g: CanvasRenderingContext2D, from: Point, to: Point, phase: number, color: string) {
  g.fillStyle = color; g.globalAlpha = .72
  for (let i = 0; i < 6; i++) {
    const position = (phase + i / 6) % 1
    g.beginPath()
    g.arc(from.x + (to.x - from.x)*position, from.y + (to.y - from.y)*position, 2, 0, Math.PI * 2)
    g.fill()
  }
}
function paint(now: number) {
  const g = canvas.value!.getContext('2d')!
  g.setTransform(ratio, 0, 0, ratio, 0, 0)
  g.clearRect(0, 0, width, height)
  const phase = props.enabled ? now / 2300 : .38
  if (props.compton && width > 0 && height > 0) {
    paintCompton(g, props.compton, phase)
  } else if (source && detector) {
    const distance = detector.x - source.x
    const centre = Math.atan2(detector.y - source.y, distance)
    const spread = props.spectrum ? .16 : .34
    const top = Math.max(14, Math.min(source.y, detector.y) - 92)
    const bottom = Math.min(height - 58, Math.max(source.y, detector.y) + 92)
    g.save(); g.beginPath(); g.rect(source.x - 28, top, distance + 42, bottom - top); g.clip()
    // Low-contrast environmental motion remains when the source is absent.
    g.fillStyle = '#748b99'; g.strokeStyle = '#748b99'
    for (let i = 0; i < 13; i++) {
      const x = source.x - 22 + (((i * .618 + phase * .13) % 1) * (distance + 14))
      const y = top + 8 + ((i * .381 + phase * .07) % 1) * (bottom - top - 16)
      g.globalAlpha = .42; g.beginPath(); g.arc(x, y, 1.8, 0, Math.PI * 2); g.fill()
      g.globalAlpha = .28; g.beginPath(); g.moveTo(x - 3.5, y + 1); g.lineTo(x, y); g.stroke()
    }
    if (props.sourcePresent && props.scatteringAngle != null && foilIn && foilOut) {
      beam(g, source, {x: detector.x, y: source.y}, phase, '#bd642e')
      if (props.scattering) beam(g, {x: (foilIn.x + foilOut.x)/2, y: source.y}, detector, phase + .07, '#c88448')
    } else if (props.sourcePresent) {
      const rays = props.spectrum ? 7 : 11
      for (let ray = 0; ray < rays; ray++) {
        const angle = centre + (ray / (rays - 1) - .5) * spread * 2
        const reach = Math.abs(distance / Math.cos(angle))
        for (let i = 0; i < 4; i++) {
          const position = (phase * (.8 + ((ray * 5) % 7) * .07) + i / 4 + ray * ray * .173 + ray * .317) % 1
          const x = source.x + Math.cos(angle) * reach * position
          const y = source.y + Math.sin(angle) * reach * position
          g.fillStyle = props.foilPresent && foilOut && x > foilOut.x ? '#c88448' : '#bd642e'
          g.globalAlpha = .72; g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill()
        }
      }
      // Qualitative particles moving away on both sides of the detector face.
      // Their placement and density do not represent a scattering distribution.
      for (const side of [-1, 1]) {
        for (let ray = 0; ray < 3; ray++) {
          const position = (phase * .7 + ray * .29) % 1
          const x = detector.x - 6 - position * (36 + ray * 12)
          const y = detector.y + side * (14 + position * (42 + ray * 10))
          g.fillStyle = '#bd642e'; g.globalAlpha = .6
          g.beginPath(); g.arc(x, y, 1.8, 0, Math.PI * 2); g.fill()
        }
      }
    }
    g.restore(); g.globalAlpha = 1
  }
  frame = 0
  if (props.enabled && visible && !document.hidden) frame = requestAnimationFrame(paint)
}
function restart() {
  cancelAnimationFrame(frame); frame = 0
  if (canvas.value) paint(performance.now())
}
watch(() => [props.enabled, props.sourcePresent, props.spectrum, props.foilPresent, props.scatteringAngle, props.scattering, props.compton], restart)
onMounted(() => {
  resize = new ResizeObserver(geometry); resize.observe(canvas.value!)
  visibility = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; geometry() })
  visibility.observe(canvas.value!)
  canvas.value!.parentElement!.addEventListener('load', geometry, true)
  canvas.value!.parentElement!.addEventListener('apparatus-layout', geometry)
  document.addEventListener('visibilitychange', restart)
  geometry()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame); resize.disconnect(); visibility.disconnect()
  canvas.value?.parentElement?.removeEventListener('load', geometry, true)
  canvas.value?.parentElement?.removeEventListener('apparatus-layout', geometry)
  document.removeEventListener('visibilitychange', restart)
})
</script>

<template>
  <canvas ref="canvas" class="particle-flow" :class="{'compton-flow': compton}"
    :role="compton ? 'img' : undefined" :aria-label="comptonLabel" :aria-hidden="!compton"></canvas>
</template>
<style scoped>
.particle-flow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2; }
.compton-flow { top: auto; height: 180px; border-top: 1px solid #d9e1e8; }
</style>
