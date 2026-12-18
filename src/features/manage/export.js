import { date } from '../dashboard/demo'

export function downloadReadings(devices, range, read) {
  const lines = ['device_id,site,interval_end_utc,interval_minutes,power_W,expected_W,quality,event_id,source']
  for (const device of devices) {
    for (let day = range.from; day <= range.to; day++) {
      const midnight = Date.parse(date(day) + 'T00:00:00+03:00')
      for (const row of read(device.id, day)) {
        if (range.live && row.end <= 15) continue
        const end = new Date(midnight + row.end * 3600000).toISOString()
        lines.push([device.id, device.site, end, 15, row.measured?.toFixed(3),
          row.expected?.toFixed(3), row.measured == null ? 'missing' : 'valid', row.event, 'demo'].join(','))
      }
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  link.download = 'SolarGuard-demo-' + date(range.from) + '-' + date(range.to) + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
