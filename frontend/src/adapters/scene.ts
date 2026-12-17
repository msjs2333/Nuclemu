import type {ActivationPhase, Body, MossbauerMaterial, Particle, Point, Readout, Rotary, Scene, SheetMaterial, XrayFoil} from './flowTypes'

function body(x: number, y: number, width: number, height: number, captionY: number,
              captionX = x, angle = 0): Body {
  return {x, y, width, height, angle, caption: {x: captionX, y: captionY}}
}

// SVG y grows downwards. Positive scattering angles run counterclockwise.
export function radial(center: Point, angle: number, radius: number): Point {
  const a = angle * Math.PI / 180
  return {x: center.x + radius * Math.cos(a), y: center.y - radius * Math.sin(a)}
}

// Full canvas and ports in native pixels, checked against art-assets.json in the scene tests.
// The loaded and empty source share the same registration in each projection.
const sourceSide = {width: 256, height: 232, beamX: 248, axis: 80, foot: 223}
const sourceTop = {width: 256, height: 160, beamX: 248, axis: 80}
const holder = {width: 128, height: 320, beamX: 64, axis: 156, foot: 313, slot: [20, 45, 108, 267]}
const probeSide = {width: 320, height: 136, beamX: 8, axis: 52, foot: 126, cableX: 312}
const probeTop = {width: 320, height: 104, beamX: 8, axis: 52, cableX: 312}
const artwork = {
  'source-side': sourceSide, 'source-empty-side': sourceSide, 'holder-side': holder, 'detector-side': probeSide,
  'source-top': sourceTop, 'source-empty-top': sourceTop, 'detector-top': probeTop,
}

function cutout(name: keyof typeof artwork, scale: number, center: Point,
                captionY: number, captionX = center.x, angle = 0) {
  const spec = artwork[name]
  // Place the optical centre first. Only the side views have an off-centre beam.
  const y = center.y + (spec.height / 2 - spec.axis) * scale
  const port = (x: number) => radial(center, angle, (x - spec.width / 2) * scale)
  return {
    ...body(center.x, y, spec.width * scale, spec.height * scale, captionY, captionX, angle),
    image: '/part-' + name + '.webp',
    beam: port(spec.beamX),
    cable: 'cableX' in spec ? port(spec.cableX) : undefined,
  }
}

function assemble(plane: Scene['plane'], particle: Particle, loaded: boolean, direct: boolean,
                  parts: Scene['parts'] & {source: ReturnType<typeof cutout>; detector: ReturnType<typeof cutout>},
                  readouts: Readout[], label?: string): Scene {
  const {source, detector} = parts
  for (const asset of readouts) {
    const dual = readouts.length > 1
    const spectrum = asset === 'mca'
    const width = spectrum ? (dual ? 230 : 250) : (dual ? 144 : 196)
    const height = width * (spectrum ? 416 / 560 : 480 / 426)
    const y = dual ? (spectrum ? 108 : 374) : 248
    parts[spectrum ? 'mca' : 'counter'] = body(849, y, width, height, dual ? y + 108 : 415)
  }
  return {plane, particle, loaded, direct, parts, readouts, label,
    window: source.beam, entrance: detector.beam, outlet: detector.cable!}
}

type BenchAbsorber = {kind: 'xray'; material: XrayFoil}
  | {kind: 'mossbauer'; sample: MossbauerMaterial | null}

