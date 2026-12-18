import { useState } from 'react'
import { request } from '../../services/account'
import './account.css'

const titles = { login: 'تسجيل الدخول', register: 'إنشاء حساب', verify: 'تأكيد البريد' }
const actions = { login: 'دخول', register: 'إرسال رمز التحقق', verify: 'تفعيل الحساب والدخول' }

export default function Login({ onEnter }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  function change(next) {
    setMessage('')
    setVisible(false)
    setMode(next)
  }
  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (mode === 'verify' && values.confirm !== values.password) {
      setMessage('كلمتا المرور غير متطابقتين.')
      return
    }
    delete values.confirm
    setPending(true)
    setMessage('')
    try {
      const result = await request('/auth/' + mode, { ...values, email: email.trim() })
      if (mode === 'register') change('verify')
      else onEnter(result)
    } catch (error) {
      setMessage({
        400: 'رمز التحقق غير صحيح أو انتهت صلاحيته.',
        401: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        403: 'عنوان الواجهة غير معتمد لدى الخادم.',
        422: 'تحقّق من البريد والرمز وطول كلمة المرور.',
        429: 'محاولات كثيرة. حاول مرة أخرى بعد عشر دقائق.',
        503: 'تعذّر إرسال الرمز. تحقّق من خدمة البريد.',
      }[error.status] || 'تعذّر الاتصال بالخادم. يمكنك إعادة المحاولة أو استخدام العرض التجريبي.')
    } finally {
      setPending(false)
    }
  }
  return (
    <form className="solynk-form account-form" onSubmit={submit}>
      <h1>{titles[mode]}</h1>
      {mode === 'verify' ?
        <><p>إذا كان البريد متاحًا للتسجيل، ستصلك رسالة على <bdi>{email}</bdi> برمز صالح لعشر دقائق.</p>
          <label htmlFor="signup-code">رمز التحقق</label>
          <input id="signup-code" name="code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
        </> :
        <><label htmlFor="solynk-email">البريد الإلكتروني</label>
          <input id="solynk-email" type="email" dir="ltr" autoComplete="username" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={pending} />
        </>}
      {mode !== 'register' && <>
        <label htmlFor="solynk-pass">كلمة المرور {mode === 'verify' && '(١٥ حرفًا على الأقل)'}</label>
        <div className="solynk-field">
          <input key={mode} id="solynk-pass" dir="ltr" type={visible ? 'text' : 'password'} name="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={15} maxLength={128} required />
          <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'إخفاء' : 'إظهار'}</button>
        </div>
        {mode === 'verify' && <>
          <label htmlFor="solynk-confirm">تأكيد كلمة المرور</label>
          <input id="solynk-confirm" type="password" dir="ltr" autoComplete="new-password" name="confirm" minLength={15} maxLength={128} required />
        </>}
      </>}
      {message && <p role="alert">{message}</p>}
      <button className="solynk-submit" disabled={pending}>{pending ? 'لحظة من فضلك…' : actions[mode]}</button>
      <div className="account-links">
        <button type="button" disabled={pending} onClick={() => change(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'إنشاء حساب' : 'العودة للدخول'}
        </button>
        {mode === 'verify' ?
          <button type="button" disabled={pending} onClick={() => change('register')}>طلب رمز جديد</button> :
          <button type="button" disabled={pending} onClick={() => onEnter('demo')}>دخول تجريبي</button>}
      </div>
    </form>
  )
}
