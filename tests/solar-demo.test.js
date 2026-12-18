import test from 'node:test'
import assert from 'node:assert/strict'
import { devices, events, samples } from '../src/features/dashboard/demo.js'
import { energy, eventImpact, summarize } from '../src/features/dashboard/analytics.js'

test('integrates 15 minute averages and distinguishes missing power from zero', () => {
  assert.equal(energy([{measured:20}, {measured:0}]), 5)
  assert.equal(energy([{measured:20}, {measured:null}]), null)
  assert.equal(energy([]), null)
})

test('the shading alert and chart use exactly the same six sample intervals', () => {
  const shade = events.find(e => e.type === 'shade')
  const rows = samples(shade.device, shade.day).filter(r => r.event === shade.id)
  assert.equal(rows.length, 6)
  const { loss, actual } = eventImpact(shade, samples)
  assert.equal(actual, energy(rows))
  assert.equal(loss, energy(rows, 'expected') - actual)
  assert.ok(loss > 0)
})

test('offline readings never imply lost energy or a zero reading', () => {
  const offline = events.find(e => e.type === 'offline')
  assert.equal(eventImpact(offline, samples).loss, null)
  const data = summarize(devices.slice(2), {from:29,to:29}, samples)
  assert.equal(data.total, null)
  assert.equal(data.points.at(-1).measured, null)
  assert.ok(data.points.find(p => p.end === 10).measured > 0)
})

test('weekly energy is the sum of the seven displayed days', () => {
  const data = summarize(devices.slice(0,2), {from:23,to:29}, samples)
  assert.equal(data.points.length, 7)
  assert.ok(Math.abs(data.points.reduce((n,p) => n+p.measured,0)-data.total) < 1e-8)
})
