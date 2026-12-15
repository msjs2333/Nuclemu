import type {Course, State} from '../types'
import type {Scene} from './flowTypes'
import {bench, magnetic, rotary} from './scene'

interface Presentation {
  statuses: Readonly<Record<string, string>>
  summaries?: Readonly<Record<string, readonly {label: string; value: string}[]>>
  scene: Scene
  note?: string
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
function absorberSetup({settings, particleFlow}: SetupContext, spectrum: boolean): Presentation {
  const present = settings.source_present !== 0
  const count = settings.foil_count
  const sample = count === 0 ? '空箔架' : `铝箔（Al）· ${count} 片`
  const thickness = particleFlow?.thickness_um
  const density = particleFlow?.areal_density_g_cm2
  const summary = thickness == null ? [] : [{label: '样品', value: sample}, {label: '总厚度', value: `${thickness} µm`}]
  if (summary.length && density != null) {
    summary.push({label: '面密度', value: `${Number((density * 1000).toPrecision(5))} mg/cm²`})
  }
  return {
    statuses: {source: sourceStatus(present), foil: sample},
    summaries: {foil: summary},
    scene: bench(spectrum ? 'alpha' : 'electron', Number(present), count),
  }
}

const adapters: ReadonlyMap<string, CourseAdapter> = new Map([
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
        note: '路径示意，非按比例',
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
        note: '散射路径示意，非按比例',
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
])

export function courseAdapter(id: string): CourseAdapter | undefined {
  return adapters.get(id)
}
