export interface Point {x: number; y: number}
export type Particle = 'alpha' | 'electron' | 'gamma' | 'pulse'
export type Body = Point & {width: number; height: number; angle: number; caption: Point; image?: string}
export type Readout = 'mca' | 'counter' | 'counter-dual'

interface Bench {
  kind: 'linear-bench'
  rail: number
  saddle: number
  sheet?: {material: 'Al' | 'Pb'; count: number; center: Point; width: number; height: number}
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
