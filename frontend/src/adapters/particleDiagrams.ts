import type {Point, Scene} from './flowTypes'

interface Track extends Point {
  direction: number
  speed: number
  distance: number
  remaining: number
  event: 'impact' | 'sheet' | 'bend' | 'exit' | 'end'
  scattered: boolean
  fade: boolean
}
interface Trace extends Point {
  direction: number
  length: number
  age: number
  lifetime: number
}

const tau = Math.PI * 2

// All rates and lengths below are illustration choices in scene units and wall seconds.
export class ParticlePool {
  tracks: Track[] = []
  traces: Trace[] = []
  private random: () => number
  private nextSource: number
  private nextTrace: number

  constructor(random = Math.random) {
    this.random = random
    this.nextSource = this.delay(10)
    this.nextTrace = this.delay(5)
    for (let i = 0; i < 5; i++) this.background(this.random())
  }

  private delay(rate: number) {
    return -Math.log(Math.max(1e-8, this.random())) / rate
  }

  private background(fraction: number) {
    const lifetime = .82 + .58 * this.random()
    this.traces.push({x: 60 + this.random() * 532, y: 70 + this.random() * 302,
      direction: tau * this.random(), length: 16 + 23 * this.random(), age: fraction * lifetime, lifetime})
  }

  private emit(scene: Scene): Track {
    const {plane, window, entrance, direct} = scene
    const jitter = (this.random() - .5) * 4
    const track: Track = {x: window.x, y: window.y + jitter, direction: 0, distance: 0,
      speed: 204 + this.random() * 60, remaining: entrance.x - window.x,
      event: 'end', scattered: false, fade: false}
    if (direct) return track
    if (plane.kind === 'magnetic-plane') {
      track.x += jitter
      track.y = window.y
      track.direction = -Math.PI / 2
      track.remaining = window.y - plane.center.y
      track.event = 'bend'
    } else if (plane.kind === 'rotary-plane') {
      track.remaining = plane.center.x - track.x
      if (plane.target) track.event = 'impact'
      else { track.remaining += plane.track; track.fade = true }
    } else if (plane.kind === 'linear-bench') {
      // Fan out across the visible window, leaving room for deflection in the foil.
      const spread = scene.particle === 'electron' && plane.sheet?.count ? 10 : 17
      track.direction = Math.atan2((2 * this.random() - 1) * spread - jitter, track.remaining)
      if (plane.sheet?.count) {
        track.remaining = plane.sheet.center.x - window.x - plane.sheet.width / 2
        track.event = 'sheet'
      }
      track.remaining /= Math.cos(track.direction)
    }
    return track
  }

  private transition(t: Track, scene: Scene) {
    const {plane, entrance} = scene
    const event = t.event
    t.distance = 0
    t.event = 'end'
    if (event === 'impact' && plane.kind === 'rotary-plane') {
      // Most illustrated alpha tracks cross the thin foil undeflected.
      // The split is for visibility only, independent of material and angle.
      if (plane.chamber && this.random() < .65) {
        t.remaining = plane.track
        t.fade = true
        return
      }
      t.scattered = true
      if (this.random() < .55) {
        const dx = entrance.x - t.x, dy = entrance.y - t.y
        t.direction = Math.atan2(dy, dx)
        t.remaining = Math.hypot(dx, dy)
      } else {
        t.direction = this.random() * tau
        t.remaining = 62 + this.random() * 60
        t.fade = true
      }
    } else if (plane.kind === 'linear-bench' && plane.sheet) {
      const width = plane.sheet.width
      if (this.random() < .18 + width / 76) {
        t.remaining = width * (.3 + .65 * this.random())
        t.fade = true
      } else {
        if (scene.particle === 'electron') t.direction += (this.random() - .5) * .09
        t.remaining = (entrance.x - t.x) / Math.cos(t.direction)
      }
    } else if (plane.kind === 'magnetic-plane') {
      if (event === 'bend') {
        t.event = 'exit'
        t.remaining = Math.PI * plane.radius
      } else {
        t.remaining = entrance.y - t.y
      }
    }
  }

  private travel(t: Track, scene: Scene, length: number) {
    while (length > 0) {
      const step = Math.min(length, t.remaining)
      if (t.event === 'exit' && scene.plane.kind === 'magnetic-plane') {
        const r = scene.plane.radius
        const next = t.direction + step / r
        t.x += r * (Math.sin(next) - Math.sin(t.direction))
        t.y += r * (Math.cos(t.direction) - Math.cos(next))
        t.direction = next
      } else {
        t.x += Math.cos(t.direction) * step
        t.y += Math.sin(t.direction) * step
      }
      length -= step
      t.distance += step
      t.remaining -= step
      if (t.remaining > 0) break
      if (t.event === 'end') return false
      this.transition(t, scene)
    }
    return true
  }

