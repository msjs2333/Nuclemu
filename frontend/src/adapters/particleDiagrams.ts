import type {FlowDiagram, Point} from './flowTypes'

type ComptonDiagram = {sourceMode: number; targetPresent: boolean; angleDeg: number}

export function comptonFlow(diagram: ComptonDiagram): FlowDiagram {
  const {sourceMode, targetPresent, angleDeg} = diagram
  const label = sourceMode === 2 ? 'γ 刻度参考源直达 NaI(Tl) 探测器'
    : sourceMode === 0 ? `空源座，探测臂 ${angleDeg}°`
    : targetPresent ? `入射 γ 光子经铝散射柱散射，探测角 ${angleDeg}°`
    : `入射 γ 光子到达空靶位，探测臂 ${angleDeg}°`
  return {
    placement: 'below',
    label,
    prepare: (_root, {width, height}) => (context, phase) => {
      if (width > 0 && height > 0) paintCompton(context, diagram, width, height, phase)
    },
  }
}

function gammaBeam(g: CanvasRenderingContext2D, start: Point, end: Point, color: string, phase: number, bend?: Point) {
  const tail = bend ?? start
  const angle = Math.atan2(end.y - tail.y, end.x - tail.x)
  g.strokeStyle = g.fillStyle = color
  g.lineWidth = 1.5
  g.beginPath(); g.moveTo(start.x, start.y)
  if (bend) g.quadraticCurveTo(bend.x, bend.y, end.x, end.y)
  else g.lineTo(end.x, end.y)
  for (const offset of [-.5, .5]) {
    g.moveTo(end.x, end.y)
    g.lineTo(end.x - 8 * Math.cos(angle + offset), end.y - 8 * Math.sin(angle + offset))
  }
  g.stroke()
  for (let i = 0; i < 3; i++) {
    const fraction = (phase + i / 3) % 1
    const before = 1 - fraction
    const point = bend ? {
      x: before ** 2 * start.x + 2 * before * fraction * bend.x + fraction ** 2 * end.x,
      y: before ** 2 * start.y + 2 * before * fraction * bend.y + fraction ** 2 * end.y,
    } : {x: start.x + fraction * (end.x - start.x), y: start.y + fraction * (end.y - start.y)}
    g.beginPath()
    g.arc(point.x, point.y, 2.4, 0, Math.PI * 2)
    g.fill()
  }
}
function paintCompton(g: CanvasRenderingContext2D, {sourceMode, targetPresent, angleDeg}: ComptonDiagram, width: number, height: number, phase: number) {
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
  if (reference) gammaBeam(g, origin, probe, '#a95d28', phase)
  if (sourceMode === 1) {
    gammaBeam(g, origin, target, '#a95d28', phase)
    if (targetPresent) gammaBeam(g, target, probe, '#246aab', phase)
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

export function relativisticFlow(path: readonly string[], radiusCm: number): FlowDiagram {
  const bends = path.includes('magnet')
  const direct = !bends && path.includes('detector')
  const label = bends ? `β 电子经磁谱仪偏转，弯转半径 ${radiusCm} cm`
    : direct ? 'γ 能量刻度参考源直达能量探测器' : '空源座，无入射束'
  return {
    placement: 'below',
    label,
    prepare: (_root, {width, height}) => {
      const halfSpan = Math.min(width * .3, 210)
      const center = width / 2
      const baseline = height * .65
      const source = {x: center - halfSpan, y: baseline}
      const detector = {x: center + halfSpan, y: baseline}
      const lift = 110 - 22 * (radiusCm - 4)
      const magnetY = bends ? baseline - lift / 2 : height * .28
      return (g, phase) => {
        if (direct) gammaBeam(g, source, detector, '#a95d28', phase)
        if (bends) {
          g.strokeStyle = g.fillStyle = '#246aab'
          g.lineWidth = 1.5
          g.beginPath()
          g.moveTo(source.x, source.y)
          g.quadraticCurveTo(center, baseline - lift, detector.x, detector.y)
          g.stroke()
          for (let i = 0; i < 3; i++) {
            const position = (phase + i / 3) % 1
            const x = source.x + 2 * halfSpan * position
            const y = baseline - 2 * lift * position * (1 - position)
            g.beginPath()
            g.arc(x, y, 2.4, 0, Math.PI * 2)
            g.fill()
          }
        }
        g.fillStyle = '#344758'
        g.textAlign = 'center'
        g.font = '13px system-ui, sans-serif'
        g.fillText('源座', source.x, baseline + 22)
        g.fillText('能量探测器', detector.x, baseline + 22)
        g.fillText('磁谱仪偏转腔', center, magnetY - (bends ? 12 : 0))
      }
    },
  }
}

export function scintillationFlow(path: readonly string[], absorberPresent: boolean): FlowDiagram {
  const throughStand = path.includes('absorber')
  return {
    placement: 'overlay',
    label: path.length === 0 ? '空源座'
      : throughStand ? 'Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器'
        : 'γ 刻度参考源直达 NaI(Tl) 探测器',
    prepare: (root, bounds) => {
      const source = portPosition(root, bounds, 'source', true)
      const detector = portPosition(root, bounds, 'detector', false)
      const foilIn = portPosition(root, bounds, 'absorber', false)
      const foilOut = portPosition(root, bounds, 'absorber', true)
      return (context, phase) => {
        if (!path.length || !source || !detector) return
        if (throughStand && absorberPresent && foilIn && foilOut) {
          gammaBeam(context, source, foilIn, '#a95d28', phase)
          gammaBeam(context, foilOut, detector, '#246aab', phase)
        } else {
          // Draw the reference path clear of the absorber in the schematic.
          const bend = throughStand ? undefined : {
            x: (source.x + detector.x) / 2, y: Math.max(12, source.y - .28 * bounds.height),
          }
          gammaBeam(context, source, detector, '#a95d28', phase, bend)
        }
      }
    },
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

type BeamOptions = {
  sourcePresent: boolean
  spectrum: boolean
  foilPresent?: boolean
  scatteringAngle?: number
  scattering?: boolean
}

// The paths illustrate the apparatus qualitatively, independent of measurement data.
export function particleBeam(options: BeamOptions): FlowDiagram {
  return {
    placement: 'overlay',
    prepare: (root, bounds) => {
      const source = portPosition(root, bounds, 'source', true)
      const detector = portPosition(root, bounds, 'detector', false)
      const foilIn = portPosition(root, bounds, 'foil', false) ?? portPosition(root, bounds, 'target', false)
      const foilOut = portPosition(root, bounds, 'foil', true) ?? portPosition(root, bounds, 'target', true)
      return (context, phase) => {
        if (source && detector) paintParticles(context, options, source, detector, foilIn, foilOut, bounds.height, phase)
      }
    },
  }
}

function portPosition(root: HTMLElement, bounds: DOMRect, part: string, output: boolean): Point | null {
  const node = root.querySelector<HTMLElement>('[data-node="' + part + '"][data-beam-y]')
  if (!node) return null
  const box = node.getBoundingClientRect()
  return {
    x: box.left - bounds.left + box.width * Number(output ? node.dataset.outX : node.dataset.inX),
    y: box.top - bounds.top + box.height * Number(node.dataset.beamY),
  }
}

function paintParticles(g: CanvasRenderingContext2D,
  {sourcePresent, spectrum, foilPresent, scatteringAngle, scattering}: BeamOptions,
  source: Point, detector: Point, foilIn: Point | null, foilOut: Point | null, height: number, phase: number,
) {
  const distance = detector.x - source.x
  const centre = Math.atan2(detector.y - source.y, distance)
  const spread = spectrum ? .16 : .34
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
  if (sourcePresent && scatteringAngle != null && foilIn && foilOut) {
    beam(g, source, {x: detector.x, y: source.y}, phase, '#bd642e')
    if (scattering) beam(g, {x: (foilIn.x + foilOut.x)/2, y: source.y}, detector, phase + .07, '#c88448')
  } else if (sourcePresent) {
    const rays = spectrum ? 7 : 11
    for (let ray = 0; ray < rays; ray++) {
      const angle = centre + (ray / (rays - 1) - .5) * spread * 2
      const reach = Math.abs(distance / Math.cos(angle))
      for (let i = 0; i < 4; i++) {
        const position = (phase * (.8 + ((ray * 5) % 7) * .07) + i / 4 + ray * ray * .173 + ray * .317) % 1
        const x = source.x + Math.cos(angle) * reach * position
        const y = source.y + Math.sin(angle) * reach * position
        g.fillStyle = foilPresent && foilOut && x > foilOut.x ? '#c88448' : '#bd642e'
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
