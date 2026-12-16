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
export interface Scene {
  plane: Bench | Rotary | Magnet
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
