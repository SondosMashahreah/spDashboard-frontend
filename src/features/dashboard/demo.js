// Fixed demo clock. Each sensor observes a separate, comparable 20 W panel.
// Samples represent the average power over the preceding 15 minutes.
export const sites = ['roof', 'farm']
export const devices = [
  { id: 'SG-001', site: 'roof', status: 'normal', last: 16, volts: 17.6, temp: 32 },
  { id: 'SG-002', site: 'roof', status: 'shade', last: 16, volts: 16.4, temp: 30 },
  { id: 'SG-003', site: 'farm', status: 'offline', last: 10 },
]

export const events = [
  { id: 'E-102', device: 'SG-002', day: 29, start: 14.5, end: 16, type: 'shade', confidence: 86 },
  { id: 'E-101', device: 'SG-003', day: 29, start: 10, end: 16, type: 'offline' },
  { id: 'E-093', device: 'SG-001', day: 26, start: 9, end: 13, type: 'dust', confidence: 73, resolved: true },
]

export function date(day) {
  return new Date(Date.UTC(2026, 4, 20 + day)).toISOString().slice(0, 10)
}

export function time(hour) {
  return [Math.floor(hour), Math.round(hour % 1 * 60)].map(n => String(n).padStart(2, '0')).join(':')
}

function simulate(device, day, end) {
  const hour = end - .125
  const expected = 18 * Math.max(0, Math.sin((hour - 6) * Math.PI / 12)) * (.96 + .04 * Math.cos(day))
  const event = events.find(e => e.device === device.id && e.day === day && hour >= e.start && hour < e.end)
  const factor = event?.type === 'shade' ? .43 : event?.type === 'dust' ? .78 : 1
  const measured = event?.type === 'offline' ? null :
    expected * factor * (1 + .015 * Math.sin(hour * 6 + day + (device.volts ?? 1)))
  return { day, end, measured, expected: device.site === 'farm' ? null : expected, event: event?.id }
}

const series = new Map(devices.map(device => [device.id, Array.from({ length: 30 }, (_, day) =>
  Array.from({ length: day === 29 ? 64 : 96 }, (_, i) => simulate(device, day, (i + 1) / 4))
)]))

export function samples(id, day) {
  return series.get(id)[day]
}
