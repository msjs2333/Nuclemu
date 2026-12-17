import type {Course, State} from '../types'
import {fmt} from '../display'
import type {MossbauerMaterial, Scene} from './flowTypes'
import {activationBench, bench, coincidence, magnetic, muonBench, rotary} from './scene'

interface Presentation {
  statuses: Readonly<Record<string, string>>
  summaries?: Readonly<Record<string, readonly {label: string; value: string}[]>>
  scene: Scene
}
interface CourseAdapter {
  cover: {src: string; alt: string}
  setup(context: SetupContext): Presentation
}
interface SetupContext {
  course: Course
  settings: Record<string, number>
  particleFlow?: State['particle_flow']
}

function sourceStatus(present: boolean) {
  return present ? '已装源' : '空源座'
}
function selectedOption(context: SetupContext, key: string) {
  return context.course.parameters.find(parameter => parameter.key === key)
    ?.options?.find(option => option.value === context.settings[key])?.label ?? ''
}
function foilSummary(sample: string, particleFlow: SetupContext['particleFlow']) {
  const thickness = particleFlow?.thickness_um
  const density = particleFlow?.areal_density_g_cm2
  if (thickness == null) return []
  const summary = [{label: '样品', value: sample}, {label: '总厚度', value: `${thickness} µm`}]
  if (density != null) {
    summary.push({label: '面密度', value: `${Number((density * 1000).toPrecision(5))} mg/cm²`})
  }
  return summary
}
function absorberSetup({settings, particleFlow}: SetupContext, spectrum: boolean): Presentation {
  const present = settings.source_present !== 0
  const count = settings.foil_count
  const sample = count === 0 ? '空箔架' : `铝箔（Al）· ${count} 片`
  return {
    statuses: {source: sourceStatus(present), foil: sample},
    summaries: {foil: foilSummary(sample, particleFlow)},
    scene: bench(spectrum ? 'alpha' : 'electron', Number(present), count),
  }
}

const mossbauerMaterials: readonly (MossbauerMaterial | null)[] = [null, 'α-Fe', 'SS-310', 'SNP', 'α-Fe₂O₃']

