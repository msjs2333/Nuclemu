import type {Course, State} from '../types'
import type {FlowDiagram} from './flowTypes'
import {comptonFlow, particleBeam, relativisticFlow, scintillationFlow} from './particleDiagrams'
import {rigImage} from './rigAssets'
import type {RigImage} from './rigAssets'

export type RigFigures = Readonly<Record<string, RigImage>>
interface Presentation {
  figures: RigFigures
  statuses: Readonly<Record<string, string>>
  summaries?: Readonly<Record<string, readonly {label: string; value: string}[]>>
  flow: FlowDiagram
  note?: string
}
interface CourseAdapter {
  figures: RigFigures
  cover?: {src: string; alt: string}
  setup(context: SetupContext): Presentation
}
interface SetupContext {
  course: Course
  settings: Record<string, number>
  particleFlow?: State['particle_flow']
  outputEnabled: Record<string, boolean>
}

const source = rigImage('source')
const foil = rigImage('foil', {material: 'Al'})
const silicon = rigImage('silicon')
const spectrum = rigImage('mca')
const singleCounter = rigImage('counter')
const doubleCounter = rigImage('counter', {asset: 'counter-dual'})
const emptySource = rigImage('source', {asset: 'source-empty'})
const emptyFoil = rigImage('foil', {asset: 'foil-empty'})

const alphaFigures = {source, foil, detector: silicon, mca: spectrum}
const betaFigures = {source, foil, detector: rigImage('beta-probe'), counter: doubleCounter}
const countingFigures = {source, detector: rigImage('beta-probe'), counter: singleCounter}
const comptonFigures = {source, target: foil, detector: silicon, mca: spectrum}
const relativisticFigures = {source, magnet: rigImage('foil'), detector: silicon, mca: spectrum}
const rutherfordFigures = {source, target: rigImage('foil'), detector: silicon, counter: singleCounter}
const lead = rigImage('foil', {material: 'Pb'})
const scintillationFigures = {source, absorber: lead, detector: silicon, mca: spectrum, counter: singleCounter}

function sourceStatus(present: boolean) {
  return present ? '已装源' : '空源座'
}
function selectedOption(context: SetupContext, key: string) {
  return context.course.parameters.find(parameter => parameter.key === key)
    ?.options?.find(option => option.value === context.settings[key])?.label ?? ''
}
function detectorStatus(context: SetupContext, direction: string) {
  const output = context.course.bindings.switches.find(item => item.component === 'detector')
  return direction + ' · ' + (output && context.outputEnabled[output.id] ? '探测开启' : '探测关闭')
}

function absorberSetup({settings, particleFlow}: SetupContext, figures: RigFigures, spectrum: boolean): Presentation {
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
    figures: {...figures, source: present ? source : emptySource, foil: count === 0 ? emptyFoil : foil},
    statuses: {source: sourceStatus(present), foil: sample},
    summaries: {foil: summary},
    flow: particleBeam({sourcePresent: present, spectrum, foilPresent: count > 0}),
  }
}

const adapters: ReadonlyMap<string, CourseAdapter> = new Map([
  ['alpha', {
    figures: alphaFigures,
    cover: {src: '/cover-alpha-energy-loss.webp', alt: 'α 粒子符号进入铝原子结构，跨尺度示意，非按比例。'},
    setup: context => absorberSetup(context, alphaFigures, true),
  }],
  ['beta', {
    figures: betaFigures,
    cover: {src: '/cover-beta-absorption.webp', alt: 'β 粒子穿过铝吸收片，跨尺度定性示意，非按比例，点数和路径不代表实测计数。'},
    setup: context => absorberSetup(context, betaFigures, false),
  }],
  ['counting', {
    figures: countingFigures,
    setup: ({settings}) => {
      const present = settings.source_present !== 0
      return {
        figures: {...countingFigures, source: present ? source : emptySource, counter: doubleCounter},
        statuses: {source: sourceStatus(present)},
        flow: particleBeam({sourcePresent: present, spectrum: false}),
      }
    },
  }],
  ['compton', {
    figures: comptonFigures,
    setup: context => {
      const {source_mode: sourceMode, target_present, scattering_angle_deg: angleDeg} = context.settings
      const targetPresent = target_present === 1
      return {
        figures: {...comptonFigures, source: sourceMode === 0 ? emptySource : source, target: targetPresent ? foil : emptyFoil},
        statuses: {
          source: selectedOption(context, 'source_mode'),
          target: targetPresent ? '铝散射柱' : '无散射体',
          detector: detectorStatus(context, sourceMode === 2 ? '刻度直达' : `${angleDeg}°`),
        },
        flow: comptonFlow({sourceMode, targetPresent, angleDeg}),
      }
    },
  }],
  ['relativistic', {
    figures: relativisticFigures,
    setup: context => {
      const {source_mode: mode, magnetic_field_mt: field, bend_radius_cm: radius} = context.settings
      return {
        figures: {...relativisticFigures, source: mode === 0 ? emptySource : source},
        statuses: {
          source: selectedOption(context, 'source_mode'),
          magnet: `${field} mT · R = ${radius} cm`,
          detector: detectorStatus(context, mode === 2 ? '刻度直达' : mode === 1 ? '选动量束' : '本底'),
        },
        flow: relativisticFlow(context.particleFlow?.path ?? [], radius),
        note: '路径示意，非按比例',
      }
    },
  }],
  ['rutherford', {
    figures: rutherfordFigures,
    setup: context => {
      const {settings, particleFlow} = context
      const present = settings.source_present !== 0
      const angle = particleFlow?.scattering_angle_deg
      const material = particleFlow?.target
      return {
        figures: {
          ...rutherfordFigures, source: present ? source : emptySource,
          target: material ? rigImage('foil', {material}) : emptyFoil,
          detector: rigImage('silicon', {angle}),
        },
        statuses: {
          source: sourceStatus(present),
          target: selectedOption(context, 'target'),
          ...(angle == null ? {} : {detector: detectorStatus(context, `${angle}°`)}),
        },
        flow: particleBeam({sourcePresent: present, spectrum: false, scatteringAngle: angle, scattering: particleFlow?.scattering}),
        note: '散射路径示意，非按比例',
      }
    },
  }],
  ['scintillation', {
    figures: scintillationFigures,
    setup: context => {
      const {settings, particleFlow} = context
      const flow = particleFlow?.kind === 'scintillation' ? particleFlow : undefined
      const path = flow?.path ?? (settings.source_mode === 1 ? ['source', 'absorber', 'detector']
        : settings.source_mode === 2 ? ['source', 'detector'] : [])
      const absorberPresent = flow?.absorber_present ?? settings.lead_mm > 0
      return {
        figures: {...scintillationFigures, source: path.length ? source : emptySource,
          absorber: absorberPresent ? lead : emptyFoil},
        statuses: {source: selectedOption(context, 'source_mode'),
          absorber: absorberPresent ? `铅片 · ${settings.lead_mm} mm` : '空片架'},
        flow: scintillationFlow(path, absorberPresent),
      }
    },
  }],
])

export function courseAdapter(id: string): CourseAdapter | undefined {
  return adapters.get(id)
}
