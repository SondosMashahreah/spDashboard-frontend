import { useCallback, useEffect, useState } from 'react'
import Landing from './features/landing/Landing'
import Home from './features/home/Home'
import Dashboard from './features/dashboard/Dashboard'
import Owner from './features/account/Owner'
import { request } from './services/account'

const pages = ['#/', '#/manage', '#/fault-detection']
function currentPage() {
  return pages.includes(window.location.hash) ? window.location.hash : pages[0]
}

export default function App() {
  const [page, setPage] = useState(currentPage)
  const [account, setAccount] = useState(undefined)
  const [error, setError] = useState('')

  const change = useCallback(next => {
    window.history.replaceState(null, '', '#/')
    setPage(pages[0])
    setAccount(next)
    setError('')
    window.scrollTo(0, 0)
  }, [])
  const expire = useCallback(() => change(null), [change])

  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      window.scrollTo(0, 0)
      document.querySelector('main')?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (account === null || account === 'demo') return
    let active = true
    async function check() {
      try {
        const profile = await request('/auth/me')
        if (!active) return
        if (account === undefined) setAccount(profile)
        else if (account.id !== profile.id) expire()
      } catch (err) {
        if (!active) return
        if (account === undefined) setAccount(null)
        else if (err.status === 401) expire()
      }
    }
    check()
    const timer = setInterval(check, 60000)
    window.addEventListener('focus', check)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('focus', check)
    }
  }, [account, expire, page])

  async function logout() {
    try {
      await request('/auth/logout', {})
      expire()
    } catch {
      setError('تعذّر إنهاء الجلسة. تحقق من الاتصال وأعد المحاولة.')
    }
  }

  if (account === undefined) return <main className="account-loading">جارٍ التحقق من الجلسة…</main>
  if (!account) return <Landing onEnter={change} />
  if (account === 'demo') return (
    <Dashboard faults={page === pages[2]} onExit={expire}>
      {page === pages[0] && <Home />}
    </Dashboard>
  )
  return <>
    {error && <div className="account-banner" role="alert" dir="rtl">{error}<button onClick={logout}>إعادة المحاولة</button></div>}
    {page === pages[0] ?
      <main tabIndex={-1}>
        <Home />
        <button className="leave-demo" lang="ar" onClick={logout}>تسجيل الخروج</button>
      </main> :
      <Owner account={account} page={page} onExit={logout} onExpired={expire} />}
  </>
}
