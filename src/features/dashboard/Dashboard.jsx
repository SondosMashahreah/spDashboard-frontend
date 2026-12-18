import { useState } from 'react'
import Manage from '../manage/Manage'
import FaultDetection from '../faults/FaultDetection'
import { devices, sites, samples, events, date } from './demo'
import { Icon } from './Labels'
import './dashboard.css'

const today = { from: 29, to: 29 }
export default function Dashboard({ faults, onExit, children }) {
  const [english, setEnglish] = useState(false)
  const [filter, setFilter] = useState('all')
  const [range, setRange] = useState(today)
  const [selected, setSelected] = useState(null)
  const [states, setStates] = useState({})
  if (children) return (
    <main tabIndex={-1}>
      {children}
      <button className="leave-demo" lang="ar" onClick={onExit}>خروج من التجربة</button>
    </main>
  )
  const t = (ar, en) => english ? en : ar
  const siteName = key => key === 'roof' ? t('سطح المنزل', 'Home roof') : t('المزرعة', 'Farm')
  const list = devices.filter(d => filter === 'all' || [d.id, d.site, d.status].includes(filter))
  const status = e => states[e.id] || (e.resolved ? 'resolved' : 'new')
  const visible = events.filter(e => list.some(d => d.id === e.device) &&
    e.day >= range.from && e.day <= range.to && (!range.live || e.end > 15))
  const active = visible.filter(e => status(e) !== 'resolved')
  function scope(value) {
    setFilter(value)
    setSelected(null)
  }
  function period(next) {
    setRange(next)
    setSelected(null)
  }
  function trace(event) {
    setFilter(event.device)
    setSelected(event.id)
    setRange({ from: event.day, to: event.day })
    window.location.hash = faults ? '/manage' : '/fault-detection'
  }
  function update(event, state) {
    setStates(prev => ({ ...prev, [event.id]: state }))
  }
  const props = { t, siteName, list, scope, range, selected, visible, status, trace, update, read: samples }
  return (
    <div className="db" lang={english ? 'en' : 'ar'} dir={english ? 'ltr' : 'rtl'}>
      <header>
        <a href="#/" className="db-logo" dir="ltr"><Icon name="panel" /> SolarGuard</a>
        <nav aria-label={t('التنقل','Navigation')}>
          <a href="#/">{t('الرئيسية','Home')}</a>
          <a href="#/manage" aria-current={!faults ? 'page' : undefined}>{t('الإنتاج والقراءات','Energy')}</a>
          <a href="#/fault-detection" aria-current={faults ? 'page' : undefined}>{t('الأعطال والتنبيهات','Alerts')} <b>{active.length}</b></a>
        </nav>
        <div className="db-actions">
          <button onClick={() => setEnglish(!english)}>{t('English','العربية')}</button>
          <button onClick={onExit}>{t('خروج','Exit')}</button>
        </div>
      </header>
      <main tabIndex={-1}>
        <div className="db-heading">
          <div>
            <div className="db-demo">{t('بيانات محاكاة','Simulated data')} · {t('آخر تحديث ١٨ حزيران ٢٠٢٦، ٤ مساءً','Updated 18 Jun 2026, 4 PM')}</div>
            <h1>{faults ? t('الأعطال والتنبيهات','Faults & alerts') : t('إنتاج الألواح','Panel production')}</h1>
          </div>
          <div className="db-filters">
            <select aria-label={t('الأجهزة','Devices')} value={filter} onChange={e => scope(e.target.value)}>
              <option value="all">{t('كل الأجهزة','All devices')}</option>
              <optgroup label={t('الموقع','Site')}>{sites.map(s => <option key={s} value={s}>{siteName(s)}</option>)}</optgroup>
              <optgroup label={t('الجهاز','Device')}>{devices.map(d => <option key={d.id} value={d.id}>{d.id}</option>)}</optgroup>
              <optgroup label={t('الحالة الحالية','Current status')}>
                <option value="normal">{t('طبيعي','Normal')}</option>
                <option value="shade">{t('ظل محتمل','Possible shade')}</option>
                <option value="offline">{t('غير متصل','Offline')}</option>
              </optgroup>
            </select>
            <select aria-label={t('الفترة','Range')} value={range.live ? 'live' : range.custom || range.to !== 29 ? 'custom' : 30-range.from}
              onChange={e => {
                const v = e.target.value
                period(v === 'custom' ? { ...today, custom: true } : v === 'live' ? { ...today, live: true } : { from: 30-Number(v), to: 29 })
              }}>
              <option value="live">{t('آخر ساعة','Last hour')}</option>
              <option value="1">{t('اليوم','Today')}</option>
              <option value="7">{t('آخر ٧ أيام','Last 7 days')}</option>
              <option value="30">{t('آخر ٣٠ يومًا','Last 30 days')}</option>
              <option value="custom">{t('فترة محددة','Custom range')}</option>
            </select>
          </div>
        </div>
        {(range.custom || range.to !== 29) && <div className="db-filters">{['from','to'].map(key =>
          <label key={key}>{key === 'from' ? t('من','From') : t('إلى','To')} <input type="date" value={date(range[key])}
            min={date(key === 'from' ? 0 : range.from)} max={date(key === 'to' ? 29 : range.to)}
            onChange={e => {
              const day = Array.from({length:30}, (_,i) => date(i)).indexOf(e.target.value)
              if (day >= 0 && e.target.validity.valid) period({...range,[key]:day,custom:true})
            }} /></label>)}</div>}
        {faults ? <FaultDetection {...props} /> : <Manage {...props} active={active} />}
      </main>
    </div>
  )
}
