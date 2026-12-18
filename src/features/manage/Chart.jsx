import { useState } from 'react'
import { number } from '../dashboard/analytics'

export default function Chart({ data, markers, t, trace, selected }) {
  const [hover, setHover] = useState(null)
  const { points, daily } = data
  const max = Math.max(1, ...points.flatMap(p => [p.measured, p.expected]))
  const limit = Math.ceil(max / 4) * 4
  const x = i => i / Math.max(1, points.length - 1) * 100
  const y = v => 100 - v / limit * 100
  const unit = daily ? 'Wh' : 'W'
  const index = Math.min(hover ?? points.length - 1, points.length - 1)
  const current = points[index]
  function line(key) {
    return points.map((p, i) => p[key] == null ? '' :
      (points[i-1]?.[key] == null ? 'M' : 'L') + x(i) + ' ' + y(p[key])).join(' ')
  }
  const expected = points.some(p => p.expected != null)
  const ticks = points.flatMap((p,i) => {
    if (daily ? i % Math.ceil(points.length / 7) : points.length > 5 && p.end % 2) return []
    return [i]
  })
  return (
    <div className="db-chart">
      <div className="db-split">
        <h2>{daily ? t('الإنتاج اليومي','Daily energy') : t('تغيّر الإنتاج','Power over time')} <small>({unit})</small></h2>
        <div className="db-legend">{t('المقاس','Measured')} {expected && <span>{t('المتوقع','Expected')}</span>}</div>
      </div>
      <div className="db-plot" dir="ltr" onPointerMove={e => {
        const box = e.currentTarget.getBoundingClientRect()
        setHover(Math.max(0, Math.round((e.clientX - box.left) / box.width * (points.length - 1))))
      }} onPointerLeave={() => setHover(null)}>
        {[0,1,2,3,4].map(n => <div key={n} className="db-gridline" style={{top: n*25+'%'}}><span>{limit*(4-n)/4}</span></div>)}
        {ticks.map(i => <span key={i} className="db-tick" style={{left:x(i)+'%'}}>{points[i].label}</span>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={t('منحنى الإنتاج المقاس','Measured production trend')}>
          {expected && <path d={line('expected')} stroke="#83a0b8" strokeDasharray="6 5" />}
          <path d={line('measured')} stroke="#007995" />
        </svg>
        {hover !== null && <i className="db-cursor" style={{left:x(index)+'%'}} />}
        {markers.map(event => {
          const at = points.findIndex(p => p.day === event.day && (daily || p.end >= event.start))
          if (at < 0) return null
          const last = daily ? at : points.findLastIndex(p => p.end <= event.end)
          const width = Math.max(3,x(last)-x(at))
          return <button key={event.id} className={'db-mark ' + (selected === event.id ? 'chosen' : '')}
            style={{left:Math.min(x(at),100-width)+'%',width:width+'%'}}
            aria-label={t('فتح التنبيه ','Open alert ')+event.id} onClick={() => trace(event)}><b>!</b></button>
        })}
      </div>
      <div className="db-readout">
        <bdi>{current.label}</bdi> · {t('المقاس','Measured')} <bdi>{number(current.measured)} {unit}</bdi>
        {expected && <> · {t('المتوقع','Expected')} <bdi>{number(current.expected)} {unit}</bdi></>}
      </div>
      <details><summary>{t('عرض جدول القراءات','Show readings table')}</summary>
        <div className="db-table"><table><thead><tr><th>{t('الوقت','Time')}</th><th>{t('المقاس','Measured')} ({unit})</th><th>{t('المتوقع','Expected')} ({unit})</th></tr></thead>
          <tbody>{points.map(p => <tr key={p.label}><td>{p.label}</td><td>{number(p.measured)}</td><td>{number(p.expected)}</td></tr>)}</tbody></table></div>
      </details>
    </div>
  )
}
