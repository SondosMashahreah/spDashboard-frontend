import { date, time } from './demo.js'

export const number = value => value == null ? '—' : value.toFixed(1)
export const sum = values => values.length && values.every(v => v != null)
  ? values.reduce((total, v) => total + v, 0) : null

// Never fill a missing interval with zero, or add the baseline of an uncalibrated device.
export function energy(rows, key = 'measured') {
  const power = sum(rows.map(row => row[key]))
  return power == null ? null : power / 4
}

export function eventImpact(event, read) {
  const rows = read(event.device, event.day).filter(r => r.end > event.start && r.end <= event.end)
  const actual = energy(rows)
  const expected = energy(rows, 'expected')
  const loss = actual == null || expected == null ? null : Math.max(0, expected - actual)
  return { actual, expected, loss }
}

export function summarize(devices, range, read) {
  const daily = range.from !== range.to
  const points = []
  const readings = []
  for (let day = range.from; day <= range.to; day++) {
    const groups = devices.map(d => read(d.id, day).filter(r => !range.live || r.end > 15))
    readings.push(...groups.flat())
    if (daily) {
      points.push({ day, label: date(day).slice(5), measured: energy(groups.flat()), expected: energy(groups.flat(), 'expected') })
    } else {
      groups[0]?.forEach(({ end }, index) => {
        if (!range.live && end < 6) return
        const rows = groups.map(group => group[index])
        points.push({ day, end, label: time(end), measured: sum(rows.map(r => r.measured)), expected: sum(rows.map(r => r.expected)) })
      })
    }
  }
  return { daily, points, total: energy(readings), baseline: energy(readings, 'expected') }
}
