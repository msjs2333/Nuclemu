import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {bench, magnetic, rotary} from '../frontend/src/adapters/scene.ts'
import {ParticlePool} from '../frontend/src/adapters/particleDiagrams.ts'

function randomStream() {
  let seed = 419
  return () => (seed = seed * 16807 % 2147483647) / 2147483647
}
function near(a, b) {
  assert.ok(Math.abs(a - b) < 1e-7, `${a} ≠ ${b}`)
}

test('native cutout ports, feet and clear slot register in scene coordinates', () => {
  const index = JSON.parse(readFileSync(new URL('../nuclemu/static/art-assets.json', import.meta.url), 'utf8'))
  const assets = new Map(index.assets.map(a => ['/' + a.id + '.webp', a]))
  for (const scene of [bench('alpha', 0, 0), bench('alpha', 1, 40), bench('gamma', 1, 20),
                       bench('gamma', 2, 12), rotary(false, 0, null, 135), rotary(true, 1, 'Au', 40),
                       magnetic(1, 6, 80), magnetic(2, 4, 80)]) {
    const {plane, parts} = scene
    for (const [id, body] of Object.entries(parts)) {
      if (!body.image) continue
      const asset = assets.get(body.image)
      const [w, h] = asset.size_px
      const scale = body.width / w
      near(body.height, h * scale)
      const angle = -body.angle * Math.PI / 180
      function checkPort([x, y], point) {
        const dx = (x - w / 2) * scale, dy = (y - h / 2) * scale
        near(body.x + dx * Math.cos(angle) - dy * Math.sin(angle), point.x)
        near(body.y + dx * Math.sin(angle) + dy * Math.cos(angle), point.y)
      }
      if (id === 'source') checkPort(asset.beam_port_px, scene.window)
      if (id === 'detector') {
        checkPort(asset.beam_port_px, scene.entrance)
        checkPort(asset.cable_port_px, scene.outlet)
        near(scale, parts.source.width / assets.get(parts.source.image).size_px[0])
      }
      if (plane.kind !== 'linear-bench') continue
      near(scene.window.y, scene.entrance.y)
      const foot = body.y + (asset.ground_y_px - h / 2) * scale
      if (asset.slot_box_px) {
        const [left, top, right, bottom] = asset.slot_box_px
        const sheet = plane.sheet
        checkPort([(left + right) / 2, (top + bottom) / 2], sheet.center)
        near(sheet.height, (bottom - top) * scale)
        assert.ok(sheet.width <= (right - left) * scale)
        if (scene.direct) {
          assert.ok(foot < scene.window.y)
          continue
        }
        near(sheet.center.y, scene.window.y)
      }
      near(foot, id === 'detector' ? plane.saddle : plane.rail)
    }
  }
})

test('probe axis passes through the pivot at every permitted angle', () => {
  for (const chamber of [false, true]) {
    for (let angle = chamber ? 10 : 20; angle <= (chamber ? 45 : 135); angle++) {
      const {plane, entrance, parts, outlet} = rotary(chamber, 1, 'Al', angle)
      const dx = parts.detector.x - plane.center.x, dy = parts.detector.y - plane.center.y
      near(Math.hypot(dx, dy), plane.track)
      near(Math.atan2(-dy, dx) * 180 / Math.PI, angle)
      near(dx * (outlet.y - entrance.y), dy * (outlet.x - entrance.x))
    }
  }
})

test('only arrival at a loaded target scatters the incident track', () => {
  for (const chamber of [false, true]) {
    for (const target of chamber ? [null, 'Al', 'Au'] : [null, 'Al']) {
      const scene = rotary(chamber, 1, target, chamber ? 10 : 135)
      const pool = new ParticlePool(randomStream())
      const directions = new Set()
      let through = 0, scattered = 0, detected = 0
      for (let frame = 0; frame < 6000; frame++) {
        const incoming = new Map(pool.tracks.filter(t => !t.scattered).map(t => [t, t.x]))
        pool.advance(scene, 1 / 60)
        for (const t of pool.tracks) {
          if (t.scattered && incoming.has(t)) {
            near(t.x - t.distance * Math.cos(t.direction), scene.plane.center.x)
            assert.ok(incoming.get(t) <= scene.plane.center.x)
            assert.ok(incoming.get(t) + t.speed / 60 >= scene.plane.center.x)
            scattered++
            directions.add(t.direction.toFixed(1))
            if (!t.fade) {
              near(t.x + t.remaining * Math.cos(t.direction), scene.entrance.x)
              near(t.y + t.remaining * Math.sin(t.direction), scene.entrance.y)
              detected++
            }
          }
          if (!t.scattered && incoming.get(t) <= scene.plane.center.x && t.x > scene.plane.center.x) {
            through++
            near(t.direction, 0)
            assert.ok(t.fade)
            near(t.x + t.remaining, scene.plane.center.x + scene.plane.track)
          }
        }
      }
      assert.ok(through + scattered > 500)
      if (chamber && target) {
        const fraction = through / (through + scattered)
        assert.ok(fraction >= .60 && fraction <= .70, String(fraction))
        const still = ParticlePool.reference(scene).tracks
        assert.ok(still.some(t => !t.scattered && t.x > scene.plane.center.x))
        assert.ok(still.some(t => t.scattered && !t.fade))
      } else {
        assert.equal(through > 0, !target)
      }
      assert.equal(detected > 0, !!target)
      assert.ok(target ? directions.size > 5 : directions.size === 0)
    }
  }
})