export function bench(particle: Particle, mode: number, count?: number, absorber?: BenchAbsorber): Scene {
  const sample = absorber?.kind === 'mossbauer' ? absorber.sample : undefined
  const axialDrive = sample !== undefined
  const xray = particle === 'xray', lead = particle === 'gamma' && !axialDrive, direct = mode === 2
  const axis = 248, scale = .60, caption = 415
  const source = cutout(mode ? 'source-side' : 'source-empty-side', scale, {x: 113, y: axis}, caption)
  const detector = cutout('detector-side', scale, {x: 548, y: axis}, caption)
  const rail = axis + (sourceSide.foot - sourceSide.axis) * scale
  const saddle = axis + (probeSide.foot - probeSide.axis) * scale
  const holderScale = (rail - axis) / (holder.foot - holder.axis)
  const rack = cutout('holder-side', holderScale, {x: 318, y: direct ? 101 : axis}, caption)
  const [left, top, right, bottom] = holder.slot
  const slotWidth = (right - left) * holderScale
  const material: SheetMaterial | null = sample !== undefined ? sample : absorber?.kind === 'xray' ? absorber.material : lead ? 'Pb' : 'Al'
  const sheet = count === undefined && !axialDrive ? undefined : {
    material, count: count ?? Number(!!sample), center: rack.beam,
    height: (bottom - top) * holderScale,
    width: sample ? 22 : count ? Math.min(slotWidth - 2, 6 + (lead ? 2 * count : 6 * Math.sqrt(count))) : 0,
  }
  const readouts: Readout[] = lead ? ['mca', 'counter'] : [axialDrive || xray || particle === 'alpha' ? 'mca' : 'counter-dual']
  let label: string | undefined
  if (axialDrive) {
    label = mode ? '穆斯堡尔源经吸收体支架照射比例计数器' : '空源座'
  } else if (xray) {
    label = !mode ? '空源座，无入射 X 射线束' : direct ? 'X 射线刻度参考源直达硅 PIN 探测器'
      : 'Mo 靶 X 射线经吸收片架照射硅 PIN 探测器'
  } else if (lead) {
    label = !mode ? '空源座' : direct ? 'γ 刻度参考源直达 NaI(Tl) 探测器'
      : 'Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器'
  }
  return assemble({kind: 'linear-bench', sheet, rail, saddle, axialDrive}, particle, !!mode, direct,
    {source, detector, ...(sheet ? {[particle === 'gamma' || xray ? 'absorber' : 'foil']: rack} : {})}, readouts, label)
}

export function activationBench(phase: ActivationPhase, label: string): Scene {
  const axis = 232
  const source = cutout('source-side', .63, {x: 140, y: axis}, 391)
  const detector = cutout('detector-side', .58, {x: 621, y: axis}, 391)
  const sampleX = {removed: 380, irradiating: 265, irradiated: 265, transferring: 394, waiting: 433, ready: 475}
  const sample = body(sampleX[phase], phase === 'removed' ? 154 : axis, 65, 90, 391)
  const irradiating = phase === 'irradiating'
  const scene = assemble({kind: 'activation-bench', phase}, irradiating ? 'pulse' : 'electron',
    irradiating || phase === 'ready', false, {source, irradiator: source, detector, sample}, ['counter'], label)
  const sampleCenter = {x: sample.x, y: sample.y}
  if (irradiating) scene.entrance = sampleCenter
  else scene.window = sampleCenter
  return scene
}

export function rotary(chamber: boolean, mode: number, target: Rotary['target'], degrees: number): Scene {
  const direct = mode === 2, angle = direct ? 0 : degrees
  const center = {x: 342, y: 290}, track = 176, scale = .40
  const probe = radial(center, angle, track)
  const label = chamber ? undefined : direct ? 'γ 刻度参考源直达 NaI(Tl) 探测器'
    : !mode ? `空源座，探测臂 ${angle}°`
    : target ? `入射 γ 光子经铝散射柱散射，探测角 ${angle}°`
    : `入射 γ 光子到达空靶位，探测臂 ${angle}°`
  return assemble({kind: 'rotary-plane', chamber, target, center, angle, track},
    chamber ? 'alpha' : 'gamma', !!mode, direct, {
      source: cutout(mode ? 'source-top' : 'source-empty-top', scale, {x: 147, y: center.y}, 529, 100),
      target: body(center.x, center.y + (direct ? 54 : 0), 60, 66, 424),
      detector: cutout('detector-top', scale, probe, 529, 598, angle),
    }, [chamber ? 'counter' : 'mca'], label)
}

