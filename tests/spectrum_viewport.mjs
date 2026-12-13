import assert from 'node:assert/strict';
import test from 'node:test';
import {linearScale, pointerChannels, drawSpectrum, margin, spectrumExtent} from '../nuclemu/static/draw.js';

function spectrum(length, entries, divisor = 1) {
  const counts = Array(length).fill(0);
  for (const [channel, count] of entries) counts[channel] = count;
  return {counts, divisor};
}

test('fixed channel extent includes every sample and reference without horizontal zoom', () => {
  const sample = spectrum(1024, [[900, 500], [940, 1]]);
  const reference = spectrum(1024, [[200, 1]], 4);
  assert.deepEqual(spectrumExtent([sample], 1024), {range: [0, 1023], maximum: 500});
  assert.deepEqual(spectrumExtent([sample, reference], 1024), {range: [0, 1023], maximum: 500});
  assert.deepEqual(spectrumExtent([sample, {...reference, divisor: 0}], 1024),
    spectrumExtent([sample], 1024));
});

test('empty exposure, dead sample, edge peaks and a one-channel device', () => {
  assert.deepEqual(spectrumExtent([], 7), {range: [0, 6], maximum: 0});
  assert.deepEqual(spectrumExtent([spectrum(7, [])], 7), {range: [0, 6], maximum: 0});
  assert.deepEqual(spectrumExtent([spectrum(7, [[0, 2]])], 7), {range: [0, 6], maximum: 2});
  assert.deepEqual(spectrumExtent([spectrum(7, [[6, 2]], 4)], 7), {range: [0, 6], maximum: .5});
  assert.deepEqual(spectrumExtent([spectrum(1, [[0, 1]])], 1), {range: [0, 0], maximum: 1});
});

test('pointer coordinates in a fitted view return original channel addresses, including margins', () => {
  const canvas = {clientWidth: 589, clientLeft: 1, getBoundingClientRect: () => ({left: 20})};
  const left = 20 + 1 + margin.left;
  const channelAt = pointerChannels(canvas, [840, 970]);
  canvas.clientWidth += 288; // The analysis pane can change the layout during a gesture.
  for (const [offset, expected] of [[-50, 840], [0, 840], [250, 905], [500, 970], [600, 970]]) {
    assert.equal(channelAt(left + offset), expected);
  }
  assert.equal(pointerChannels(canvas, [0, 0])(left + 500), 0);
});

test('a fitted calibrated view uses absolute channels for ticks, and clips an offscreen ROI', () => {
  globalThis.window = {devicePixelRatio: 1};
  const labels = [], fills = [], path = [];
  const context = new Proxy({
    fillText: (label, x, y) => labels.push([label, x, y]),
    moveTo: (...args) => path.push(args),
    lineTo: (...args) => path.push(args),
    beginPath: () => {path.length=0},
    fill: () => fills.push([...path])
  }, {get: (object, key) => object[key] ?? (() => {})});
  const canvas = {clientWidth: 589, clientHeight: 300, getContext: () => context};
  const scale = linearScale({channel1: 0, channel2: 1000, value1: 0, value2: 6});
  const draw = roi => drawSpectrum(canvas, [spectrum(1024, [[900, 1]])], 1024, roi,
    {label: '能量 / MeV', ...scale}, '每道计数', [840, 970], 1);
  draw([100, 150]);
  assert.deepEqual(fills, []);
  const ticks = labels.filter(([, , y]) => y === 300 - margin.bottom + 18);
  assert.ok(ticks.length >= 2);
  for (const [label, x] of ticks) {
    const channel = 840 + 130 * (x - margin.left) / 500;
    assert.ok(Math.abs(Number(label) - channel * .006) < 1e-8);
  }
  draw([800, 900]);
  assert.equal(fills.length, 1);
  assert.deepEqual(fills[0][0], [margin.left, 300-margin.bottom]);
  assert.ok(fills[0].some(([x,y]) => Math.abs(x-(margin.left+500*60/130)) < 1e-8 && y === margin.top));
});