const adapters: ReadonlyMap<string, CourseAdapter> = new Map([
  ['activation', {
    cover: {src: '/cover-activation-half-life.webp', alt: '金色中子射向银箔。箭头表示同一银箔移至 GM 计数工位，红色小球表示衰变发出的电子。定性示意，非按比例。'},
    setup: context => {
      const flow = context.particleFlow
      const phase = flow?.phase ?? 'removed'
      const phases = {removed: '已移出', irradiating: '照射中', irradiated: '照射结束待移位',
        transferring: '转移中', waiting: '等待就位', ready: '计数就绪'}
      const summary = [{label: '样品状态', value: phases[phase]}]
      if (flow?.phase_remaining_s) summary.push({label: '当前阶段剩余', value: `${fmt(flow.phase_remaining_s)} s`})
      if (flow?.irradiation_end_s != null) summary.push({label: '停止照射时刻', value: `${fmt(flow.irradiation_end_s)} s`})
      if (flow?.cooling_s != null) summary.push({label: '停止照射后', value: `${fmt(flow.cooling_s)} s`})
      return {
        statuses: {irradiator: phase === 'irradiating' ? '照射中' : '待机', sample: selectedOption(context, 'sample'),
          detector: phase === 'ready' ? '样品已就位' : '空计数位'},
        summaries: {sample: summary},
        scene: activationBench(phase, phases[phase]),
      }
    },
  }],
  ['alpha', {
    cover: {src: '/cover-alpha-energy-loss.webp', alt: 'α 粒子符号进入铝原子结构，跨尺度示意，非按比例。'},
    setup: context => absorberSetup(context, true),
  }],
  ['beta', {
    cover: {src: '/cover-beta-absorption.webp', alt: 'β 粒子穿过铝吸收片，跨尺度定性示意，非按比例，点数和路径不代表实测计数。'},
    setup: context => absorberSetup(context, false),
  }],
  ['counting', {
    cover: {src: '/cover-counting-statistics.webp', alt: '间隔不均的脉冲射向圆形接收面，表面各处分别闪光。定性示意，非按比例。'},
    setup: ({settings}) => {
      const present = settings.source_present !== 0
      return {
        statuses: {source: sourceStatus(present)},
        scene: bench('pulse', Number(present)),
      }
    },
  }],
  ['compton', {
    cover: {src: '/cover-compton-scattering.webp', alt: 'γ 光子向上散射，波长变长，电子向下反冲。定性示意，非按比例。'},
    setup: context => {
      const {source_mode: sourceMode, target_present, scattering_angle_deg: angleDeg} = context.settings
      const targetPresent = target_present === 1
      return {
        statuses: {
          source: selectedOption(context, 'source_mode'),
          target: targetPresent ? '铝散射柱' : '无散射体',
          detector: sourceMode === 2 ? '刻度直达' : `${angleDeg}°`,
        },
        scene: rotary(false, sourceMode, targetPresent ? 'Al' : null, angleDeg),
      }
    },
  }],
  ['mossbauer', {
    cover: {src: '/cover-mossbauer-spectroscopy.webp', alt: '源沿光轴往复运动。γ 射线穿过铁吸收体后，到达探测器的光子减少。定性示意，非按比例。'},
    setup: context => {
      const {source_mode: mode, absorber} = context.settings
      return {
        statuses: {source: selectedOption(context, 'source_mode'), absorber: selectedOption(context, 'absorber')},
        scene: bench('gamma', mode, undefined, {kind: 'mossbauer', sample: mossbauerMaterials[absorber] ?? null}),
      }
    },
  }],
  ['muon', {
    cover: {src: '/cover-cosmic-ray-muons.webp', alt: '宇宙线 μ 子从斜上方依次穿过两片平行的薄闪烁片，两处闪光表示一次双层符合。'},
    setup: context => {
      const {lifetime_mode: mode, zenith_deg: zenith, acceptance_us: upper} = context.settings
      return {
        statuses: {timing: selectedOption(context, 'lifetime_mode'), telescope: `天顶角 ${zenith}°`},
        summaries: {timing: [{label: '接受窗', value: `[0.4, ${upper}) µs`}]},
        scene: muonBench(mode, zenith),
      }
    },
  }],
  ['pals', {
    cover: {src: '/cover-positron-annihilation-lifetime.webp', alt: '探测臂分别记录提示与湮没光子产生的脉冲，用两次脉冲的时间差测量寿命。'},
    setup: context => {
      const {source_mode: mode, sample, start_center_kev, start_half_width_kev,
        stop_center_kev, stop_half_width_kev, reference_delay_ns} = context.settings
      return {
        statuses: {
          source: selectedOption(context, 'source_mode'),
          start_gate: `${start_center_kev} ± ${start_half_width_kev} keV`,
          stop_gate: `${stop_center_kev} ± ${stop_half_width_kev} keV`,
          timing: mode === 2 ? `${reference_delay_ns} ns 延迟` : selectedOption(context, 'timing_profile'),
        },
        scene: coincidence(mode, sample),
      }
    },
  }],
  ['relativistic', {
    cover: {src: '/cover-relativistic-electrons.webp', alt: '电子在磁场中沿圆弧飞向探测器表面。定性示意，非按比例。'},
    setup: context => {
      const {source_mode: mode, magnetic_field_mt: field, bend_radius_cm: radius} = context.settings
      return {
        statuses: {
          source: selectedOption(context, 'source_mode'),
          magnet: `${field} mT · R = ${radius} cm`,
          detector: 'Al 窗 · ' + (mode === 2 ? '刻度直达' : mode === 1 ? '选动量束' : '本底'),
        },
        scene: magnetic(mode, radius, field),
      }
    },
  }],
  ['rutherford', {
    cover: {src: '/cover-rutherford-scattering.webp', alt: '多数 α 粒子从金原子核之间近乎直线穿过，一颗在靠近金核时发生大角偏转。跨尺度定性示意，非按比例。'},
    setup: context => {
      const {source_present: source, target, scattering_angle_deg: angle} = context.settings
      return {
        statuses: {
          source: sourceStatus(!!source),
          target: selectedOption(context, 'target'),
          detector: `${angle}°`,
        },
        scene: rotary(true, source, target === 1 ? 'Au' : target === 2 ? 'Al' : null, angle),
      }
    },
  }],
  ['scintillation', {
    cover: {src: '/cover-gamma-scintillation.webp', alt: '穿过铅板的 γ 光子变少，其中一个进入晶体，晶体内发出蓝白色闪光。定性示意，非按比例。'},
    setup: context => {
      const {source_mode: mode, lead_mm: thickness} = context.settings
      return {
        statuses: {source: selectedOption(context, 'source_mode'),
          absorber: thickness ? `铅片 · ${thickness} mm` : '空片架'},
        scene: bench('gamma', mode, thickness),
      }
    },
  }],
  ['xray', {
    cover: {src: '/cover-xray-spectroscopy.webp', alt: 'Mo Kα X 射线穿过薄铝箔后强度减弱，透射光到达硅探测器。定性示意，非按比例。'},
    setup: ({settings, particleFlow}) => {
      const {source_mode: mode, foil_count: count} = settings
      const material = particleFlow?.material ?? 'Al'
      const names = {Al: '铝箔', Cu: '铜箔', Zr: '锆箔'}
      const sample = `${names[material]}（${material}）· ${count} 片`
      const source = mode === 2 ? '刻度参考源' : mode === 1 ? 'Mo 靶 · 35 kV' : '空源座'
      return {
        statuses: {source, absorber: mode === 2 ? '已让开光路' : count ? sample : '空片架'},
        summaries: {absorber: foilSummary(sample, particleFlow)},
        scene: bench('xray', mode, count, {kind: 'xray', material}),
      }
    },
  }],
])

export function courseAdapter(id: string): CourseAdapter | undefined {
  return adapters.get(id)
}
