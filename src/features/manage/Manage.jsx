import { useEffect, useState } from 'react'
import { getHealth, getDatabaseHealth } from '../../services/api'

function Connection({ label, check }) {
  const [status, setStatus] = useState('Checking…')
  useEffect(() => {
    let active = true
    check().then(
      () => active && setStatus('Connected'),
      () => active && setStatus('Disconnected'),
    )
    return () => { active = false }
  }, [check])

  return <div><dt>{label}</dt><dd>{status}</dd></div>
}

export default function Manage() {
  const [attempt, retry] = useState(0)
  return (
    <section className="workspace">
      <a href="#/">← Home</a>
      <h1>Manage</h1>
      <h2>System connections</h2>
      <dl key={attempt} aria-live="polite">
        <Connection label="Backend" check={getHealth} />
        <Connection label="Database" check={getDatabaseHealth} />
      </dl>
      <button onClick={() => retry(attempt + 1)}>Check again</button>
    </section>
  )
}