  advance(scene: Scene, seconds: number) {
    const dt = Math.min(.05, seconds)
    this.traces = this.traces.filter(b => (b.age += dt) < b.lifetime)
    this.nextTrace -= dt
    while (this.nextTrace <= 0) {
      this.background(0)
      this.nextTrace += this.delay(5)
    }
    if (!scene.loaded) return
    this.tracks = this.tracks.filter(t => this.travel(t, scene, dt * t.speed))
    this.nextSource -= dt
    while (this.nextSource <= 0) {
      const t = this.emit(scene)
      this.travel(t, scene, -this.nextSource * t.speed)
      this.tracks.push(t)
      this.nextSource += this.delay(scene.particle === 'gamma' || scene.particle === 'xray'
        ? 6 : scene.plane.kind === 'magnetic-plane' ? 5 : 12)
    }
  }

  static reference(scene: Scene) {
    // A repeatable still, including the detector-directed branch of a collision.
    let seed = 90
    const pool = new ParticlePool(() => (seed = seed * 16807 % 2147483647) / 2147483647)
    if (scene.loaded) {
      const {plane} = scene
      const length = plane.kind === 'magnetic-plane' && !scene.direct
        ? Math.PI * plane.radius + scene.window.y + scene.entrance.y - 2 * plane.center.y
        : plane.kind === 'rotary-plane' && !scene.direct
          ? plane.center.x - scene.window.x + (plane.target ? Math.hypot(scene.entrance.x - plane.center.x, scene.entrance.y - plane.center.y) : plane.track)
          : scene.entrance.x - scene.window.x
      for (const fraction of [.07, .19, .34, .42, .58, .71, .84, .96]) {
        const t = pool.emit(scene)
        if (pool.travel(t, scene, length * fraction)) pool.tracks.push(t)
      }
    }
    return pool
  }
}

export function drawParticles(g: CanvasRenderingContext2D, scene: Scene, pool: ParticlePool) {
  g.lineCap = 'round'
  for (const b of pool.traces) {
    const u = b.age / b.lifetime
    g.save()
    g.translate(b.x, b.y)
    g.rotate(b.direction)
    g.translate(u * b.length, 0)
    g.globalAlpha = .65 * Math.sin(Math.PI * u)
    g.strokeStyle = g.fillStyle = '#506f82'
    g.lineWidth = 1.7
    g.beginPath(); g.moveTo(-b.length * .58, 0); g.lineTo(0, 0); g.stroke()
    g.beginPath(); g.arc(0, 0, 2.25, 0, tau); g.fill()
    g.restore()
  }
  for (const t of pool.tracks) {
    g.save()
    g.translate(t.x, t.y)
    g.rotate(t.direction)
    g.globalAlpha = t.fade ? Math.min(1, t.remaining / 20) : 1
    if (scene.particle === 'gamma' || scene.particle === 'xray') {
      g.strokeStyle = scene.particle === 'xray' ? '#087f9c' : t.scattered ? '#087d7b' : '#bc780c'
      g.lineWidth = 2.4
      g.beginPath()
      const size = t.scattered ? 24 : 19
      for (let i = 0; i <= Math.min(size, t.distance); i++) {
        const u = i / size
        g.lineTo(-i, Math.sin(u * tau * 2) * Math.sin(u * Math.PI) * 6)
      }
      g.stroke()
    } else {
      const alpha = scene.particle === 'alpha'
      const color = alpha ? '#e55221' : scene.particle === 'electron' ? '#0086ac' : '#397aad'
      const tail = Math.min(t.distance, alpha ? 10 : 19)
      g.strokeStyle = g.fillStyle = color
      g.lineWidth = alpha ? 3 : 2
      g.beginPath(); g.moveTo(0, 0)
      g.quadraticCurveTo(-tail / 2, 0, -tail, alpha ? 0 : 2.3)
      g.globalAlpha *= .55
      g.stroke()
      g.globalAlpha /= .55
      g.beginPath(); g.arc(0, 0, alpha ? 3.8 : 3.1, 0, tau); g.fill()
      g.globalAlpha *= .17
      g.beginPath(); g.arc(0, 0, 6.5, 0, tau); g.fill()
    }
    g.restore()
  }
}
