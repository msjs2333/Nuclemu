export interface Point {x: number; y: number}
export type Particle = 'alpha' | 'electron' | 'gamma' | 'xray' | 'pulse'
export type Body = Point & {width: number; height: number; angle: number; caption: Point; image?: string}
export type Readout = 'mca' | 'counter' | 'counter-dual'
export type XrayFoil = 'Al' | 'Cu' | 'Zr'
export type MossbauerMaterial = 'α-Fe' | 'SS-310' | 'SNP' | 'α-Fe₂O₃'
export type SheetMaterial = XrayFoil | 'Pb' | MossbauerMaterial

interface Bench {
  kind: 'linear-bench'
  rail: number
  saddle: number
  axialDrive: boolean
  sheet?: {material: SheetMaterial | null; count: number; center: Point; width: number; height: number}
}
export interface Rotary {
  kind: 'rotary-plane'
  chamber: boolean
  target: 'Al' | 'Au' | null
  center: Point
  angle: number
  track: number
}
interface Magnet {
  kind: 'magnetic-plane'
  field: number
  center: Point
  radius: number
}
export type ActivationPhase = 'removed' | 'irradiating' | 'irradiated' | 'transferring' | 'waiting' | 'ready'
interface ActivationBench {
  kind: 'activation-bench'
  phase: ActivationPhase
}
export interface Coincidence {
  kind: 'coincidence-plane'
  mode: number
  sample: number
  arms: {id: 'start' | 'stop'; entrance: Point; outlet: Point}[]
  readoutPorts: Record<string, Point>
}
export interface MuonBench {
  kind: 'muon-bench'
  mode: number
  zenith: number
  readoutPorts: Record<string, Point>
}
export interface Scene {
  plane: Bench | Rotary | Magnet | Coincidence | ActivationBench | MuonBench
  particle: Particle
  loaded: boolean
  direct: boolean
  label?: string
  parts: Record<string, Body>
  window: Point
  entrance: Point
  outlet: Point
  readouts: Readout[]
}
