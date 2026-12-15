import { useEffect, useState } from 'react'
import {
  getHealth,
  getDatabaseHealth
} from './services/api'

function App() {
  const [backend, setBackend] = useState('Checking...')
  const [database, setDatabase] = useState('Checking...')

  useEffect(() => {
    getHealth()
      .then(() => setBackend('Connected'))
      .catch(() => setBackend('Disconnected'))

    getDatabaseHealth()
      .then(() => setDatabase('Connected'))
      .catch(() => setDatabase('Disconnected'))
  }, [])

  return (
    <main style={{ padding: '40px' }}>
      <h1>spDashboard</h1>

      <p>Project structure initialized.</p>

      <p>Frontend: Running</p>
      <p>Backend: {backend}</p>
      <p>Database: {database}</p>
    </main>
  )
}

export default App