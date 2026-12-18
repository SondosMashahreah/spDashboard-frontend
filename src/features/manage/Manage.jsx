import { useEffect, useState } from 'react'
import { getHealth, getDatabaseHealth } from '../../services/api'
import { number, sum, summarize, eventImpact } from '../dashboard/analytics'
import { date, time } from '../dashboard/demo'
import { Icon, Status } from '../dashboard/Labels'
import { downloadReadings } from './export'
import Chart from './Chart'

function Connections({ t }) {
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState([])
  useEffect(() => {
    let active = true
    if (attempt) Promise.allSettled([getHealth(), getDatabaseHealth()]).then(items => {
      if (active) setResults(items.map(item => item.status === 'fulfilled'))
    })
    return () => { active = false }
  }, [attempt])
  return <details className="db-diagnostics">
    <summary>{t('فحص اتصال المنصة','Platform diagnostics')}</summary>
    {import.meta.env.VITE_API_BASE_URL ? <>
      <button onClick={() => { setResults([]); setAttempt(attempt + 1) }}>{t('فحص الاتصال','Check connection')}</button>
      <p role="status">{attempt > 0 && !results.length && t('جارٍ الفحص…','Checking…')}
        {results.map((ok,i) => <span key={i}>{i ? t('قاعدة البيانات','Database') : t('الخادم','Server')} — {ok ? t('متصل','Connected') : t('تعذّر الاتصال','Unavailable')} </span>)}</p>
    </> : <p>{t('لم يُضبط عنوان الخادم في هذه النسخة.','API URL is not configured.')}</p>}
  </details>
}

export default function Manage({ t, siteName, list, range, scope, visible, selected, trace, read, active }) {
  const online = list.filter(d => d.status !== 'offline')
  const included = online.length ? online : list
  const data = summarize(included, range, read)
  const markers = visible.filter(e => included.some(d => d.id === e.device))
  const watts = sum(online.map(d => read(d.id, 29).at(-1).measured))
  const performance = data.baseline && data.total != null ? data.total / data.baseline * 100 : null
  const alerts = [...visible].sort((a,b) => Number(b.id === selected)-Number(a.id === selected))
  const cards = [
    ['link', t('الأجهزة المتصلة','Online devices'), online.length + ' / ' + list.length, ''],
    ['bolt', t('أحدث قدرة','Latest power'), number(watts), 'W'],
    ['sun', t('إنتاج الفترة','Period energy'), number(data.total), 'Wh'],
    ['graph', t('الأداء التقديري','Estimated performance'), number(performance), '%'],
  ]
  return <>
    <div className="db-cards">
      {cards.map(([icon,label,value,unit]) => <article key={icon}>
        <Icon name={icon} /><span>{label}</span><strong dir="ltr">{value} <small>{value !== '—' && unit}</small></strong>
      </article>)}
    </div>
    <p className="db-note">{included.length !== list.length
      ? t('تقتصر الأرقام والرسم على الألواح المتصلة. يمكن اختيار الجهاز المنقطع لعرض سجله.','Totals and chart cover online panels only. Select an offline device to see its history.')
      : t('القياسات تخص الألواح المحددة فقط. الشرطة تعني أن البيانات غير كافية.','Selected panels only. A dash indicates insufficient data.')}
      {' '}{t('تُحسب نسبة الأداء بمقارنة الإنتاج بتوقعات المحاكاة.','Performance compares production with the simulated baseline.')}</p>
    <div className="db-columns">
      <article className="db-box">
        <Chart key={included.map(d=>d.id).join()+JSON.stringify(range)} data={data} markers={markers} t={t} trace={trace} selected={selected} />
        {alerts.map(e => <button key={e.id} className={'db-flag '+(e.id === selected ? 'picked' : '')} onClick={() => trace(e)}>
          <Icon name="alert"/><span><bdi>{e.device}</bdi> · {e.type === 'offline' ? t('توقفت القراءات','Readings stopped') :
            e.type === 'dust' ? t('غبار محتمل','Possible dust') : t('ظل محتمل','Possible shade')}
            <small><bdi>{date(e.day)} · {time(e.start)} – {time(e.end)}</bdi>
              {e.type !== 'offline' && <> · {t('الفاقد التقديري','Estimated loss')} <bdi>{number(eventImpact(e,read).loss)} Wh</bdi></>}</small>
          </span><b>{t('عرض التنبيه','View alert')}</b>
        </button>)}
      </article>
      <article className="db-box">
        <div className="db-split"><h2>{t('أجهزتي','My devices')}</h2>
          {list.length < 3 && <button onClick={() => scope('all')}>{t('عرض الكل','Show all')}</button>}</div>
        {list.map(d => {
          const latest = read(d.id,29).filter(p => p.measured != null).at(-1)
          return <div className="db-device" key={d.id}>
            <button onClick={() => scope(d.id)} className="db-split">
              <span><bdi>{d.id}</bdi> · {siteName(d.site)}</span><Status value={d.status} t={t} />
            </button>
            <div className="db-split"><small>{t('آخر اتصال','Last seen')} <bdi>{time(d.last)}</bdi></small>
              <strong>{d.status === 'offline' ? t('لا توجد قراءة حالية','No live data') : <bdi>{number(latest.measured)} W</bdi>}</strong></div>
            <details><summary>{t('تفاصيل تقنية','Technical details')}</summary>
              {d.status === 'offline' ? t('آخر قدرة مسجّلة','Last recorded power') : t('آخر عينة','Latest sample')}
              {' '}<bdi>{number(latest.measured)} W {d.volts && '· '+d.volts+' V · '+(latest.measured/d.volts).toFixed(2)+' A · '+d.temp+' °C'}</bdi>
            </details>
          </div>
        })}
        <a className="db-primary" href="#/fault-detection">{t('تنبيهات الفترة المفتوحة','Open alerts in range')} ({active.length})</a>
      </article>
    </div>
    <div className="db-tools">
      <Connections t={t} />
      <button onClick={() => downloadReadings(list, range, read)}>{t('تنزيل قراءات الأجهزة المحددة','Download selected readings')} ↓ CSV</button>
    </div>
  </>
}