test('a descending native axis labels negative, zero and positive coordinates in channel order', () => {
  globalThis.window = {devicePixelRatio: 1};
  const ticks = [], titles = [], width = 989, height = 350;
  const context = new Proxy({
    fillText(label, x, y) {
      if (y === height - margin.bottom + 18) ticks.push({coordinate: Number(label), x});
      if (y === height - 6) titles.push(label);
    }
  }, {get: (object, key) => object[key] ?? (() => {})});
  const canvas = {clientWidth: width, clientHeight: height, getContext: () => context};
  const scale = linearScale({channel1: 0, channel2: 1000, value1: 5, value2: -5});
  const range = [0, 1000];
  drawSpectrum(canvas, [], 1001, range, {label: 'velocity / mm/s', ...scale}, '每道计数', range, 1);
  assert.deepEqual(titles, ['velocity / mm/s']);
  assert.deepEqual(ticks.map(t => t.coordinate), [5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5]);
  for (const [index, tick] of ticks.entries()) {
    if (index) assert.ok(tick.x - ticks[index - 1].x > 40);
    const channel = range[0] + (range[1] - range[0]) * (tick.x - margin.left) / (width - margin.left - margin.right);
    assert.ok(Math.abs(scale.coordinate(channel) - tick.coordinate) < 1e-10);
  }
  drawSpectrum(canvas, [], 1001, range, null, '每道计数', range, 1);
  assert.equal(titles.at(-1), '道号');
});

test('linear calibration preserves extreme endpoints, inverse, and finite extrapolation', () => {
  for (const end of [1e308, -1e308]) {
    const scale = linearScale({channel1: 100, channel2: 900, value1: -end, value2: end});
    for (const [channel, coordinate] of [[0, -1.25 * end], [100, -end], [300, -.5 * end],
      [500, 0], [700, .5 * end], [900, end], [1000, 1.25 * end]]) {
      assert.equal(scale.coordinate(channel), coordinate);
      assert.equal(scale.channel(coordinate), channel);
    }
    assert.equal(scale.channel(1.75 * end), 1200);
  }
  const sameSign = linearScale({channel1: 0, channel2: 500, value1: 1.7e308, value2: 7e307});
  assert.ok(Math.abs(sameSign.coordinate(1000) / 1e307 + 3) < 1e-14);
  assert.equal(sameSign.channel(-3e307), 1000);
  const tiny = linearScale({channel1: 0, channel2: Number.MIN_VALUE, value1: 0, value2: Number.MIN_VALUE});
  assert.equal(tiny.coordinate(250), 250);
  assert.equal(tiny.channel(250), 250);
});

test('extreme calibrated ticks and reversed overlays use finite canvas positions', () => {
  globalThis.window = {devicePixelRatio: 1};
  const ticks = [], referencePath = [], width = 989, height = 350;
  const context = new Proxy({
    fillText(label, x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y));
      if (y === height - margin.bottom + 18) {
        assert.ok(Number.isFinite(Number(label)), label);
        ticks.push({value: Number(label), x});
      }
    },
    lineTo(x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y));
      if (this.strokeStyle === '#c65b35') referencePath.push({x, y});
    },
    moveTo(x, y) { this.lineTo(x, y); },
  }, {get: (object, key) => object[key] ?? (() => {})});
  const range = [0, 1000];
  const canvas = {clientWidth: width, clientHeight: height, getContext: () => context};
  const x = channel => margin.left + (width - margin.left - margin.right) * channel / 1000;
  for (const end of [1e308, -1e308]) {
    for (const [channel1, channel2] of [[0, 1000], [250, 750]]) {
      const scale = linearScale({channel1, channel2, value1: -end, value2: end});
      const other = linearScale({channel1, channel2, value1: end, value2: -end});
      const reference = {...spectrum(1001, [[0, 6], [250, 5], [1000, 6]]), reference: true,
        channelPosition: channel => scale.channel(other.coordinate(channel))};
      const {maximum} = spectrumExtent([reference], 1001);
      // Only the narrower calibration extrapolates beyond the finite coordinate range.
      assert.equal(maximum, channel1 === 0 ? 6 : 5);
      ticks.length = referencePath.length = 0;
      drawSpectrum(canvas, [reference], 1001, range, {label: 'velocity / mm/s', ...scale}, '每道计数', range, maximum);
      assert.ok(ticks.length >= 3);
      for (const [index, tick] of ticks.entries()) {
        const channel = channel1 + (channel2 - channel1) * (1 + tick.value / end) / 2;
        assert.ok(Math.abs(tick.x - x(channel)) < 1e-8);
        if (index) assert.ok(ticks[index - 1].x < tick.x);
      }
      assert.ok(referencePath.some(point => Math.abs(point.x - x(750)) < 1e-8 &&
        point.y < (height - margin.bottom + margin.top) / 2));
    }
  }
});
