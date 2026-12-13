// Ports and visible bounds are measured on the original transparent artwork.
type Port = {inX: number; outX: number; beamY: number; outY: number}
type Bounds = [width: number, height: number, left: number, top: number, right: number, foot: number]
type Asset = {port: Port; bounds: Bounds; alignBeam?: boolean}

const assets = {
  source: {port: {inX: .36, outX: .65, beamY: .255, outY: .255}, bounds: [420, 480, 43, 34, 366, 444], alignBeam: true},
  foil: {port: {inX: .31, outX: .72, beamY: .48, outY: .48}, bounds: [442, 480, 28, 18, 409, 463], alignBeam: true},
  silicon: {port: {inX: .085, outX: .945, beamY: .42, outY: .325}, bounds: [496, 430, 22, 55, 469, 388], alignBeam: true},
  'beta-probe': {port: {inX: .06, outX: .97, beamY: .45, outY: .35}, bounds: [510, 450, 16, 63, 495, 415], alignBeam: true},
  mca: {port: {inX: .025, outX: .95, beamY: .60, outY: .52}, bounds: [560, 416, 7, 56, 533, 361]},
  counter: {port: {inX: .05, outX: .94, beamY: .53, outY: .53}, bounds: [426, 480, 12, 47, 403, 428]},
  // The dual-window housing uses schematic anchors at its edges.
  'counter-dual': {port: {inX: 12 / 426, outX: 399 / 426, beamY: .53, outY: .53}, bounds: [426, 480, 11, 46, 399, 426]},
} satisfies Record<string, Asset>

export type Illustration = keyof typeof assets
export function hasIllustration(name?: string | null): name is Illustration {
  return typeof name === 'string' && Object.hasOwn(assets, name)
}
type Variant = Illustration | 'source-empty' | 'foil-empty'
export interface RigImage extends Asset {
  illustration: Illustration
  asset: Variant
  material?: string
  angle?: number
}

export function rigImage(illustration: Illustration, options: {asset?: Variant; material?: string; angle?: number} = {}): RigImage {
  const asset = options.asset ?? illustration
  const variant = asset === 'source-empty' || asset === 'foil-empty' ? illustration : asset
  return {...assets[variant], ...options, illustration, asset}
}
