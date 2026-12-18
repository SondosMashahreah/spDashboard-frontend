import { useRef, useState } from 'react'
import Scene from './Scene'
import './landing.css'

const chapters = ['تسجيل الدخول', 'من نحن', 'تواصل معنا']

function Icon({ name }) {
  const paths = {
    mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
    lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
    eye: 'M2 12Q12 -2 22 12Q12 26 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    arrow: 'M21 12H3m7-7-7 7 7 7',
    down: 'M12 3v18m-7-7 7 7 7-7',
  }
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

function Login({ onEnter }) {
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState(false)
  function enter(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (data.get('email') === 'demo@example.com' && data.get('code') === 'solar') onEnter()
    else setError(true)
  }
  return (
    <form className="sg-form" onSubmit={enter} autoComplete="off">
      <h1>تسجيل الدخول</h1>
      <p>بيانات تجريبية جاهزة لاستكشاف المنصة.</p>
      <label htmlFor="sg-email">البريد الإلكتروني</label>
      <div className="sg-field">
        <Icon name="mail" />
        <input id="sg-email" dir="ltr" type="email" name="email" defaultValue="demo@example.com" required />
      </div>
      <label htmlFor="sg-pass">كلمة المرور التجريبية</label>
      <div className="sg-field">
        <Icon name="lock" />
        <input id="sg-pass" dir="ltr" type={visible ? 'text' : 'password'} name="code" autoComplete="new-password" defaultValue="solar" required />
        <button type="button" aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={visible} onClick={() => setVisible(!visible)}><Icon name="eye" /></button>
      </div>
      {error && <p role="alert">بيانات التجربة هي <bdi>demo@example.com</bdi> وكلمة المرور <bdi>solar</bdi>.</p>}
      <button className="sg-submit">دخول تجريبي <Icon name="arrow" /></button>
    </form>
  )
}

function About() {
  return (
    <article className="sg-story">
      <h2>من نحن</h2>
      <p>نحن طالبتان في تخصص هندسة الحاسوب في جامعة القدس – أبو ديس، المهندسة <strong>سندس مشاهرة</strong> والمهندسة <strong>سوار نصر الله</strong>.</p>
      <p>انطلقت فكرة مشروعنا من ملاحظتنا أن العديد من أصحاب أنظمة الطاقة الشمسية يواجهون صعوبة في فهم قراءات أنظمتهم، ومتابعة كفاءتها، ومعرفة مقدار استفادتهم منها، أو حتى اكتشاف الأعطال التي قد تؤثر في أدائها.</p>
      <p>ومن هنا جاءت فكرة <bdi>SolarGuard</bdi>، وهو نظام ذكي يجمع بين جهاز منخفض التكلفة للكشف عن أعطال الألواح الشمسية، ومنصة رقمية متكاملة تتيح للمستخدم مراقبة أداء نظامه وإدارة قراءاته بطريقة بسيطة، دون الحاجة إلى معرفة تقنية أو هندسية مسبقة.</p>
      <p>عند اكتشاف خلل، تعمل المنصة على توضيح نوع العطل وربطه بالقراءات المتأثرة به، وتقدير تأثيره على إنتاج الطاقة والخسائر الناتجة عنه.</p>
      <p>نسعى من خلال مشروعنا إلى توظيف الهندسة والذكاء الاصطناعي لخدمة المجتمع، وتمكين الأفراد من الاستفادة بشكل أفضل من الطاقة الشمسية، والمساهمة في بناء مستقبل أكثر استدامة.</p>
      <p>رؤيتنا هي أن نجعل فهم الطاقة الشمسية وإدارتها في متناول الجميع.</p>
    </article>
  )
}

function Contact() {
  const [notice, setNotice] = useState('')
  const recipient = import.meta.env.VITE_CONTACT_EMAIL || 'sosomashahreah@gmail.com'
  function draft(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const body = [data.get('message'), data.get('name'), data.get('email')].join('\n\n')
    window.location.href = 'mailto:' + encodeURIComponent(recipient).replace('%40', '@') +
      '?subject=SolarGuard&body=' + encodeURIComponent(body)
    setNotice('يتم الإرسال من تطبيق البريد بعد مراجعة المسوّدة.')
  }
  return (
    <form className="sg-form" onSubmit={draft}>
      <h2>تواصل معنا</h2>
      <p><bdi>{recipient}</bdi></p>
      <label htmlFor="sg-name">الاسم</label>
      <input id="sg-name" name="name" required maxLength={80} />
      <label htmlFor="sg-reply">البريد الإلكتروني</label>
      <input type="email" dir="ltr" id="sg-reply" name="email" required />
      <label htmlFor="sg-message">رسالتك</label>
      <textarea id="sg-message" name="message" required rows="3" maxLength={700} />
      <button className="sg-submit">فتح تطبيق البريد <Icon name="mail" /></button>
      <p role="status">{notice}</p>
    </form>
  )
}

export default function Landing({ onEnter }) {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  function go(i) {
    const section = root.current.querySelectorAll('section')[i]
    section.focus({ preventScroll: true })
    section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  return (
    <div className="sg" lang="ar" dir="rtl" ref={root}>
      <Scene root={root} setActive={setActive} />
      <header className="sg-bar">
        <button className="sg-logo" onClick={() => go(0)} dir="ltr">
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="24" cy="17" r="12" fill="#d69e5f"/>
            <path fill="#0C3362" d="M6 18h29l6 18H0Z"/>
            <path stroke="#C3D3E0" strokeWidth="2" d="M3 27h36M15 18l-3 18m13-18 3 18"/>
          </svg>SolarGuard
        </button>
        <nav aria-label="أقسام الصفحة">{chapters.map((title, i) =>
          <button key={title} aria-current={active === i ? 'location' : undefined} onClick={() => go(i)}>{title}</button>
        )}</nav>
      </header>
      <main>
        <section tabIndex={-1} aria-label={chapters[0]}>
          <Login onEnter={onEnter} />
          <button className="sg-scroll" onClick={() => go(1)}><Icon name="down" /> اكتشف المزيد</button>
        </section>
        <section tabIndex={-1} aria-label={chapters[1]}><About /></section>
        <section tabIndex={-1} aria-label={chapters[2]}><Contact /></section>
      </main>
    </div>
  )
}
