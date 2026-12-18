import { useState } from 'react'
import { date, time } from '../dashboard/demo'
import { eventImpact, number } from '../dashboard/analytics'
import { Icon, Status } from '../dashboard/Labels'

function describe(type, t) {
  if (type === 'offline') return [
    t('توقفت القراءات', 'Readings stopped'),
    t('انقطع الاتصال بالجهاز. لا نعرف إن كان اللوح لا يزال ينتج الكهرباء.', 'The device stopped reporting. The panel may still be producing power.'),
    t('تحقّق من اتصال الإنترنت في الموقع.', 'Check the internet connection at the site.'),
  ]
  if (type === 'dust') return [
    t('غبار محتمل على اللوح', 'Possible dust on the panel'),
    t('انخفض الإنتاج تدريجيًا. قد يكون السبب تراكم الغبار أو تغيّر الإضاءة.', 'Output fell gradually. Dust or changing light could explain the drop.'),
    t('اطلب من فني مختص معاينة اللوح إذا تكرر الانخفاض.', 'If the drop recurs, ask a qualified technician to inspect the panel.'),
  ]
  return [
    t('ظلّ قد يؤثر على الإنتاج', 'Shade may be reducing output'),
    t('انخفض إنتاج اللوح عن المتوقع. يشير نمط القراءات إلى ظل جزئي، وقد يكون لتغيّر ضوء الشمس أثر أيضًا.', 'Output fell below the expected level. The pattern suggests partial shade, although sunlight may also have changed.'),
    t('راقب من مكان آمن ما إذا كان ظل شجرة أو مبنى يصل إلى اللوح في هذه الفترة.', 'From a safe location, look for a tree or building casting shade at this time.'),
  ]
}

export default function FaultDetection({ t, siteName, list, visible, selected, status, update, trace, read }) {
  const [tab, setTab] = useState('all')
  const tabs = { all: t('الكل','All'), open: t('مفتوحة','Open'), resolved: t('مغلقة','Closed') }
  const rows = visible.filter(e => tab === 'all' || (tab === 'open' ? status(e) !== 'resolved' : status(e) === 'resolved'))
    .sort((a,b) => Number(b.id === selected) - Number(a.id === selected))
  return <>
    <div className="db-tabs">{Object.entries(tabs).map(([id, label]) =>
      <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}</div>
    <p className="db-note">{t('الاطلاع أو إغلاق التنبيه يغيّر حالة المتابعة في التجربة فقط. حالة اللوح تتبع القراءات.', 'Acknowledging or closing a demo alert changes its workflow status only. Panel status follows readings.')}</p>
    {!rows.length && <article className="db-box"><h2>{t('لا توجد تنبيهات تطابق الاختيار','No matching alerts')}</h2>
      <a className="db-primary" href="#/manage">{t('العودة للقراءات','Back to readings')}</a></article>}
    {rows.map(e => {
      const [title, explanation, action] = describe(e.type, t)
      const impact = eventImpact(e, read)
      const state = status(e)
      return <article key={e.id} className={'db-box db-event '+(e.id === selected ? 'picked' : '')}>
        <div>
          <div className="db-split">
            <h2><Icon name={e.type === 'offline' ? 'link' : 'alert'}/> {title}</h2>
            <Status value={state} t={t}/>
          </div>
          <small><bdi>{e.device}</bdi> · {siteName(list.find(d=>d.id===e.device).site)} · <bdi>{date(e.day)} · {time(e.start)} – {time(e.end)}</bdi></small>
          <p>{explanation}</p>
          <p className="db-action"><b>{t('ما الخطوة التالية؟','What next?')}</b> {action}</p>
          <details><summary>{t('أساس التنبيه','Evidence')} · <bdi>{e.id}</bdi></summary>
            {e.confidence ? t('تصنيف تجريبي محتمل، درجة ثقة النموذج المحاكى ','Simulated classification, model confidence ') + e.confidence + '%'
              : t('غياب بيانات الجهاز منذ آخر اتصال.','No samples since the last connection.')}
          </details>
        </div>
        <aside>
          <b>{t('الأثر خلال الفترة','Impact during this interval')}</b>
          {impact.loss == null ? <p>{t('لا توجد بيانات كافية للحساب','Insufficient data for an estimate')}</p> :
            <><strong dir="ltr">{number(impact.loss)} Wh</strong> {t('فاقد تقديري','Estimated loss')}
              <small>{t('المقاس','Measured')} <bdi>{number(impact.actual)} Wh</bdi> · {t('المتوقع','Expected')} <bdi>{number(impact.expected)} Wh</bdi></small></>}
          <button className="db-primary" onClick={() => trace(e)}>{t('عرض الفترة على الرسم','View interval on chart')}</button>
          <div className="db-actions">
            {state === 'new' && <button onClick={() => update(e,'seen')}>{t('تأكيد الاطلاع','Acknowledge')}</button>}
            <button onClick={() => update(e,state === 'resolved' ? 'seen' : 'resolved')}>
              {state === 'resolved' ? t('إعادة فتح','Reopen') : t('إغلاق التنبيه','Close alert')}
            </button>
          </div>
        </aside>
      </article>
    })}
  </>
}