export function magnetic(mode: number, radiusCm: number, field: number): Scene {
  const direct = mode === 2, radius = 31 * radiusCm
  const center = {x: 338, y: 286}, scale = .48
  const offset = direct ? 176 : radius
  const slit = center.y + 28
  const label = !mode ? '空源座，无入射束' : direct ? 'γ 能量刻度参考源直达能量探测器'
    : `β 电子经磁谱仪偏转，弯转半径 ${radiusCm} cm`
  return assemble({kind: 'magnetic-plane', center, radius, field}, direct ? 'gamma' : 'electron',
    !!mode, direct, {
      source: cutout(mode ? 'source-top' : 'source-empty-top', scale,
        {x: center.x - offset, y: direct ? 392 : slit + (sourceTop.beamX - sourceTop.width/2) * scale},
        531, center.x - offset, direct ? 0 : 90),
      magnet: body(center.x, center.y - 104, 460, 208, 38),
      detector: cutout('detector-top', scale,
        {x: center.x + offset, y: direct ? 392 : slit + (probeTop.width/2 - probeTop.beamX) * scale},
        531, center.x + offset, direct ? 0 : -90),
    }, ['mca'], label)
}

export function muonBench(mode: number, zenith: number): Scene {
  const parts = {
    stop_detector: body(170, 154, 146, 100, 235),
    timing: body(500, 154, 160, 76, 227),
    time_mca: body(812, 154, 174, 128, 240),
    telescope: body(310, 401, 172, 174, 535),
    counter: body(812, 401, 174, 128, 487),
  }
  return {
    plane: {kind: 'muon-bench', mode, zenith,
      readoutPorts: {time_mca: {x: 580, y: 154}, counter: {x: 446, y: 401}}},
    parts, readouts: [], particle: 'pulse', loaded: mode === 0, direct: false,
    window: parts.stop_detector, entrance: parts.timing, outlet: parts.timing,
    label: '停止闪烁探测器与独立双层符合望远镜',
  }
}

export function coincidence(mode: number, sample: number): Scene {
  const origin = {x: 135, y: 289}
  const detector = (y: number, labelY: number) => {
    const x = 359
    const angle = Math.atan2(origin.y - y, x - origin.x) * 180 / Math.PI
    return cutout('detector-top', .47, {x, y}, labelY, x, angle)
  }
  const start = detector(153, 217), stop = detector(431, 490)
  const instrument = (y: number) => body(863, y, 147, 109, y + 65)
  const timing = body(652, 289, 138, 62, 362, 687)
  const parts = {
    source: body(origin.x, origin.y, 120, 113, 372),
    start_detector: start,
    stop_detector: stop,
    // Leave room for the complete wide-window labels beside the timing box.
    start_gate: body(535, 199, 116, 45, 257, 500),
    stop_gate: body(535, 379, 116, 45, 437, 500),
    timing,
    start_mca: instrument(96),
    time_mca: instrument(289),
    stop_mca: instrument(478),
  }
  return {
    plane: {
      kind: 'coincidence-plane', mode, sample,
      arms: [
        {id: 'start', entrance: start.beam, outlet: start.cable!},
        {id: 'stop', entrance: stop.beam, outlet: stop.cable!},
      ],
      readoutPorts: {start_mca: start.cable!, stop_mca: stop.cable!, time_mca: {x: timing.x + timing.width / 2, y: timing.y}},
    },
    parts, readouts: [], particle: 'gamma', loaded: mode === 1, direct: mode === 2,
    window: origin, entrance: start.beam, outlet: start.cable!,
    label: mode === 1 ? '同一源和样品位置分别向起始臂与停止臂送出光子' :
      mode === 2 ? '共同提示参考向两条定时链路送出信号' : '源移出，测量本底',
  }
}

// Keep the lead between the detector boot and the degree labels, then exit below zero.
export function cable(scene: Scene, end: Point) {
  const {plane, outlet: start} = scene
  const path = `M${start.x} ${start.y}`
  if (plane.kind === 'rotary-plane') {
    const radius = 243
    const head = radial(plane.center, plane.angle, radius)
    const a = radial(plane.center, plane.angle - 3, radius)
    const b = radial(plane.center, -8, radius)
    return `${path} Q${head.x} ${head.y} ${a.x} ${a.y} A${radius} ${radius} 0 0 1 ${b.x} ${b.y} Q582 343 608 343 C661 343 663 ${end.y} ${end.x} ${end.y}`
  }
  if (plane.kind === 'magnetic-plane' && !scene.direct) {
    return `${path} C${start.x} 506 650 465 650 371 Q650 ${end.y} ${end.x} ${end.y}`
  }
  const mid = (start.x + end.x) / 2
  return `${path} C${mid} ${start.y} ${mid} ${end.y} ${end.x} ${end.y}`
}
