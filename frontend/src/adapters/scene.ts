import type {Body, Particle, Point, Readout, Rotary, Scene} from './flowTypes'

function body(x: number, y: number, width: number, height: number, captionY: number,
              captionX = x, angle = 0): Body {
  return {x, y, width, height, angle, caption: {x: captionX, y: captionY}}
}

// SVG y grows downwards. Positive scattering angles run counterclockwise.
export function radial(center: Point, angle: number, radius: number): Point {
  const a = angle * Math.PI / 180
  return {x: center.x + radius * Math.cos(a), y: center.y - radius * Math.sin(a)}
}

function assemble(plane: Scene['plane'], particle: Particle, loaded: boolean, direct: boolean,
                  parts: Scene['parts'], readouts: Readout[], label?: string): Scene {
  const {source, detector} = parts
  for (const asset of readouts) {
    const dual = readouts.length > 1
    const spectrum = asset === 'mca'
    const width = spectrum ? (dual ? 226 : 260) : (dual ? 141 : 199)
    const height = width * (spectrum ? 416 / 560 : 480 / 426)
    const y = dual ? (spectrum ? 113 : 378) : 246
    parts[spectrum ? 'mca' : 'counter'] = body(847, y, width, height, dual ? y + 106 : 416)
  }
  return {plane, particle, loaded, direct, parts, readouts, label,
    window: radial(source, source.angle, source.width / 2),
    entrance: radial(detector, detector.angle, -detector.width / 2),
    outlet: radial(detector, detector.angle, detector.width / 2)}
}

export function bench(particle: Particle, mode: number, count?: number): Scene {
  const lead = particle === 'gamma', direct = mode === 2
  const parts: Scene['parts'] = {
    source: body(119, 232, 118, 100, 416),
    detector: body(532, 232, 178, 92, 416),
  }
  const sheet = count === undefined ? undefined : {
    material: lead ? 'Pb' as const : 'Al' as const, count,
    width: count ? 6 + (lead ? 2 * count : 6 * Math.sqrt(count)) : 0,
  }
  if (sheet) parts[lead ? 'absorber' : 'foil'] = body(309, direct ? 97 : 232, 96, 130, 416)
  const readouts: Readout[] = lead ? ['mca', 'counter'] : [particle === 'alpha' ? 'mca' : 'counter-dual']
  const label = !lead ? undefined : !mode ? '空源座' : direct ? 'γ 刻度参考源直达 NaI(Tl) 探测器'
    : 'Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器'
  return assemble({kind: 'linear-bench', sheet}, particle, !!mode, direct, parts, readouts, label)
}

export function rotary(chamber: boolean, mode: number, target: Rotary['target'], degrees: number): Scene {
  const direct = mode === 2, angle = direct ? 0 : degrees
  const center = {x: 338, y: 290}, track = 174
  const probe = radial(center, angle, track)
  const label = chamber ? undefined : direct ? 'γ 刻度参考源直达 NaI(Tl) 探测器'
    : !mode ? `空源座，探测臂 ${angle}°`
    : target ? `入射 γ 光子经铝散射柱散射，探测角 ${angle}°`
    : `入射 γ 光子到达空靶位，探测臂 ${angle}°`
  return assemble({kind: 'rotary-plane', chamber, target, center, angle, track},
    chamber ? 'alpha' : 'gamma', !!mode, direct, {
      source: body(159, center.y, 106, 68, 466, 105),
      target: body(center.x, center.y + (direct ? 50 : 0), 60, 66, direct ? 418 : 397),
      detector: body(probe.x, probe.y, 100, chamber ? 38 : 50, 466, 577, angle),
    }, [chamber ? 'counter' : 'mca'], label)
}

export function magnetic(mode: number, radiusCm: number, field: number): Scene {
  const direct = mode === 2
  const radius = 31 * radiusCm
  const center = {x: 338, y: 310}
  const offset = direct ? 172 : radius
  const label = !mode ? '空源座，无入射束' : direct ? 'γ 能量刻度参考源直达能量探测器'
    : `β 电子经磁谱仪偏转，弯转半径 ${radiusCm} cm`
  return assemble({kind: 'magnetic-plane', center, radius, field}, direct ? 'gamma' : 'electron',
    !!mode, direct, {
      source: body(center.x - offset, 396, 106, 68, 516, center.x - offset, direct ? 0 : 90),
      magnet: body(center.x, center.y - 109, 452, 218, 53),
      detector: body(center.x + offset, 396, 114, 60, 516, center.x + offset, direct ? 0 : -90),
    }, ['mca'], label)
}

// Route a lead around the dial, clear of the incident beam even in backscatter.
export function cable(scene: Scene, end: Point) {
  const {plane, outlet: start} = scene
  const path = `M${start.x} ${start.y}`
  if (plane.kind === 'rotary-plane') {
    const radius = plane.track + 81
    const corner = Math.min(plane.angle / 2, 5)
    const a = radial(plane.center, plane.angle - corner, radius)
    const head = radial(plane.center, plane.angle, radius)
    const tail = radial(plane.center, corner, radius)
    const b = radial(plane.center, 0, radius)
    return `${path} Q${head.x} ${head.y} ${a.x} ${a.y} A${radius} ${radius} 0 0 1 ${tail.x} ${tail.y} Q${b.x} ${b.y} 615 290 C650 290 663 ${end.y} ${end.x} ${end.y}`
  }
  if (plane.kind === 'magnetic-plane' && !scene.direct) {
    return `${path} C${start.x} 492 650 472 650 371 Q650 ${end.y} ${end.x} ${end.y}`
  }
  const mid = (start.x + end.x) / 2
  return `${path} C${mid} ${start.y} ${mid} ${end.y} ${end.x} ${end.y}`
}
