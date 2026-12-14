export interface Point {x: number; y: number}

export interface FlowDiagram {
  placement: 'overlay' | 'below'
  label?: string
  prepare(root: HTMLElement, bounds: DOMRect): (context: CanvasRenderingContext2D, phase: number) => void
}
