import Landing from "./features/landing/Landing"
import { useEffect, useState } from 'react'
import Home from './features/home/Home'
import Manage from './features/manage/Manage'
import FaultDetection from './features/faults/FaultDetection'

const pages = [
  { href: '#/', title: 'Home', component: Home },
  { href: '#/manage', title: 'Manage', component: Manage },
  { href: '#/fault-detection', title: 'Fault Detection', component: FaultDetection },
]

function currentPage() {
  return pages.find(page => page.href === window.location.hash) ?? pages[0]
}

export default function App() {
  const [page, setPage] = useState(currentPage)
  const [demo, setDemo] = useState(false)
  const Page = page.component

  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      document.querySelector('main').focus()
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  function changeSession(active) {
    window.history.replaceState(null, "", "#/")
    setPage(pages[0])
    setDemo(active)
    window.scrollTo(0, 0)
  }

  if (!demo) return <Landing onEnter={() => changeSession(true)} />

  return (
    <>
      {page !== pages[0] && <header>
        <a className="brand" href="#/">
          <svg viewBox="0 0 40 40" width="40" aria-hidden="true">
            <circle cx="20" cy="15" r="11" fill="#ffaf19"/>
            <path d="M7 19H33L39 35H1Z" fill="#074775" stroke="#eaf9ff" strokeWidth="2"/>
            <path d="M5 27H35 M16 19L14 35 M24 19L26 35" stroke="#eaf9ff" strokeWidth="2"/>
          </svg>
          SolarGuard
        </a>
        <nav aria-label="Main">
          {pages.map(item => (
            <a key={item.href} href={item.href} aria-current={item === page ? 'page' : undefined}>
              {item.title}
            </a>
          ))}
        </nav>
      </header>}
      <main tabIndex={-1}>
        <Page />
        <button className="leave-demo" lang="ar" onClick={() => changeSession(false)}>خروج من التجربة</button>
      </main>
    </>
  )
}
