import Landing from "./features/landing/Landing"
import { useEffect, useState } from 'react'
import Home from './features/home/Home'
import Dashboard from './features/dashboard/Dashboard'

const pages = ['#/', '#/manage', '#/fault-detection']

function currentPage() {
  return pages.includes(window.location.hash) ? window.location.hash : pages[0]
}

export default function App() {
  const [page, setPage] = useState(currentPage)
  const [demo, setDemo] = useState(false)

  useEffect(() => {
    function navigate() {
      setPage(currentPage())
      window.scrollTo(0, 0)
      document.querySelector('main')?.focus({ preventScroll: true })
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
    <Dashboard faults={page === pages[2]} onExit={() => changeSession(false)}>
      {page === pages[0] && <Home />}
    </Dashboard>
  )
}
