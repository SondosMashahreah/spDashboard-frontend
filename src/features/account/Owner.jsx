import { useEffect, useState } from 'react'
import { request } from '../../services/account'

export default function Owner({ account, page, onExit, onExpired }) {
  const [resources, setResources] = useState(null)
  const [retry, setRetry] = useState(0)
  const faults = page === '#/fault-detection'
  useEffect(() => {
    let active = true
    Promise.all([request('/systems'), request('/devices'), request('/auth/me')])
      .then(([systems, devices, me]) => {
        if (!active) return
        if (me.id !== account.id) return onExpired()
        setResources({ systems, devices })
      })
      .catch(error => {
        if (!active) return
        if (error.status === 401) onExpired()
        else setResources({ failed: true })
      })
    return () => { active = false }
  }, [retry, account.id, onExpired])

  return (
    <div className="db" lang="ar" dir="rtl">
      <header>
        <a href="#/" className="db-logo">SolarGuard</a>
        <nav aria-label="التنقل">
          <a href="#/">الرئيسية</a>
          <a href="#/manage" aria-current={!faults ? 'page' : undefined}>الإنتاج والقراءات</a>
          <a href="#/fault-detection" aria-current={faults ? 'page' : undefined}>الأعطال والتنبيهات</a>
        </nav>
        <button onClick={onExit}>تسجيل الخروج</button>
      </header>
      <main tabIndex={-1}>
        <div className="db-heading">
          <div><bdi>{account.email}</bdi><h1>{faults ? 'الأعطال والتنبيهات' : 'أنظمتي وأجهزتي'}</h1></div>
        </div>
        {!resources ? <p role="status">جارٍ تحميل حسابك…</p> :
          resources.failed ? <div role="alert">تعذّر تحميل الأجهزة.
            <button onClick={() => { setResources(null); setRetry(retry + 1) }}>إعادة المحاولة</button></div> :
          <>
            {!resources.devices.length && <article className="db-box">
              <h2>لا توجد أجهزة مرتبطة بحسابك بعد</h2>
              <p>ستظهر هنا {faults ? 'تنبيهات الألواح' : 'قراءات الألواح'} عند ربط جهاز وإرسال البيانات.</p>
              <a href="#/">العودة إلى المنزل</a>
            </article>}
            {resources.systems.map(system =>
              <article className="db-box owner-site" key={system.id}>
                <h2>{system.name}</h2>
                {resources.devices.filter(d => d.system_id === system.id).map(device =>
                  <div className="db-device" key={device.id}>
                    <bdi>{device.serial}</bdi> · {faults ? 'عرض سجل التنبيهات غير مفعّل بعد' : 'عرض القراءات غير مفعّل بعد'}
                  </div>)}
              </article>)}
          </>}
      </main>
    </div>
  )
}