test('electron arc is tangent to both slits and reference light stays straight', () => {
  for (const r of [4, 5, 6]) {
    const scene = magnetic(1, r, 80)
    const pool = new ParticlePool(randomStream())
    const {center, radius} = scene.plane
    near(radius, 31 * r)
    let exit = false
    for (let i = 0; i < 300; i++) {
      pool.advance(scene, .02)
      for (const t of pool.tracks) {
        if (t.y < center.y) {
          near(t.y, center.y - radius * Math.cos(t.direction))
          assert.ok(Math.abs(t.x - center.x - radius * Math.sin(t.direction)) <= 2)
        } else if (t.direction > 0) {
          near(t.direction, Math.PI / 2)
          assert.ok(Math.abs(t.x - scene.entrance.x) <= 2)
          exit = true
        }
      }
    }
    assert.ok(exit)
  }
  for (const scene of [magnetic(2, 5, 80), bench('gamma', 2, 20), rotary(false, 2, 'Al', 135)]) {
    near(scene.window.y, scene.entrance.y)
    const pool = ParticlePool.reference(scene)
    assert.ok(pool.tracks.every(t => t.direction === 0 && !t.scattered))
    assert.ok(pool.tracks.at(-1).x > scene.entrance.x - 20)
  }
})

test('ambient tracks span the circle and remain visible with no source', () => {
  const pool = new ParticlePool(randomStream())
  const scene = bench('pulse', 0)
  let visible = 0
  const bins = new Set()
  for (let i = 0; i < 4000; i++) {
    pool.advance(scene, .04)
    for (const b of pool.traces) {
      if (Math.sin(Math.PI * b.age / b.lifetime) > .25) visible++
      bins.add(Math.floor(b.direction * 8 / Math.PI))
    }
  }
  assert.equal(pool.tracks.length, 0)
  assert.equal(bins.size, 16)
  assert.ok(visible / 4000 >= 3 && visible / 4000 <= 6)
  const a = new ParticlePool(randomStream()), b = new ParticlePool(randomStream())
  const loaded = bench('electron', 1, 4)
  a.advance(loaded, 3600)
  b.advance(loaded, .05)
  assert.deepEqual(a.tracks, b.tracks)
  assert.deepEqual(a.traces, b.traces)
})

test('fans have variable departure times, with absorption inside the sheet and deflection only for electrons', () => {
  for (const particle of ['alpha', 'electron', 'gamma']) {
    const scene = bench(particle, 1, 8)
    const pool = new ParticlePool(randomStream())
    const sheet = scene.plane.sheet
    const mid = (scene.parts.foil ?? scene.parts.absorber).x
    let absorbed = 0, transmitted = 0, deflected = 0, previous = 0
    const departures = new Set(), directions = new Set()
    for (let i = 0; i < 1000; i++) {
      const incoming = new Map(pool.tracks.map(t => [t, t.direction]))
      pool.advance(scene, .01)
      for (const t of pool.tracks) {
        if (!incoming.has(t)) {
          departures.add(i - previous)
          directions.add(t.direction.toFixed(2))
          previous = i
        } else if (t.event === 'end' && t.distance < t.speed * .01) {
          if (t.fade) {
            const stop = t.x + t.remaining * Math.cos(t.direction)
            assert.ok(Math.abs(stop - mid) < sheet.width / 2)
            absorbed++
          } else {
            near(t.x + t.remaining * Math.cos(t.direction), scene.entrance.x)
            transmitted++
            if (t.direction !== incoming.get(t)) deflected++
          }
        }
      }
    }
    assert.ok(departures.size > 5 && directions.size > 5)
    assert.ok(absorbed > 0 && transmitted > 0)
    assert.equal(deflected > 0, particle === 'electron')
  }
})
