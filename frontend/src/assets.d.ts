declare module '*?raw' { const source: string; export default source }

declare module '*/draw.js' {
  import type {Calibration, Edge, Series} from './types'
  export function drawConnections(canvas: HTMLCanvasElement, connections: Edge[]): void
  type ChannelRange = [number, number]
  type LinearScale = {coordinate: (channel: number) => number; channel: (coordinate: number) => number}
  export function linearScale(calibration: Pick<Calibration, 'channel1' | 'channel2' | 'value1' | 'value2'>): LinearScale
  export function spectrumExtent(series: Series[], channels: number): {range: ChannelRange; maximum: number}
  export function drawSpectrum(canvas: HTMLCanvasElement, series: Series[], channels: number, roi: number[], axis: (LinearScale & {label: string}) | null, label: string, range: ChannelRange, maximum: number, splitAt?: number): void
  export function pointerChannels(canvas: HTMLCanvasElement, range: ChannelRange): (clientX: number) => number
}
